import { ExperienceItem } from './types';

export const ARCHIVE_BANNER = 'Project and hackathon experience, not formal employment.';

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'independent-dev',
    title: 'Independent software and AI application development',
    category: 'Independent Build',
    detail:
      'Building full-stack and AI-powered prototypes end to end alongside second-year B.Tech Computer Science and Engineering coursework at Mar Athanasius College of Engineering.',
    relatedProjects: ['kestrel', 'room-in-the-box', 'little-things-studio', 'finwise-ai'],
  },
  {
    id: 'arthaton-2026',
    title: 'Presented FinWise AI at Arthaton 2026',
    category: 'Presentation',
    detail:
      'Demonstrated the deterministic financial engine, 13-tool LLM coach, and 88-test backend at Arthaton 2026. No ranking is claimed.',
    relatedProjects: ['finwise-ai'],
  },
  {
    id: 'green-ai-hackathon',
    title: 'Green AI prototype reached a hackathon final round',
    category: 'Hackathon',
    detail:
      'Built collaboratively with a four-person team in approximately eight hours, routing prompts by complexity across Groq gpt-oss models with a fallback chain.',
    relatedProjects: ['green-ai'],
  },
  {
    id: 'resilient-ai-apis',
    title: 'Production-minded LLM API integration',
    category: 'Engineering Practice',
    detail:
      'Practical experience integrating Gemini, Groq, and OpenAI-compatible APIs while handling rate limits, malformed structured outputs, retries, and fallback chains.',
    relatedProjects: ['kestrel', 'room-in-the-box', 'finwise-ai', 'green-ai'],
  },
  {
    id: 'multi-stage-agents',
    title: 'Manager-routed and multi-stage agent workflows',
    category: 'Engineering Practice',
    detail:
      'Designed turn-based specialist orchestration in Room in the Box and a ten-step intent, planning, persistence, and memory pipeline in Kestrel.',
    relatedProjects: ['kestrel', 'room-in-the-box'],
  },
  {
    id: 'end-to-end-prototypes',
    title: 'Full-stack prototypes from schema to live delivery',
    category: 'Independent Build',
    detail:
      'Combined relational databases (PostgreSQL, Drizzle, SQLAlchemy/Alembic), authentication (Firebase Auth, Supabase Auth), and live SSE / Web Push delivery.',
    relatedProjects: ['kestrel', 'room-in-the-box', 'finwise-ai'],
  },
  {
    id: 'deterministic-code',
    title: 'Keeping quantitative calculations in deterministic code',
    category: 'Engineering Practice',
    detail:
      'Isolated forecasting, anomaly detection, and stress-testing math inside deterministic Python modules while restricting language models to tool selection and explanation.',
    relatedProjects: ['finwise-ai'],
  },
  {
    id: 'stitch-to-nextjs',
    title: 'Implementing Stitch design exports in Next.js',
    category: 'Engineering Practice',
    detail:
      'Translated Google Stitch editorial concepts into a 17-route Next.js App Router storefront with Zustand state, Zod validation, and reduced-motion fallbacks.',
    relatedProjects: ['little-things-studio'],
  },
];
