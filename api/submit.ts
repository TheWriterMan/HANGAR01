/**
 * "Submit to HANGAR01" on My Hangar: a visitor offers a checklist they built from
 * a CSV. Like a report, it opens a placeholder issue on GitHub at once, then has
 * a model on Groq check the name, the note and the first rows of the CSV in the
 * background (the free tier can't read a whole file). A submission that passes
 * fills the issue in, labelled "checklist-submission" and "needs verification",
 * because nobody has checked its steps yet. Spam closes it; an unsure verdict
 * holds it for a person. The sender's email never reaches GitHub. There is no
 * Turnstile, as with reports: a honeypot, a 30-second limit per address and the
 * model check.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { waitUntil } from '@vercel/functions';
// `.js` specifiers: Vercel runs these functions as native ESM.
import { createRateLimiter, getClientIp, readBody, str } from './_lib/submission.js';
import { notify } from './_lib/mail.js';
import { github, isRepoPublic } from './_lib/github.js';
import { checkWithModel, type VerdictKind } from './_lib/groq.js';
import {
  csvProblem,
  csvRowCount,
  describeAircraft,
  heldSubmissionBody,
  issueTitle,
  META_MAX,
  placeholderSubmissionBody,
  spamSubmissionBody,
  submissionBody,
  submissionPrompt,
  type SubmissionMeta,
} from './_lib/checklistSubmission.js';
import { validateSubmissionForm } from '../src/utils/validation.js';

const LABELS = ['checklist-submission', 'needs verification'];
const limiter = createRateLimiter(30_000);

/** Runs after the response has gone back to the sender. */
async function settle(
  issue: { number: number; html_url: string },
  meta: SubmissionMeta,
  note: string,
  csv: string,
  email: string,
) {
  let verdict: VerdictKind;
  let reason: string;
  try {
    const parsed = await checkWithModel(submissionPrompt(meta, note, csv));
    verdict = parsed.verdict;
    reason = String(parsed.reason ?? 'No reason given.');
  } catch (error) {
    console.error(error);
    verdict = 'unsure';
    reason = 'The checking model could not be reached.';
  }

  try {
    if (verdict === 'legit') {
      await github(`/issues/${issue.number}`, 'PATCH', {
        title: issueTitle(meta, 'filed'),
        body: submissionBody(meta, note, csv, new Date()),
        labels: LABELS,
      });
    } else if (verdict === 'spam') {
      await github(`/issues/${issue.number}`, 'PATCH', {
        title: issueTitle(meta, 'closed'),
        body: spamSubmissionBody,
        labels: ['spam'],
        state: 'closed',
        state_reason: 'not_planned',
      });
      await github(`/issues/${issue.number}/lock`, 'PUT', { lock_reason: 'spam' });
    } else {
      await github(`/issues/${issue.number}`, 'PATCH', {
        title: issueTitle(meta, 'filed'),
        body: heldSubmissionBody,
      });
    }
  } catch (error) {
    console.error(error);
  }

  const outcome = {
    legit: { subject: 'new checklist', heading: 'Published on GitHub', status: 'Published' },
    unsure: {
      subject: 'checklist needs a look',
      heading: 'Waiting for you to review',
      status: 'Held for review. Paste the checklist below into the issue if it passes',
    },
    spam: {
      subject: 'checklist closed as spam',
      heading: 'Closed as spam',
      status: 'Closed as spam',
    },
  }[verdict];

  await notify({
    subject: `Issue #${issue.number} · ${meta.name}: ${outcome.subject}`,
    kicker: `Checklist submission #${issue.number}`,
    heading: `${meta.name}: ${outcome.heading}`,
    rows: [
      { label: 'Aircraft', value: describeAircraft(meta) },
      { label: 'Rows', value: String(csvRowCount(csv)) },
      { label: 'Status', value: `${outcome.status}. ${reason}` },
      email
        ? { label: 'From', value: email, href: `mailto:${email}` }
        : { label: 'From', value: 'No email given' },
    ],
    // A held submission isn't on GitHub, so the email carries the whole file.
    message: verdict === 'unsure' ? `${note || 'No note.'}\n\n${csv}` : note || 'No note.',
    actions: [
      { label: `Open issue #${issue.number}`, href: issue.html_url },
      ...(email ? [{ label: 'Reply', href: `mailto:${email}` }] : []),
    ],
    replyTo: email || undefined,
  });
}

/**
 * Order: method → validation → honeypot → rate limit → open the issue → record.
 * Only filed submissions count towards the limit, so a mistake never locks a sender out.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = readBody(req);
  const meta: SubmissionMeta = {
    name: str(body.name).trim(),
    manufacturer: str(body.manufacturer).trim(),
    addon: str(body.addon).trim(),
    sim: str(body.sim).trim(),
  };
  const note = str(body.note).trim();
  const email = str(body.email).trim();
  const csv = str(body.csv).replace(/^\uFEFF/, '');

  if (!meta.name) return res.status(400).json({ error: 'The checklist needs a name.' });
  if (Object.values(meta).some((value) => value.length > META_MAX))
    return res.status(400).json({ error: 'The aircraft details are too long.' });
  const errors = validateSubmissionForm({ note, email });
  const firstError = errors.note ?? errors.email ?? csvProblem(csv);
  if (firstError) return res.status(400).json({ error: firstError });

  // Honeypot filled → silently succeed so bots get no signal.
  if (str(body._honeypot).trim()) return res.status(200).json({ success: true });

  const ip = getClientIp(req);
  if (limiter.isLimited(ip))
    return res.status(429).json({ error: 'Too many submissions. Please wait 30 seconds.' });

  if (!process.env.GITHUB_TOKEN || !process.env.GROQ_API_KEY) {
    console.error('GITHUB_TOKEN or GROQ_API_KEY is not set');
    return res
      .status(500)
      .json({ error: 'Submissions are switched off right now. Please use the contact form.' });
  }

  let issue: { number: number; html_url: string };
  let linkable: boolean;
  try {
    issue = await github('/issues', 'POST', {
      title: issueTitle(meta, 'checking'),
      body: placeholderSubmissionBody(),
      labels: LABELS,
    });
    linkable = await isRepoPublic();
  } catch (error) {
    console.error(error);
    return res.status(502).json({ error: 'Couldn’t send that. Please try again in a moment.' });
  }

  limiter.record(ip);
  waitUntil(settle(issue, meta, note, csv, email));
  return res
    .status(200)
    .json(
      linkable ? { success: true, issue: issue.number, url: issue.html_url } : { success: true },
    );
}
