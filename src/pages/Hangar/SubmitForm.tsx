import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { checklistToCsv } from '../../utils/checklistCsv';
import { LocalChecklist } from '../../utils/localChecklists';
import { LIMITS, validateSubmissionForm } from '../../utils/validation';

const FIELD_CLASS =
  'w-full bg-base border border-border p-2 text-primary text-sm focus:border-accent transition-colors placeholder:text-faint';

interface SubmitFormProps {
  checklist: LocalChecklist;
  onClose: () => void;
}

/**
 * "Submit to HANGAR01" under a checklist's card: sends its CSV to /api/submit,
 * which files it as a public GitHub issue once a spam check passes.
 */
const SubmitForm: React.FC<SubmitFormProps> = ({ checklist, onClose }) => {
  const { meta } = checklist;
  const [note, setNote] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [issue, setIssue] = useState<{ number: number; url: string } | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const id = `submit-${checklist.id}`;
  const closeOnEscape = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  useEffect(() => noteRef.current?.focus(), []);
  useEffect(() => {
    if (status === 'sent') resultRef.current?.focus();
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateSubmissionForm({ note, email });
    const csv = checklistToCsv(checklist.checklist).replace(/^\uFEFF/, '');
    const firstError =
      errors.note ??
      errors.email ??
      (csv.length > LIMITS.submissionCsv.max
        ? 'This checklist is too long to send from here. Email its CSV to hi@hangar01.space instead.'
        : '');
    if (firstError) {
      setError(firstError);
      return;
    }

    setError('');
    setStatus('sending');
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: meta.name,
          manufacturer: meta.manufacturer ?? '',
          addon: meta.addon ?? '',
          sim: meta.sim ?? '',
          note: note.trim(),
          email: email.trim(),
          csv,
          _honeypot: honeypot,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        if (json.url) setIssue({ number: json.issue, url: json.url });
        setStatus('sent');
      } else {
        setError(json.error || 'Something went wrong. Please try again.');
        setStatus('idle');
      }
    } catch {
      setError("Couldn't send the checklist. Please try again in a moment.");
      setStatus('idle');
    }
  };

  if (status === 'sent') {
    return (
      <div
        ref={resultRef}
        tabIndex={-1}
        role="status"
        className="w-full py-2 space-y-2 focus:outline-none"
      >
        <p className="text-sm text-primary font-medium">
          {issue ? `Sent as issue #${issue.number}` : 'Checklist sent'}
        </p>
        <p className="text-xs text-muted">
          It's checked for spam first, then appears on GitHub in a minute or two. Thank you.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          {issue && (
            <a
              href={issue.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border text-xs text-primary hover:border-accent transition-colors"
            >
              Track on GitHub
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-bold uppercase text-muted hover:text-primary transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${id}-title`}
      className="relative w-full py-2 space-y-3"
    >
      <p id={`${id}-title`} className="text-xs uppercase text-primary font-bold">
        Submit to HANGAR01
      </p>
      <p className="text-xs text-muted">
        Offer this checklist to HANGAR01's library. After a spam check it's posted with its CSV as a
        public issue on GitHub, where anyone can read it. It's checked against the aircraft's manual
        before it's added to the site.
      </p>

      <div className="absolute opacity-0 z-behind pointer-events-none" aria-hidden="true">
        <input
          type="text"
          name="_hp"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor={`${id}-note`} className="block text-xs uppercase text-muted">
          Note (optional)
        </label>
        <textarea
          ref={noteRef}
          id={`${id}-note`}
          rows={3}
          maxLength={LIMITS.submissionNote.max}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setError('');
          }}
          onKeyDown={closeOnEscape}
          placeholder="Which add-on it's for, and where the steps come from"
          className={`${FIELD_CLASS} resize-none`}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor={`${id}-email`} className="block text-xs uppercase text-muted">
          Email (optional, never published)
        </label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          maxLength={LIMITS.email.max}
          onKeyDown={closeOnEscape}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          className={FIELD_CLASS}
        />
      </div>

      {error && (
        <p role="alert" className="text-danger text-xs">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 text-xs font-bold uppercase text-muted hover:text-primary transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="border border-accent text-accent hover:bg-accent hover:text-inverted px-4 py-1.5 font-bold text-xs uppercase transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {status === 'sending' ? 'Sending…' : 'Send'}
        </button>
      </div>
    </form>
  );
};

export default SubmitForm;
