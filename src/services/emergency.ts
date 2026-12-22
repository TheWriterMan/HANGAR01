import { EmergencyBranch, EmergencyPageData, EmergencyStep } from '../types';

// Bundled at build time, so the pages render in the prerender. Validated by
// scripts/validate-checklists.mjs.
const files = import.meta.glob('/content/emergency/*.json', { eager: true, import: 'default' });

const PAGES = (Object.values(files) as EmergencyPageData[]).sort((a, b) =>
  a.title.localeCompare(b.title),
);

/** Every emergency page, by title. */
export function getEmergencyPages(): EmergencyPageData[] {
  return PAGES;
}

export function getEmergencyPage(id: string | undefined): EmergencyPageData | null {
  return PAGES.find((p) => p.id === id) ?? null;
}

export function isBranch(step: EmergencyStep): step is EmergencyBranch {
  return 'if' in step;
}

/** A memory step: a memory item, or a branch whose rows are all memory items. */
function isMemory(step: EmergencyStep): boolean {
  if (!isBranch(step)) return !!step.memory;
  return [...step.steps, ...(step.otherwise ?? [])].every(isMemory);
}

/** How many steps at the start of a procedure are memory steps. They are shown apart. */
export function memoryCount(steps: EmergencyStep[]): number {
  const i = steps.findIndex((s) => !isMemory(s));
  return i === -1 ? steps.length : i;
}
