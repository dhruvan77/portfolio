import { GateMeta } from './types';

export const PROFILE = {
  name: 'Dhruvan S S',
  wordmark: 'DHRUVAN S S',
  introSubtitle: 'Software & AI product developer',
  heroLine: 'I build AI-powered products, and the engineering that makes them usable.',
  role: 'Second-year B.Tech Computer Science and Engineering student',
  institution: 'Mar Athanasius College of Engineering, Kerala, India',
  positioning:
    'Builds full-stack and AI-powered applications and takes ideas from concept to working prototype.',
  aboutParagraphs: [
    'I am a second-year B.Tech Computer Science and Engineering student at Mar Athanasius College of Engineering in Kerala, India. Alongside my coursework, I design and build full-stack and AI-powered applications from initial idea through working prototype.',
    'My work focuses on the engineering layer that turns a language model call into a reliable product: schema-validated model outputs, transactional database writes, idempotent background schedulers, real-time streaming delivery, and keeping quantitative calculations in deterministic code while using models for tool selection and grounded explanations.',
    'Every project presented here is an independent build, earlier prototype, or hackathon team effort—documented honestly alongside its current scope and limitations.',
  ],
  focusAreas: [
    'LLM integration',
    'Multi-agent workflows',
    'Schema-validated model output',
    'Transactional writes',
    'Idempotent schedulers',
    'Real-time delivery',
    'Deterministic calculations with AI-assisted explanations',
  ],
  workingWith: [
    'TypeScript, React & Next.js',
    'Python & FastAPI',
    'PostgreSQL, Drizzle & SQLAlchemy',
    'Gemini, Groq & OpenAI-compatible APIs',
    'Server-Sent Events & Web Push',
    'GSAP, Three.js & Tailwind CSS',
  ],
  seeking:
    'Software engineering and AI product internships. Open to collaborations and small freelance builds.',
} as const;

export const CHAMBERS: GateMeta[] = [
  {
    id: 'about',
    index: '01',
    label: 'About',
    shortTitle: 'About',
    descriptor: 'Profile, focus areas, and engineering positioning',
    angleRad: 0,
  },
  {
    id: 'projects',
    index: '02',
    label: 'Projects',
    shortTitle: 'Projects',
    descriptor: 'Five interactive exhibits from Kestrel to Green AI',
    angleRad: Math.PI / 3,
  },
  {
    id: 'skills',
    index: '03',
    label: 'Skills',
    shortTitle: 'Skills',
    descriptor: 'Interactive technology constellation linked to builds',
    angleRad: (2 * Math.PI) / 3,
  },
  {
    id: 'lab',
    index: '04',
    label: 'The Lab',
    shortTitle: 'The Lab',
    descriptor: 'Design systems, concept screens, and six schematics',
    angleRad: Math.PI,
  },
  {
    id: 'archive',
    index: '05',
    label: 'Archive',
    shortTitle: 'Archive',
    descriptor: 'Project milestones, hackathon builds, and certifications',
    angleRad: (4 * Math.PI) / 3,
  },
  {
    id: 'contact',
    index: '06',
    label: 'Contact',
    shortTitle: 'Contact',
    descriptor: 'Direct email composer, GitHub, LinkedIn, and résumé',
    angleRad: (5 * Math.PI) / 3,
  },
];
