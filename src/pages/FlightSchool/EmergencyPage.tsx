import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, Brain, RotateCcw } from 'lucide-react';
import SEO from '../../components/seo/SEO';
import Breadcrumbs, { breadcrumbSchema, Crumb } from '../../components/layout/Breadcrumbs';
import ChecklistItem from '../../components/ui/ChecklistItem';
import NotFoundPage from '../NotFoundPage';
import { getEmergencyPage, isBranch, memoryCount } from '../../services/emergency';
import { getAircraftList } from '../../services/aircraft';
import { formatAircraftName } from '../../utils/aircraft';
import { aircraftOgImageUrl } from '../../utils/images';
import {
  EmergencyNote,
  EmergencyPageData,
  EmergencyProcedure,
  EmergencySource,
  EmergencyStep,
  EmergencyStepItem,
} from '../../types';

type Ticks = Record<string, boolean>;

/** Every row of a procedure, branches included, in page order. */
function allItems(steps: EmergencyStep[]): EmergencyStepItem[] {
  return steps.flatMap((s) =>
    isBranch(s) ? [...allItems(s.steps), ...allItems(s.otherwise ?? [])] : [s],
  );
}

/** "The APU is available" → "the APU is available", after a bold "If". Keeps "ENG FAIL" and "APU". */
const inSentence = (text: string) =>
  /^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text;

/** The sources' numbers on this page, in the order of the Sources list. */
type SourceIndex = Map<string, { n: number; source: EmergencySource }>;

const SourceRefs: React.FC<{ ids: string[] | undefined; index: SourceIndex }> = ({
  ids,
  index,
}) => {
  if (!ids?.length) return null;
  return (
    <span className="ml-1 whitespace-nowrap text-2xs text-faint">
      {ids.map((id) => {
        const ref = index.get(id);
        if (!ref) return null;
        return (
          <a
            key={id}
            href={`#source-${id}`}
            className="ml-0.5 hover:text-accent"
            aria-label={`Source: ${ref.source.title}`}
          >
            [{ref.n}]
          </a>
        );
      })}
    </span>
  );
};

/** A ChecklistItem whose info bubble ends with the step's sources by name. */
function withSources(item: EmergencyStepItem, index: SourceIndex) {
  const names = item.sources
    .map((id) => index.get(id))
    .filter((r) => r !== undefined)
    .map((r) => `[${r.n}] ${r.source.title}`);
  const sourceLine = names.length ? `Source: ${names.join('; ')}.` : '';
  return {
    id: item.id,
    label: item.label,
    action: item.action,
    info: [item.info, sourceLine].filter(Boolean).join(' '),
  };
}

interface StepsProps {
  steps: EmergencyStep[];
  procedureId: string;
  ticks: Ticks;
  toggle: (key: string) => void;
  index: SourceIndex;
}

/** Rows and "if" branches. A branch is a labelled, indented block with its own rows. */
const Steps: React.FC<StepsProps> = ({ steps, procedureId, ticks, toggle, index }) => (
  <>
    {steps.map((step) => {
      if (isBranch(step)) {
        return (
          <div key={step.id} className="border-b border-border/50 py-3 pl-4 pr-2">
            <p className="type-caption text-primary">
              <span className="mr-1.5 font-medium uppercase text-warning">If</span>
              {inSentence(step.if)}
              <SourceRefs ids={step.sources} index={index} />
            </p>
            <div className="mt-2 border-l-2 border-warning/50 [&>div:last-child]:border-b-0">
              <Steps
                steps={step.steps}
                procedureId={procedureId}
                ticks={ticks}
                toggle={toggle}
                index={index}
              />
            </div>
            {step.otherwise && step.otherwise.length > 0 && (
              <>
                <p className="type-caption mt-3 font-medium uppercase text-muted">Otherwise</p>
                <div className="mt-2 border-l-2 border-border [&>div:last-child]:border-b-0">
                  <Steps
                    steps={step.otherwise}
                    procedureId={procedureId}
                    ticks={ticks}
                    toggle={toggle}
                    index={index}
                  />
                </div>
              </>
            )}
          </div>
        );
      }
      const key = `${procedureId}/${step.id}`;
      return (
        <ChecklistItem
          key={step.id}
          item={withSources(step, index)}
          isChecked={!!ticks[key]}
          onToggle={() => toggle(key)}
        />
      );
    })}
  </>
);

