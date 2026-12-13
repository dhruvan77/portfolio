export type ChamberId =
  | 'hub'
  | 'about'
  | 'projects'
  | 'skills'
  | 'lab'
  | 'archive'
  | 'contact';

export type GateChamberId = Exclude<ChamberId, 'hub'>;

export type ProjectSlug =
  | 'kestrel'
  | 'room-in-the-box'
  | 'little-things-studio'
  | 'finwise-ai'
  | 'green-ai';

export type ViewMode = '3d' | 'index';

export type SkillLevel = 'working' | 'project' | 'familiar';

export interface ExternalLinkItem {
  label: string;
  href: string;
  kind: 'demo' | 'repo' | 'team-repo' | 'video' | 'profile' | 'email' | 'resume';
}

export interface ProjectScreenshot {
  id: string;
  title: string;
  caption: string;
  manifestKey: string;
  aspect: '16:9' | '4:3';
  schematicType:
    | 'kestrel-chat'
    | 'room-landing'
    | 'room-active'
    | 'room-specialists'
    | 'little-things-home'
    | 'little-things-studio'
    | 'finwise-coach'
    | 'green-ai-landing'
    | 'green-ai-playground';
}

export interface ProjectItem {
  slug: ProjectSlug;
  indexNumber: string;
  name: string;
  roleTag: string;
  flagship?: boolean;
  statusLabel: string;
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  architectureSummary: string;
  architectureSteps?: string[];
  stack: string[];
  contribution: string;
  honestStatus: string;
  lineageNote?: string;
  notPublicYet?: boolean;
  links: ExternalLinkItem[];
  diagramId: ArchitectureDiagramId;
  screenshots: ProjectScreenshot[];
  exhibitTitle: string;
  exhibitSubtitle: string;
}

export interface SkillItem {
  id: string;
  name: string;
  level: SkillLevel;
  category: 'Languages & Frontend' | 'Backend & Data' | 'AI & Systems' | 'Tooling & Cloud';
  linkedProjects: ProjectSlug[];
}

export interface SkillConnectionGroup {
  capability: string;
  projects: ProjectSlug[];
}

export interface ExperienceItem {
  id: string;
  title: string;
  category: 'Independent Build' | 'Presentation' | 'Hackathon' | 'Engineering Practice';
  detail: string;
  relatedProjects: ProjectSlug[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: 'Google' | 'Vanderbilt University' | 'University of Michigan';
  platform: 'Coursera';
  featured?: boolean;
  pdfAssetKey: string;
}

export interface DesignSystemSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface DesignConceptScreen {
  id: string;
  title: string;
  label: 'Design concept · placeholder data';
  manifestKey: string;
  notes: string;
  systemId: 'finwise' | 'little-things' | 'ai-companion-room';
}

export interface DesignSystemEntry {
  id: 'finwise' | 'little-things' | 'ai-companion-room';
  name: string;
  subtitle: string;
  implementationStatus: string;
  linkedProject?: ProjectSlug;
  fonts: {
    display: string;
    body: string;
    specimenHeadline: string;
    specimenBody: string;
  };
  swatches: DesignSystemSwatch[];
  screens: DesignConceptScreen[];
}

export type ArchitectureDiagramId =
  | 'kestrel-pipeline'
  | 'room-in-the-box-workflow'
  | 'little-things-architecture'
  | 'green-ai-routing'
  | 'finwise-architecture'
  | 'finwise-to-kestrel';

export interface ArchitectureDiagramEntry {
  id: ArchitectureDiagramId;
  title: string;
  subtitle: string;
  projectSlugs: ProjectSlug[];
  manifestKey: string;
  summary: string;
}

export interface GateMeta {
  id: GateChamberId;
  index: string;
  label: string;
  shortTitle: string;
  descriptor: string;
  angleRad: number;
}
