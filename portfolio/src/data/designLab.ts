import { ArchitectureDiagramEntry, DesignSystemEntry } from './types';

export const DESIGN_CONCEPT_LABEL = 'Design concept · placeholder data' as const;

export const DESIGN_SYSTEMS: DesignSystemEntry[] = [
  {
    id: 'finwise',
    name: 'FinWise AI — Sovereign Intelligence',
    subtitle: 'Analytical clarity for deterministic financial modelling and simulation',
    implementationStatus: 'Google Stitch design concept accompanying FinWise AI',
    linkedProject: 'finwise-ai',
    fonts: {
      display: 'Plus Jakarta Sans',
      body: 'Inter',
      specimenHeadline: 'Deterministic models paired with grounded financial guidance.',
      specimenBody:
        'Tabular precision, high-contrast surfaces, and restrained emerald and cobalt signals for analytical confidence.',
    },
    swatches: [
      { name: 'Sovereign Emerald', hex: '#006948', role: 'Primary analytical accent' },
      { name: 'Precision Blue', hex: '#0051D5', role: 'Interactive action & simulation line' },
      { name: 'Porcelain Surface', hex: '#F8F9FF', role: 'Primary light canvas' },
    ],
    screens: [
      {
        id: 'finwise-main-dashboard',
        title: 'Main Dashboard',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-finwise-main-dashboard',
        notes: 'Overview layout for net trajectories, cash-flow alerts, and coach access.',
        systemId: 'finwise',
      },
      {
        id: 'finwise-digital-twin',
        title: 'Financial Digital Twin',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-finwise-digital-twin',
        notes: 'Structured balance-sheet topology and linked account model view.',
        systemId: 'finwise',
      },
      {
        id: 'finwise-ai-simulator',
        title: 'AI Simulator',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-finwise-ai-simulator',
        notes: 'Parameterised what-if scenario exploration with deterministic curves.',
        systemId: 'finwise',
      },
      {
        id: 'finwise-stress-testing',
        title: 'Stress Testing',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-finwise-stress-testing',
        notes: 'Downside shock sensitivity panels and resilience diagnostics.',
        systemId: 'finwise',
      },
    ],
  },
  {
    id: 'little-things',
    name: 'Little Things Studio — Atelier Editorial Luxury',
    subtitle: 'Warm tactile luxury system for personalised gifting and curated hampers',
    implementationStatus: 'Implemented in the live Little Things Studio Next.js project',
    linkedProject: 'little-things-studio',
    fonts: {
      display: 'Playfair Display',
      body: 'Manrope',
      specimenHeadline: 'Thoughtful keepsakes composed with quiet craft.',
      specimenBody:
        'Editorial serif titles paired with warm cream paper grounds, ink typography, sage accents, and terracotta highlights.',
    },
    swatches: [
      { name: 'Atelier Ink', hex: '#14130F', role: 'Primary display and body ink' },
      { name: 'Botanical Sage', hex: '#566251', role: 'Secondary botanical accent' },
      { name: 'Warm Terracotta', hex: '#BD814E', role: 'Ribbon & primary callout accent' },
      { name: 'Parchment Cream', hex: '#FFF8F0', role: 'Editorial storefront canvas' },
    ],
    screens: [
      {
        id: 'lt-home',
        title: 'Home',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-little-things-home',
        notes: 'Editorial hero composition and featured gifting story.',
        systemId: 'little-things',
      },
      {
        id: 'lt-shop-all',
        title: 'Shop All Products',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-little-things-shop-all',
        notes: 'Filterable 30-product catalogue grid with quiet editorial spacing.',
        systemId: 'little-things',
      },
      {
        id: 'lt-personalisation',
        title: 'Personalisation Studio',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-little-things-personalisation',
        notes: 'Live gift monogram, packaging, and hamper customisation layout.',
        systemId: 'little-things',
      },
    ],
  },
  {
    id: 'ai-companion-room',
    name: 'AI Companion Room — Luminous Ivory & Daylight Spatial',
    subtitle: 'Calm daylight interface exploration for multi-voice conversation',
    implementationStatus: 'Concept only · not linked to a live project',
    fonts: {
      display: 'Plus Jakarta Sans',
      body: 'Inter',
      specimenHeadline: 'Daylight clarity for focused multi-perspective dialogue.',
      specimenBody:
        'Soft ivory spatial layers anchored by measured indigo focus accents without visual noise.',
    },
    swatches: [
      { name: 'Deep Indigo', hex: '#3525CD', role: 'Primary focus & active turn' },
      { name: 'Electric Indigo', hex: '#4F46E5', role: 'Interactive control accent' },
      { name: 'Luminous Ivory', hex: '#F9F9F7', role: 'Daylight spatial canvas' },
    ],
    screens: [
      {
        id: 'companion-room-interface',
        title: 'Room Interface',
        label: DESIGN_CONCEPT_LABEL,
        manifestKey: 'uiux-ai-companion-room-interface',
        notes: 'Standalone Google Stitch spatial room concept; not linked to a shipped repository.',
        systemId: 'ai-companion-room',
      },
    ],
  },
];

