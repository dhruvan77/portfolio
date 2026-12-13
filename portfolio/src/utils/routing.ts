import { ChamberId, GateChamberId, ProjectSlug } from '../data/types';
import { CHAMBERS } from '../data/profile';
import { PROJECTS } from '../data/projects';

export interface ParsedRoute {
  chamber: ChamberId;
  projectSlug: ProjectSlug | null;
}

const VALID_CHAMBERS = new Set<ChamberId>([
  'hub',
  'about',
  'projects',
  'skills',
  'lab',
  'archive',
  'contact',
]);

const VALID_PROJECTS = new Set<string>(PROJECTS.map((p) => p.slug));

export function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned) {
    return { chamber: 'hub', projectSlug: null };
  }

  const segments = cleaned.split('/').filter(Boolean);
  const first = segments[0] as ChamberId;

  if (!VALID_CHAMBERS.has(first)) {
    return { chamber: 'hub', projectSlug: null };
  }

  if (first === 'projects' && segments[1] && VALID_PROJECTS.has(segments[1])) {
    return {
      chamber: 'projects',
      projectSlug: segments[1] as ProjectSlug,
    };
  }

  return { chamber: first, projectSlug: null };
}

export function buildHashRoute(chamber: ChamberId, projectSlug?: ProjectSlug | null): string {
  if (chamber === 'hub') return '#/';
  if (chamber === 'projects' && projectSlug) {
    return `#/projects/${projectSlug}`;
  }
  return `#/${chamber}`;
}

export const CHAMBER_SEQUENCE: ChamberId[] = [
  'hub',
  'about',
  'projects',
  'skills',
  'lab',
  'archive',
  'contact',
];

export function stepChamber(current: ChamberId, direction: -1 | 1): ChamberId {
  const idx = CHAMBER_SEQUENCE.indexOf(current);
  const safeIdx = idx >= 0 ? idx : 0;
  const nextIdx = Math.max(0, Math.min(CHAMBER_SEQUENCE.length - 1, safeIdx + direction));
  return CHAMBER_SEQUENCE[nextIdx];
}

export function cycleGateIndex(currentIndex: number, direction: -1 | 1): number {
  const total = CHAMBERS.length;
  return (currentIndex + direction + total) % total;
}

export function getGateIndexById(id: GateChamberId): number {
  const idx = CHAMBERS.findIndex((c) => c.id === id);
  return idx >= 0 ? idx : 0;
}

export function composeMailtoUrl(params: {
  email: string;
  subject: string;
  name: string;
  message: string;
}): string {
  const subjectText = params.subject.trim() || 'Portfolio inquiry — Dhruvan S S';
  const bodyLines = [
    params.name.trim() ? `From: ${params.name.trim()}` : '',
    params.message.trim(),
  ].filter(Boolean);

  const query = new URLSearchParams();
  query.set('subject', subjectText);
  if (bodyLines.length > 0) {
    query.set('body', bodyLines.join('\n\n'));
  }
  return `mailto:${params.email}?${query.toString().replace(/\+/g, '%20')}`;
}
