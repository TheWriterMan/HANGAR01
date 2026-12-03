/**
 * GitHub issues for the form endpoints (`api/report.ts`, `api/submit.ts`).
 * Needs `GITHUB_TOKEN` with issues write access on the repo.
 */

export const REPO = 'TheWriterMan/HANGAR01';

export async function github(path: string, method: string, body?: object) {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

// Senders only get a link when they can open it, so it depends on the repo being public.
let repoPublic: boolean | null = null;

export async function isRepoPublic(): Promise<boolean> {
  if (repoPublic === null) repoPublic = (await github('', 'GET')).private === false;
  return repoPublic;
}
