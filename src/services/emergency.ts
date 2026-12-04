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
