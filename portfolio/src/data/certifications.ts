import { CertificationItem } from './types';

export const CERTIFICATIONS_PLATFORM = 'Coursera';

export const CERTIFICATIONS: CertificationItem[] = [
  // Featured three
  {
    id: 'google-ai-professional-certificate',
    title: 'Google AI Professional Certificate',
    issuer: 'Google',
    platform: 'Coursera',
    featured: true,
    pdfAssetKey: 'cert-google-ai-professional-certificate',
  },
  {
    id: 'vanderbilt-generative-ai-strategic-leader',
    title: 'Generative AI Strategic Leader Specialization',
    issuer: 'Vanderbilt University',
    platform: 'Coursera',
    featured: true,
    pdfAssetKey: 'cert-vanderbilt-generative-ai-strategic-leader',
  },
  {
    id: 'vanderbilt-prompt-engineering-chatgpt',
    title: 'Prompt Engineering for ChatGPT',
    issuer: 'Vanderbilt University',
    platform: 'Coursera',
    featured: true,
    pdfAssetKey: 'cert-vanderbilt-prompt-engineering-chatgpt',
  },

  // Remaining Google courses
  {
    id: 'google-ai-fundamentals',
    title: 'AI Fundamentals',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-fundamentals',
  },
  {
    id: 'google-ai-brainstorming-planning',
    title: 'AI for Brainstorming and Planning',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-brainstorming-planning',
  },
  {
    id: 'google-ai-research-insights',
    title: 'AI for Research and Insights',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-research-insights',
  },
  {
    id: 'google-ai-content-creation',
    title: 'AI for Content Creation',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-content-creation',
  },
  {
    id: 'google-ai-writing-communicating',
    title: 'AI for Writing and Communicating',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-writing-communicating',
  },
  {
    id: 'google-ai-data-analysis',
    title: 'AI for Data Analysis',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-data-analysis',
  },
  {
    id: 'google-ai-app-building',
    title: 'AI for App Building',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-app-building',
  },
  {
    id: 'google-ai-app-deployment',
    title: 'AI for App Deployment',
    issuer: 'Google',
    platform: 'Coursera',
    pdfAssetKey: 'cert-google-ai-app-deployment',
  },

  // Remaining Vanderbilt University courses
  {
    id: 'vanderbilt-generative-ai-primer',
    title: 'Generative AI Primer',
    issuer: 'Vanderbilt University',
    platform: 'Coursera',
    pdfAssetKey: 'cert-vanderbilt-generative-ai-primer',
  },
  {
    id: 'vanderbilt-generative-ai-deep-research',
    title: 'Generative AI Deep Research – Strategic AI Edge for Leaders',
    issuer: 'Vanderbilt University',
    platform: 'Coursera',
    pdfAssetKey: 'cert-vanderbilt-generative-ai-deep-research',
  },

  // University of Michigan
  {
    id: 'umich-programming-for-everybody',
    title: 'Programming for Everybody (Getting Started with Python)',
    issuer: 'University of Michigan',
    platform: 'Coursera',
    pdfAssetKey: 'cert-umich-programming-for-everybody',
  },
];

export const FEATURED_CERTIFICATIONS = CERTIFICATIONS.filter((c) => c.featured);

export const GROUPED_REMAINING_CERTIFICATIONS: Array<{
  issuer: CertificationItem['issuer'];
  items: CertificationItem[];
}> = [
  {
    issuer: 'Google',
    items: CERTIFICATIONS.filter((c) => !c.featured && c.issuer === 'Google'),
  },
  {
    issuer: 'Vanderbilt University',
    items: CERTIFICATIONS.filter((c) => !c.featured && c.issuer === 'Vanderbilt University'),
  },
  {
    issuer: 'University of Michigan',
    items: CERTIFICATIONS.filter((c) => !c.featured && c.issuer === 'University of Michigan'),
  },
];
