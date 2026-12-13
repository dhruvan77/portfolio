import { LINKS } from './links';
import { ProjectItem } from './types';

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'kestrel',
    indexNumber: '01',
    name: 'Kestrel',
    roleTag: 'Flagship · Solo build',
    flagship: true,
    statusLabel: 'Working prototype, solo build',
    summary:
      'Proactive conversational AI companion. It turns casual chat into individually tracked reminders and follows up through live streams and push.',
    overview:
      'Kestrel is a solo full-stack prototype built to bridge casual conversation and dependable personal follow-through. Rather than acting as a stateless chat window, it extracts structured task plans from dialogue, persists them transactionally in PostgreSQL, and triggers timely check-ins over Server-Sent Events and Web Push.',
    problem:
      'Conversational assistants forget commitments once the tab closes, while conventional reminder apps force rigid form entry for every small intention.',
    solution:
      'A ten-step server-orchestrated pipeline that loads user history, active tasks, and curated memory, generates schema-validated task plans, writes them transactionally with idempotency guards, and follows up proactively via background workers, SSE, and Web Push.',
    features: [
      'Google sign-in via Firebase Auth with persistent user history and memory',
      'Intent and context agent converting natural messages into structured task plans',
      'Transactional PostgreSQL writes on Google Cloud SQL via Drizzle ORM',
      'Background scheduler with idempotency guards to prevent duplicate notifications',
      'Live Server-Sent Events (SSE) stream paired with Service Worker Web Push delivery',
      'Curated memory layer feeding grounded conversational replies',
    ],
    architectureSummary:
      'A deterministic ten-step execution loop coordinates auth, memory hydration, LLM structured planning, PostgreSQL transactions, background scheduling, and real-time delivery.',
    architectureSteps: [
      '1. Google sign-in',
      '2. Load history, tasks and memory',
      '3. Intent / context agent',
      '4. Structured task plan',
      '5. Transactional PostgreSQL write',
      '6. Scheduler / background worker',
      '7. Idempotency guards',
      '8. Memory curation',
      '9. Grounded reply',
      '10. SSE and Web Push delivery',
    ],
    stack: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'PostgreSQL (Google Cloud SQL)',
      'Drizzle ORM',
      'Firebase Auth',
      'Gemini & OpenAI-compatible models',
      'Service Workers',
      'Web Push',
      'SSE',
    ],
    contribution:
      'Sole designer and developer across the React/TypeScript frontend, Node/Express API, PostgreSQL schema and Drizzle migrations, scheduler idempotency logic, and push notification pipeline.',
    honestStatus:
      'Working prototype built solo. There is currently no public repository, hosted public demo, or public walkthrough video. Evolved and renamed from FinWise AI.',
    lineageNote: 'Evolved and renamed from FinWise AI.',
    notPublicYet: true,
    links: [],
    diagramId: 'kestrel-pipeline',
    screenshots: [
      {
        id: 'kestrel-01',
        title: 'Chat & Active Reminders',
        caption: 'Conversational companion interface alongside individually tracked proactive reminders.',
        manifestKey: 'kestrel-chat-and-active-reminders',
        aspect: '16:9',
        schematicType: 'kestrel-chat',
      },
    ],
    exhibitTitle: 'Gyroscopic Chronometer',
    exhibitSubtitle: 'Ten-node pipeline ring with travelling execution pulse and orbiting task tokens',
  },
  {
    slug: 'room-in-the-box',
    indexNumber: '02',
    name: 'Room in the Box',
    roleTag: 'Multi-agent studio',
    statusLabel: 'Live demo, public repository',
    summary:
      'Multi-agent AI discussion studio where a Manager AI routes turns across specialist personas over a shared transcript before a Master AI synthesises the answer.',
    overview:
      'Room in the Box orchestrates structured multi-perspective discussions around a user brief. Instead of dumping parallel disconnected responses, a Manager AI selects one specialist per turn through four explicit discussion phases before a Concluder and Master AI produce the final synthesis.',
    problem:
      'Single-prompt chats collapse competing perspectives into generic middle-ground answers, while naive multi-agent loops talk over one another without converging.',
    solution:
      'A turn-routed multi-agent backend in FastAPI and Pydantic streaming live turns over SSE: Master AI frames the brief, Manager AI picks one speaker per turn across Explore → Narrow → Converge → Wrap-up, specialists reply over the shared transcript, and the Concluder hands off to the Master for the final answer.',
    features: [
      'Turn-based orchestration: Master AI → Manager AI → Specialists → Concluder → Master final answer',
      'Built-in roles: Student, Professor, Scientist, Judge, Technical Expert, Product Manager, Devil’s Advocate, plus custom roles',
      'Explicit four-phase convergence lifecycle: Explore → Narrow → Converge → Wrap-up',
      'Real-time turn streaming via Server-Sent Events (SSE) with Pydantic schema validation',
      'Persistent room transcripts backed by Supabase and animated React/Vite interface',
    ],
    architectureSummary:
      'FastAPI orchestrator manages phase state and calls Groq (gpt-oss-120b) via HTTPX with structured Pydantic schemas, streaming each specialist turn over SSE to the React client.',
    architectureSteps: [
      'Master AI frames the user brief',
      'Manager AI picks one specialist per turn',
      'Specialists respond sequentially over shared transcript',
      'Phases advance: Explore → Narrow → Converge → Wrap-up',
      'Concluder summarises key tensions and agreements',
      'Master AI composes the grounded final answer',
    ],
    stack: [
      'Python',
      'FastAPI',
      'HTTPX',
      'Pydantic',
      'SSE',
      'Groq (gpt-oss-120b)',
      'Supabase',
      'React',
      'Vite',
      'Framer Motion',
    ],
    contribution:
      'End-to-end architecture, orchestration state machine, FastAPI SSE backend, Supabase persistence, and React interface—built with AI-assisted coding.',
    honestStatus:
      'Live demo with public repository. Built using AI-assisted coding—stated plainly here and in project documentation. Discussion quality depends on upstream Groq model availability and rate limits.',
    links: [
      {
        label: 'Live demo',
        href: LINKS.projects.roomInTheBoxDemo,
        kind: 'demo',
      },
      {
        label: 'Repository',
        href: LINKS.projects.roomInTheBoxRepo,
        kind: 'repo',
      },
    ],
    diagramId: 'room-in-the-box-workflow',
    screenshots: [
      {
        id: 'room-01',
        title: 'Landing Hero',
        caption: 'Entry experience for launching a new multi-agent discussion room.',
        manifestKey: 'room-in-the-box-landing-hero',
        aspect: '16:9',
        schematicType: 'room-landing',
      },
      {
        id: 'room-02',
        title: 'Active Room Banner & Brief',
        caption: 'Phase progression header and shared discussion brief.',
        manifestKey: 'room-in-the-box-active-room',
        aspect: '16:9',
        schematicType: 'room-active',
      },
      {
        id: 'room-03',
        title: 'Brief & Specialist Panel',
        caption: 'Active specialist roster and turn-by-turn shared transcript stream.',
        manifestKey: 'room-in-the-box-specialist-panel',
        aspect: '16:9',
        schematicType: 'room-specialists',
      },
    ],
    exhibitTitle: 'Orchestration Chamber',
    exhibitSubtitle: 'Glass enclosure with Manager core beaming turns to specialist orbs beneath a floating Concluder',
  },
  {
    slug: 'little-things-studio',
    indexNumber: '03',
    name: 'Little Things Studio',
    roleTag: 'Frontend storefront demo',
    statusLabel: 'Frontend-only demo, public repository',
    summary:
      'Personalised-gifting storefront with a live personalisation studio, hamper builder, and simulated cart-to-checkout flow across 17 routes and a 30-product catalogue.',
    overview:
      'Little Things Studio translates an editorial luxury gifting design system into a responsive Next.js App Router storefront. It combines a 30-product catalogue, interactive hamper assembly, live gift personalisation, and layered GSAP, Lenis, and Motion choreography with reduced-motion and mobile fallbacks.',
    problem:
      'Gifting storefronts often flatten personalisation into static text inputs and drop responsiveness or accessibility when layering rich editorial motion.',
    solution:
      'A structured 17-route Next.js frontend backed by Zustand client state, React Hook Form + Zod validation, Three.js via R3F accents, and progressive motion layering with reduced-motion and mobile fallbacks.',
    features: [
      '17 App Router routes and a 30-product curated gifting catalogue',
      'Interactive Personalisation Studio with live gift customisation controls',
      'Multi-item Hamper Builder with Zustand cart state management',
      'Validated simulated cart-to-checkout workflow using React Hook Form and Zod',
      'Layered GSAP / ScrollTrigger, Lenis smooth scrolling, and Motion animations with reduced-motion and mobile fallbacks',
      'Implemented directly from the Atelier Editorial Luxury design system',
    ],
    architectureSummary:
      'Next.js App Router application driven by typed catalogue data, Zustand stores for cart and hamper state, Zod-validated forms, and guarded animation hooks.',
    stack: [
      'Next.js App Router',
      'React',
      'TypeScript',
      'Tailwind 4',
      'Zustand',
      'GSAP / ScrollTrigger',
      'Lenis',
      'Motion',
      'React Hook Form',
      'Zod',
      'Three.js via R3F',
    ],
    contribution:
      'Implemented the Stitch-exported Atelier Editorial Luxury design system into Next.js, built all 17 routes, catalogue state, personalisation studio, hamper builder, and animation fallbacks.',
    honestStatus:
      'Frontend-only demo with public repository. Payments, orders, and user accounts are completely simulated on the client—there is no real checkout backend or payment processing.',
    links: [
      {
        label: 'Live demo',
        href: LINKS.projects.littleThingsDemo,
        kind: 'demo',
      },
      {
        label: 'Repository',
        href: LINKS.projects.littleThingsRepo,
        kind: 'repo',
      },
    ],
    diagramId: 'little-things-architecture',
    screenshots: [
      {
        id: 'lt-01',
        title: 'Storefront Home Hero',
        caption: 'Atelier Editorial Luxury storefront hero implemented in Next.js App Router.',
        manifestKey: 'little-things-home-hero',
        aspect: '16:9',
        schematicType: 'little-things-home',
      },
      {
        id: 'lt-02',
        title: 'Personalisation Studio',
        caption: 'Live gift personalisation controls and simulated cart flow.',
        manifestKey: 'little-things-personalisation-studio',
        aspect: '16:9',
        schematicType: 'little-things-studio',
      },
    ],
    exhibitTitle: 'Atelier Keepsake Box',
    exhibitSubtitle: 'Sculpted gift box with animated copper-terracotta ribbon forming a bow and an opening lid',
  },
  {
    slug: 'finwise-ai',
    indexNumber: '04',
    name: 'FinWise AI',
    roleTag: 'Decision-intelligence · Earlier phase',
    statusLabel: 'Earlier phase · Presented at Arthaton 2026',
    summary:
      'Financial decision-intelligence platform where deterministic Python computes every figure and an LLM coach with 13 server-bound tools selects tools and explains results.',
    overview:
      'FinWise AI separates numerical truth from language generation. Forecasting, anomaly detection, what-if simulation, and stress testing execute in deterministic Python (Pandas, scikit-learn, Statsmodels), while the Groq-powered coach operates strictly through 13 server-bound tools to explain verified outputs.',
    problem:
      'Letting a language model invent or approximate financial figures causes silent arithmetic hallucinations that undermine user trust.',
    solution:
      'An 18-table relational backend exposing 61 documented FastAPI operations and deterministic analytical modules, verified by a Pytest suite of 88 passing tests, paired with a constrained 13-tool LLM coaching layer.',
    features: [
      'Deterministic Python financial engine computing every figure before explanation',
      'LLM financial coach bound to 13 server-side tools (tool selection + grounded explanation only)',
      '61 documented API operations backed by 18 relational database tables',
      'Pytest suite with 88 passing automated tests',
      'Forecasting, anomaly detection, what-if simulation, and stress testing modules',
      'Predecessor architecture that later evolved into Kestrel',
    ],
    architectureSummary:
      'FastAPI + SQLAlchemy/Alembic backend over 18 tables runs deterministic Statsmodels/scikit-learn/Pandas pipelines; Groq gpt-oss-120b invokes 13 server-bound tools without performing raw math.',
    stack: [
      'Python',
      'FastAPI',
      'SQLAlchemy / Alembic',
      'scikit-learn',
      'Statsmodels',
      'Pandas',
      'Groq gpt-oss-120b',
      'Supabase Auth',
      'Vanilla JS frontend',
    ],
    contribution:
      'Designed and built the deterministic analytics engine, 18-table schema, 61 FastAPI operations, 13-tool LLM boundary, 88-test Pytest suite, and vanilla JS interface; presented at Arthaton 2026.',
    honestStatus:
      'Earlier phase project presented at Arthaton 2026 (no ranking claimed). Later evolved and renamed into Kestrel. Not a licensed financial advisory product.',
    lineageNote: 'Predecessor that evolved into Kestrel.',
    links: [
      {
        label: 'Repository',
        href: LINKS.projects.finwiseRepo,
        kind: 'repo',
      },
      {
        label: 'Demo video',
        href: LINKS.projects.finwiseVideo,
        kind: 'video',
      },
    ],
    diagramId: 'finwise-architecture',
    screenshots: [
      {
        id: 'finwise-01',
        title: 'AI Financial Coach',
        caption: 'Server-bound 13-tool coaching interface explaining deterministic financial outputs.',
        manifestKey: 'finwise-ai-financial-coach',
        aspect: '16:9',
        schematicType: 'finwise-coach',
      },
    ],
    exhibitTitle: 'Forecast Ribbon & Branches',
    exhibitSubtitle: 'Progressive deterministic trajectory, confidence band, what-if forks, and highlighted anomalies',
  },
  {
    slug: 'green-ai',
    indexNumber: '05',
    name: 'Green AI',
    roleTag: 'Hackathon prototype · 4-person team',
    statusLabel: 'Earlier hackathon prototype · Final round',
    summary:
      'Routes prompts by complexity (low, medium, high) to smaller or larger models with a fallback chain and an estimated resource readout.',
    overview:
      'Built during an approximately eight-hour hackathon sprint by a four-person team, Green AI classifies incoming prompts into low, medium, or high complexity tiers and dispatches them to appropriately sized Groq gpt-oss models with a resilience fallback chain.',
    problem:
      'Sending trivial queries to the largest available language model wastes compute and latency when smaller models can answer reliably.',
    solution:
      'A FastAPI complexity router paired with a React/Vite playground that classifies prompt tier, routes across smaller or larger models with automatic fallback handling, and displays an illustrative estimated resource readout.',
    features: [
      'Three-tier complexity classification (low, medium, high) for prompt dispatch',
      'Model routing across smaller and larger Groq gpt-oss models',
      'Automatic fallback chain when a target model fails or hits limits',
      'Interactive React + Vite + Tailwind playground with simulated resource readout',
    ],
    architectureSummary:
      'React/Vite client submits prompts to a FastAPI router that scores prompt complexity and dispatches through a tiered Groq model map with ordered fallbacks.',
    stack: [
      'Python',
      'FastAPI',
      'Groq gpt-oss models',
      'React',
      'Vite',
      'Tailwind CSS',
    ],
    contribution:
      'Built collaboratively as part of a four-person hackathon team in approximately eight hours; individual task split is not overstated here.',
    honestStatus:
      'Earlier hackathon prototype built by a four-person team in approximately eight hours; reached the final round. Hackathon name, final ranking, and individual scope are not claimed. Projected efficiency percentages are illustrative only and are never quoted here. Repository belongs to teammate Anirudh-J-bit.',
    links: [
      {
        label: 'Team repository',
        href: LINKS.projects.greenAiTeamRepo,
        kind: 'team-repo',
      },
    ],
    diagramId: 'green-ai-routing',
    screenshots: [
      {
        id: 'green-01',
        title: 'Green AI Landing',
        caption: 'Overview of complexity-aware prompt routing across model sizes.',
        manifestKey: 'green-ai-landing',
        aspect: '16:9',
        schematicType: 'green-ai-landing',
      },
      {
        id: 'green-02',
        title: 'Green AI Playground',
        caption: 'Prototype interface · figures are simulated estimates',
        manifestKey: 'green-ai-playground',
        aspect: '16:9',
        schematicType: 'green-ai-playground',
      },
    ],
    exhibitTitle: 'Refracting Complexity Prism',
    exhibitSubtitle: 'Incident prompt beam refracting into low, medium, and high complexity model paths',
  },
];

export function getProjectBySlug(slug: string | null | undefined): ProjectItem | undefined {
  if (!slug) return undefined;
  return PROJECTS.find((p) => p.slug === slug);
}