interface ProcedureProps {
  procedure: EmergencyProcedure;
  ticks: Ticks;
  toggle: (key: string) => void;
  reset: (procedureId: string) => void;
  index: SourceIndex;
}

const Procedure: React.FC<ProcedureProps> = ({ procedure, ticks, toggle, reset, index }) => {
  const split = memoryCount(procedure.steps);
  const memory = procedure.steps.slice(0, split);
  const rest = procedure.steps.slice(split);
  const items = allItems(procedure.steps);
  const done = items.filter((i) => ticks[`${procedure.id}/${i.id}`]).length;
  const headingId = `procedure-${procedure.id}`;

  return (
    <section id={procedure.id} aria-labelledby={headingId} className="scroll-mt-24">
      <div className="mb-4 flex items-end justify-between gap-4 border-b-2 border-border pb-3">
        <h3 id={headingId} className="type-subheading text-primary">
          {procedure.title}
        </h3>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-2xs font-mono tabular-nums text-muted">
            {done}/{items.length}
          </span>
          {done > 0 && (
            <button
              type="button"
              onClick={() => reset(procedure.id)}
              className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs uppercase text-muted transition-colors hover:bg-surface-raised hover:text-primary"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </div>

      <dl className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="border border-border bg-surface/30 px-4 py-3">
          <dt className="text-2xs font-medium uppercase text-muted">Condition</dt>
          <dd className="type-caption mt-1 text-primary">{procedure.condition}</dd>
        </div>
        <div className="border border-border bg-surface/30 px-4 py-3">
          <dt className="text-2xs font-medium uppercase text-muted">Objective</dt>
          <dd className="type-caption mt-1 text-primary">{procedure.objective}</dd>
          {procedure.objectiveNote && (
            <dd className="mt-1 text-2xs text-muted">{procedure.objectiveNote}</dd>
          )}
        </div>
      </dl>

      {memory.length > 0 && (
        <div className="mb-4 border border-warning/40 bg-base">
          <div className="flex items-center justify-between border-b border-warning/40 bg-warning/10 px-4 py-2.5">
            <h4 className="inline-flex items-center gap-2 text-sm font-medium text-warning">
              <Brain size={14} aria-hidden="true" />
              Memory items
            </h4>
            <span className="text-2xs text-muted">From memory, before the checklist</span>
          </div>
          <Steps
            steps={memory}
            procedureId={procedure.id}
            ticks={ticks}
            toggle={toggle}
            index={index}
          />
        </div>
      )}

      {rest.length > 0 && (
        <div className="border border-border bg-base">
          <div className="border-b border-border bg-surface/50 px-4 py-2.5">
            <h4 className="text-sm font-medium text-accent">
              {memory.length > 0 ? 'Then read the checklist' : 'Checklist'}
            </h4>
          </div>
          <Steps
            steps={rest}
            procedureId={procedure.id}
            ticks={ticks}
            toggle={toggle}
            index={index}
          />
        </div>
      )}
    </section>
  );
};

const NoteList: React.FC<{ notes: EmergencyNote[]; index: SourceIndex; ordered?: boolean }> = ({
  notes,
  index,
  ordered = false,
}) => {
  const List = ordered ? 'ol' : 'ul';
  return (
    <List
      className={`type-body space-y-2 pl-5 text-muted ${ordered ? 'list-decimal' : 'list-disc'} marker:text-faint`}
    >
      {notes.map((note, i) => (
        <li key={i}>
          {note.text}
          <SourceRefs ids={note.sources} index={index} />
        </li>
      ))}
    </List>
  );
};

const SectionHeading: React.FC<{ n: number; id: string; children: React.ReactNode }> = ({
  n,
  id,
  children,
}) => (
  <h2 id={id} className="type-heading mb-4 flex items-baseline gap-3 text-primary scroll-mt-24">
    <span className="font-mono text-sm text-accent">{String(n).padStart(2, '0')}</span>
    {children}
  </h2>
);

const SECTIONS = [
  { id: 'which-checklist', title: 'Which checklist?' },
  { id: 'sim-setup', title: 'Set up the failure' },
  { id: 'checklists', title: 'The checklists' },
  { id: 'after', title: 'After the checklist' },
  { id: 'sources', title: 'Sources' },
];

const EmergencyView: React.FC<{ page: EmergencyPageData }> = ({ page }) => {
  const [ticks, setTicks] = useState<Ticks>({});
  const toggle = (key: string) => setTicks((t) => ({ ...t, [key]: !t[key] }));
  const reset = (procedureId: string) =>
    setTicks((t) =>
      Object.fromEntries(Object.entries(t).filter(([k]) => !k.startsWith(`${procedureId}/`))),
    );

  const index: SourceIndex = new Map(page.sources.map((s, i) => [s.id, { n: i + 1, source: s }]));
  const aircraft = getAircraftList().find((ac) => ac.slug === page.aircraftSlug);
  const path = `/flight-school/emergency/${page.id}`;
  const crumbs: Crumb[] = [
    { label: 'Home', to: '/' },
    { label: 'Emergency checklists', to: '/flight-school/emergency' },
    { label: page.title, to: path },
  ];

  return (
    <div className="min-h-screen bg-base pb-24">
      <SEO
        title={page.title}
        description={page.description}
        path={path}
        image={aircraft ? aircraftOgImageUrl(aircraft.slug) : undefined}
        jsonLd={[breadcrumbSchema(crumbs)]}
      />
      <div className="container-content pt-6 md:pt-12">
        <Breadcrumbs crumbs={crumbs} className="mb-6" />

        <header className="border-b border-border pb-8">
          <p className="mb-2 text-xs uppercase text-accent">Emergency checklist</p>
          <h1 className="type-display mb-4 text-primary">{page.title}</h1>
          <p className="type-body max-w-2xl text-muted">{page.description}</p>
          {aircraft && (
            <p className="type-caption mt-3 text-muted">
              For the{' '}
              <Link
                to={`/aircraft/${aircraft.slug}`}
                className="text-primary underline underline-offset-2 hover:text-accent"
              >
                {aircraft.addon && aircraft.addon !== 'Microsoft' ? `${aircraft.addon} ` : ''}
                {formatAircraftName(aircraft)}
              </Link>{' '}
              in MSFS. Its normal checklist is on the aircraft page.
            </p>
          )}
          <p className="type-caption mt-5 flex max-w-2xl items-start gap-2 border border-warning/40 bg-warning/5 px-4 py-3 text-primary">
            <AlertTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
            <span>{page.disclaimer}</span>
          </p>
        </header>

        <nav aria-label="On this page" className="border-b border-border py-5">
          <ol className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-accent">
                  <span className="mr-1.5 font-mono text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="mt-12" aria-labelledby="which-checklist">
          <SectionHeading n={1} id="which-checklist">
            Which checklist?
          </SectionHeading>
          <p className="type-body mb-5 max-w-2xl text-muted">
            {page.recognition.intro}
            <SourceRefs ids={page.recognition.sources} index={index} />
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            {page.recognition.entries.map((entry) => (
              <div
                key={entry.checklist}
                className="flex flex-col border border-border bg-surface/20 p-4"
              >
                <h3 className="mb-3 text-sm font-medium text-primary">
                  {entry.checklist}
                  <SourceRefs ids={entry.sources} index={index} />
                </h3>
                <ul className="type-caption list-disc space-y-1.5 pl-4 text-muted marker:text-faint">
                  {entry.signs.map((sign) => (
                    <li key={sign}>{sign}</li>
                  ))}
                </ul>
                {entry.memoryItems && entry.memoryItems.length > 0 && (
                  <div className="mt-3 border-t border-border pt-3">
                    <p className="mb-1.5 inline-flex items-center gap-1.5 text-2xs font-medium uppercase text-warning">
                      <Brain size={12} aria-hidden="true" />
                      Memory items
                    </p>
                    <ol className="type-caption list-decimal space-y-1 pl-4 text-primary marker:text-faint">
                      {entry.memoryItems.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {entry.note && <p className="type-caption mt-3 text-muted">{entry.note}</p>}
                <div className="mt-auto pt-4">
                  {entry.procedureId ? (
                    <a
                      href={`#${entry.procedureId}`}
                      className="text-xs uppercase text-accent hover:underline"
                    >
                      Go to the checklist ↓
                    </a>
                  ) : (
                    <p className="text-xs uppercase text-faint">Not covered on this page</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="sim-setup">
          <SectionHeading n={2} id="sim-setup">
            Set up the failure
          </SectionHeading>
          <p className="type-body mb-5 max-w-2xl text-muted">{page.simSetup.intro}</p>
          <div className="max-w-2xl">
            <NoteList notes={page.simSetup.steps} index={index} ordered />
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {page.simSetup.scenarios.map((scenario) => (
              <div key={scenario.title} className="border border-border bg-surface/20 p-4">
                <h3 className="mb-3 text-sm font-medium text-accent">{scenario.title}</h3>
                <ol className="type-caption list-decimal space-y-1.5 pl-4 text-muted marker:text-faint">
                  {scenario.steps.map((step, i) => (
                    <li key={i}>
                      {step.text}
                      <SourceRefs ids={step.sources} index={index} />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          {page.simSetup.note && (
            <p className="type-caption mt-4 max-w-2xl text-muted">{page.simSetup.note}</p>
          )}
        </section>

        <section className="mt-14" aria-labelledby="checklists">
          <SectionHeading n={3} id="checklists">
            The checklists
          </SectionHeading>
          <p className="type-caption mb-6 max-w-2xl text-muted">
            Tick the items as you go. Ticks stay only until you leave the page.
          </p>
          <div className="space-y-12">
            {page.procedures.map((procedure) => (
              <Procedure
                key={procedure.id}
                procedure={procedure}
                ticks={ticks}
                toggle={toggle}
                reset={reset}
                index={index}
              />
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="after">
          <SectionHeading n={4} id="after">
            After the checklist
          </SectionHeading>
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-medium text-accent">Follow-up</h3>
              <NoteList notes={page.followUp} index={index} />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-medium text-accent">Approach and landing</h3>
              <NoteList notes={page.landingNotes} index={index} />
            </div>
          </div>
        </section>

        <section className="mt-14" aria-labelledby="sources">
          <SectionHeading n={5} id="sources">
            Sources
          </SectionHeading>
          <ol className="type-caption max-w-3xl space-y-3 text-muted">
            {page.sources.map((source, i) => (
              <li key={source.id} id={`source-${source.id}`} className="flex gap-3 scroll-mt-24">
                <span className="w-6 shrink-0 font-mono text-faint">[{i + 1}]</span>
                <span className="min-w-0 break-words">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline underline-offset-2 hover:text-accent"
                  >
                    {source.title}
                  </a>
                  , {source.publisher}.{' '}
                  {!source.official && (
                    <span className="mr-1 border border-border px-1.5 py-px text-2xs uppercase text-faint">
                      Unofficial
                    </span>
                  )}
                  {source.note}
                </span>
              </li>
            ))}
          </ol>
          <p className="type-caption mt-6 max-w-2xl text-muted">
            Something wrong?{' '}
            <Link to="/contact" className="underline underline-offset-2 hover:text-primary">
              Tell us
            </Link>{' '}
            and it will be checked against these sources.
          </p>
        </section>
      </div>
    </div>
  );
};

/** One emergency page: which checklist, how to set the failure up in the sim, the steps. */
const EmergencyPage: React.FC = () => {
  const { id } = useParams();
  const page = getEmergencyPage(id);
  if (!page) return <NotFoundPage />;
  return <EmergencyView key={page.id} page={page} />;
};

export default EmergencyPage;