export const ARCHITECTURE_DIAGRAMS: ArchitectureDiagramEntry[] = [
  {
    id: 'kestrel-pipeline',
    title: 'Kestrel Ten-Step Pipeline',
    subtitle: 'Auth, memory hydration, structured planning, transactional PostgreSQL write, idempotent scheduling, and SSE / Web Push delivery',
    projectSlugs: ['kestrel'],
    manifestKey: 'diagram-kestrel-pipeline',
    summary:
      'Traces every conversational message through Firebase Auth, context hydration, intent extraction, schema-validated task planning, Drizzle/PostgreSQL transactions, idempotency-guarded workers, memory curation, and real-time push.',
  },
  {
    id: 'room-in-the-box-workflow',
    title: 'Room in the Box Multi-Agent Workflow',
    subtitle: 'Master AI → Manager speaker selection → Specialist transcript loop → Concluder → Master final answer',
    projectSlugs: ['room-in-the-box'],
    manifestKey: 'diagram-room-in-the-box-workflow',
    summary:
      'Illustrates single-speaker turn routing through Explore, Narrow, Converge, and Wrap-up phases over a shared Pydantic-validated SSE transcript.',
  },
  {
    id: 'little-things-architecture',
    title: 'Little Things Studio Architecture',
    subtitle: '17-route Next.js App Router storefront with Zustand state, Zod validation, and reduced-motion fallbacks',
    projectSlugs: ['little-things-studio'],
    manifestKey: 'diagram-little-things-architecture',
    summary:
      'Maps the 30-product catalogue, Personalisation Studio, Hamper Builder, simulated checkout validation, and guarded GSAP/Lenis/Motion/R3F layers.',
  },
  {
    id: 'finwise-architecture',
    title: 'FinWise AI Architecture',
    subtitle: 'Deterministic Python engine (61 operations, 18 tables, 88 tests) separated from the 13-tool LLM coach',
    projectSlugs: ['finwise-ai'],
    manifestKey: 'diagram-finwise-architecture',
    summary:
      'Shows the strict boundary keeping forecasting, anomaly detection, simulation, and stress testing in Python while Groq gpt-oss-120b only selects tools and explains outputs.',
  },
  {
    id: 'green-ai-routing',
    title: 'Green AI Complexity Routing',
    subtitle: 'Low, medium, and high prompt classification with tiered Groq gpt-oss dispatch and fallback chain',
    projectSlugs: ['green-ai'],
    manifestKey: 'diagram-green-ai-routing',
    summary:
      'Depicts prompt triage into three complexity tiers, model dispatch across smaller and larger Groq models, automatic fallback handling, and simulated estimate readout.',
  },
  {
    id: 'finwise-to-kestrel',
    title: 'FinWise AI to Kestrel Lineage',
    subtitle: 'Architectural evolution from tool-bound financial coaching to proactive conversational task companionship',
    projectSlugs: ['finwise-ai', 'kestrel'],
    manifestKey: 'diagram-finwise-to-kestrel',
    summary:
      'Documents how structured model boundaries, relational rigor, and auth patterns from FinWise AI carried forward into Kestrel’s transactional reminder and push architecture.',
  },
];
