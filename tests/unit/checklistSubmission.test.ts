import { describe, expect, it } from 'vitest';
import {
  csvExcerpt,
  csvProblem,
  csvRowCount,
  EXCERPT_CHARS,
  fenced,
  submissionBody,
  submissionPrompt,
} from '../../api/_lib/checklistSubmission';
import { validateSubmissionForm } from '../../src/utils/validation';

const META = { name: 'Cessna 172', manufacturer: 'Cessna', addon: 'Microsoft', sim: 'MSFS 2024' };
const CSV = 'phase,group,label,action,tier,info,id\r\nPreflight,,Battery,On,quick,,battery\r\n';

describe('csvProblem', () => {
  it('accepts a CSV with the required columns', () => {
    expect(csvProblem(CSV)).toBeNull();
    expect(csvProblem('"Phase","Label","Action"\nA,B,C')).toBeNull();
  });

  it('refuses an empty file, a missing column and an oversized file', () => {
    expect(csvProblem('  ')).toMatch(/empty/);
    expect(csvProblem('phase,label\nA,B')).toMatch(/could not be read/);
    expect(csvProblem(`phase,label,action\n${'x'.repeat(60_001)}`)).toMatch(/too long/);
  });
});

describe('csvExcerpt and csvRowCount', () => {
  it('counts item rows without the header or blank lines', () => {
    expect(csvRowCount(CSV)).toBe(1);
  });

  it('keeps the header and caps the excerpt', () => {
    const long = ['phase,label,action', ...Array.from({ length: 200 }, (_, i) => `P,L${i},A`)].join(
      '\n',
    );
    const excerpt = csvExcerpt(long);
    expect(excerpt.startsWith('phase,label,action\n')).toBe(true);
    expect(excerpt.split('\n')).toHaveLength(41);
    expect(csvExcerpt(`phase,label,action\n${'y'.repeat(5_000)}`).length).toBeLessThanOrEqual(
      EXCERPT_CHARS + 1,
    );
  });
});

describe('fenced', () => {
  it('uses a fence longer than any backtick run in the text', () => {
    expect(fenced('a ``` b')).toBe('````\na ``` b\n````');
    expect(fenced('plain', 'csv')).toBe('```csv\nplain\n```');
  });
});

describe('submissionBody', () => {
  it('puts what the sender typed in code, so it cannot mention anyone or break the page', () => {
    const body = submissionBody(META, 'Thanks @someone ```', CSV, new Date('2026-12-04'));
    expect(body).toContain('Needs verification');
    expect(body).toContain('````text\nThanks @someone ```\n````');
    expect(body).toContain('```csv\n' + CSV + '\n```');
    expect(body).toContain('**Aircraft:** `Cessna 172`');
    expect(body).toContain('4 December 2026');
    expect(body.length).toBeLessThan(65_536);
  });

  it('says when there is no note', () => {
    expect(submissionBody(META, '', CSV, new Date())).toContain('_None._');
  });
});

describe('submissionPrompt', () => {
  it('names the aircraft and fences the untrusted text', () => {
    const prompt = submissionPrompt(META, '', CSV);
    expect(prompt).toContain('Cessna 172 (by Cessna, add-on: Microsoft, sim: MSFS 2024)');
    expect(prompt).toContain('Note from the sender: (none)');
    expect(prompt).toMatch(/<<<SUBMISSION[\s\S]*Battery[\s\S]*SUBMISSION>>>/);
  });
});

describe('validateSubmissionForm', () => {
  it('allows an empty note and email, and refuses a bad email or a long note', () => {
    expect(validateSubmissionForm({ note: '', email: '' })).toEqual({});
    expect(validateSubmissionForm({ note: '', email: 'nope' }).email).toBeDefined();
    expect(validateSubmissionForm({ note: 'x'.repeat(1_001), email: '' }).note).toBeDefined();
  });
});
