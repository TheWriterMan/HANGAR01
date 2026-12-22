export type AircraftStatus = 'active' | 'draft' | 'coming-soon';

interface BaseAircraft {
  slug: string;
  model: string;
  suffix?: string;
  manufacturer: string;
  description: string;
  systemsType: 'airliner' | 'business-jet' | 'turboprop' | 'piston' | 'military';
  status?: AircraftStatus;
  isNew?: boolean;
  addon?: string;
  flightsim?: string;
  simDepth?: string;
  /** Which version of the aircraft the checklist is written for, when the sim or add-ons offer more than one. */
  variant?: string;
  /** Who took the aircraft photo and its licence, e.g. "Jane Doe, CC BY 4.0, via Wikimedia Commons". */
  imageCredit?: string;
  /** The photo's source page. */
  imageCreditUrl?: string;
}

export interface Aircraft extends BaseAircraft {
  checklist: ChecklistPhase[];
}

export interface AircraftSummary extends BaseAircraft {
  checklistCount: number;
  /** YYYY-MM-DD of the checklist's last commit. Missing in builds without full git history. */
  lastUpdated?: string;
}

export type ChecklistTier = 'quick' | 'normal' | 'full';

export interface ChecklistItem {
  label: string;
  action: string;
  info?: string;
  /** Kebab-case, unique within its phase, permanent. Progress is saved under `<phaseId>/<itemId>`. */
  id: string;
  tier?: ChecklistTier;
  /** @deprecated Use `tier` instead. */
  quickStart?: boolean;
}

export interface ChecklistGroup {
  title: string;
  items: ChecklistItem[];
}

export interface ChecklistPhase {
  title: string;
  /** Kebab-case, unique within the aircraft, permanent. */
  id: string;
  groups: ChecklistGroup[];
}

export interface BlogPostSummary {
  _id: string;
  slug: { current: string };
  title: string;
  publishedAt: string;
  /** Frontmatter `updated`: when the post last changed in substance. */
  updatedAt?: string;
  category: 'Update' | 'Tutorial' | 'News' | 'Training';
  status?: 'draft' | 'published';
  excerpt: string;
  /** Frontmatter `metaTitle`: a shorter title for search results when the headline runs past 60 characters with the site name. */
  metaTitle?: string;
  /** Frontmatter `description`. Used as the meta description when present. */
  description?: string;
  imageUrl?: string;
  imageAltText?: string;
  /** Frontmatter `imageCredit`: who made the banner photo and its licence, shown under the banner. */
  imageCredit?: string;
  /** Frontmatter `imageCreditUrl`: the photo's source page, linked from the credit. */
  imageCreditUrl?: string;
  /** Frontmatter `bannerStyle: card`: the banner is a drawn card, so it shows at full strength without the photo fade. */
  bannerStyle?: 'photo' | 'card';
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

// ─── Emergency procedures (content/emergency/*.json, Flight School) ─────────

/** One row of an emergency procedure: a ChecklistItem with a memory flag and its sources. */
export interface EmergencyStepItem {
  /** Kebab-case, unique within its procedure (branches included). */
  id: string;
  label: string;
  action: string;
  info?: string;
  /** A memory item: done from memory before the checklist is read. */
  memory?: boolean;
  /** Ids from the page's `sources`. */
  sources: string[];
}

/** An "if" step: its steps apply only when the condition is true. */
export interface EmergencyBranch {
  id: string;
  if: string;
  steps: EmergencyStep[];
  /** Steps for when the condition is false. */
  otherwise?: EmergencyStep[];
  sources?: string[];
}

export type EmergencyStep = EmergencyStepItem | EmergencyBranch;

export interface EmergencyProcedure {
  id: string;
  title: string;
  /** When the checklist applies. */
  condition: string;
  /** What the checklist achieves. */
  objective: string;
  /** Where the objective comes from, when the source gives none. */
  objectiveNote?: string;
  steps: EmergencyStep[];
}

export interface EmergencyNote {
  text: string;
  sources: string[];
}

export interface EmergencyRecognitionEntry {
  checklist: string;
  /** The procedure on this page, or null for a checklist named only so it can be told apart. */
  procedureId: string | null;
  signs: string[];
  /** Only for an entry without a procedure on the page. */
  memoryItems?: string[];
  note?: string;
  sources: string[];
}

export interface EmergencySource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** False for unofficial copies and third-party training material. */
  official: boolean;
  note?: string;
}

export interface EmergencyPageData {
  /** Kebab-case, the page's URL: /flight-school/emergency/<id>. */
  id: string;
  /** The aircraft's checklist slug, for its name, add-on and picture. */
  aircraftSlug: string;
  title: string;
  description: string;
  disclaimer: string;
  recognition: { intro: string; sources?: string[]; entries: EmergencyRecognitionEntry[] };
  simSetup: {
    intro: string;
    steps: EmergencyNote[];
    scenarios: { title: string; steps: EmergencyNote[] }[];
    note?: string;
  };
  procedures: EmergencyProcedure[];
  followUp: EmergencyNote[];
  landingNotes: EmergencyNote[];
  sources: EmergencySource[];
}
