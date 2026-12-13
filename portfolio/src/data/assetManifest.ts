export interface AssetRecord {
  key: string;
  src: string | null;
  width: number;
  height: number;
  kind: 'screenshot' | 'diagram' | 'uiux' | 'pdf';
  available: boolean;
}

export const ASSET_MANIFEST: Record<string, AssetRecord> = {
  "finwise-ai-financial-coach": {
    "key": "finwise-ai-financial-coach",
    "src": "/assets/screenshots/finwise-ai-financial-coach.webp",
    "width": 1600,
    "height": 836,
    "kind": "screenshot",
    "available": true
  },
  "green-ai-landing": {
    "key": "green-ai-landing",
    "src": "/assets/screenshots/green-ai-landing.webp",
    "width": 1013,
    "height": 507,
    "kind": "screenshot",
    "available": true
  },
  "green-ai-playground": {
    "key": "green-ai-playground",
    "src": "/assets/screenshots/green-ai-playground.webp",
    "width": 1018,
    "height": 513,
    "kind": "screenshot",
    "available": true
  },
  "kestrel-chat-and-active-reminders": {
    "key": "kestrel-chat-and-active-reminders",
    "src": "/assets/screenshots/kestrel-chat-and-active-reminders.webp",
    "width": 1600,
    "height": 767,
    "kind": "screenshot",
    "available": true
  },
  "little-things-home-hero": {
    "key": "little-things-home-hero",
    "src": "/assets/screenshots/little-things-home-hero.webp",
    "width": 1600,
    "height": 827,
    "kind": "screenshot",
    "available": true
  },
  "little-things-personalisation-studio": {
    "key": "little-things-personalisation-studio",
    "src": "/assets/screenshots/little-things-personalisation-studio.webp",
    "width": 1600,
    "height": 828,
    "kind": "screenshot",
    "available": true
  },
  "room-in-the-box-landing-hero": {
    "key": "room-in-the-box-landing-hero",
    "src": "/assets/screenshots/room-in-the-box-landing-hero.webp",
    "width": 1600,
    "height": 825,
    "kind": "screenshot",
    "available": true
  },
  "room-in-the-box-active-room": {
    "key": "room-in-the-box-active-room",
    "src": "/assets/screenshots/room-in-the-box-active-room.webp",
    "width": 1600,
    "height": 529,
    "kind": "screenshot",
    "available": true
  },
  "room-in-the-box-specialist-panel": {
    "key": "room-in-the-box-specialist-panel",
    "src": "/assets/screenshots/room-in-the-box-specialist-panel.webp",
    "width": 1600,
    "height": 706,
    "kind": "screenshot",
    "available": true
  },
  "diagram-finwise-architecture": {
    "key": "diagram-finwise-architecture",
    "src": "/assets/diagrams/diagram-finwise-architecture.webp",
    "width": 1576,
    "height": 1668,
    "kind": "diagram",
    "available": true
  },
  "diagram-finwise-to-kestrel": {
    "key": "diagram-finwise-to-kestrel",
    "src": "/assets/diagrams/diagram-finwise-to-kestrel.webp",
    "width": 1572,
    "height": 476,
    "kind": "diagram",
    "available": true
  },
  "diagram-green-ai-routing": {
    "key": "diagram-green-ai-routing",
    "src": "/assets/diagrams/diagram-green-ai-routing.webp",
    "width": 1600,
    "height": 2177,
    "kind": "diagram",
    "available": true
  },
  "diagram-kestrel-pipeline": {
    "key": "diagram-kestrel-pipeline",
    "src": "/assets/diagrams/diagram-kestrel-pipeline.webp",
    "width": 1600,
    "height": 2281,
    "kind": "diagram",
    "available": true
  },
  "diagram-little-things-architecture": {
    "key": "diagram-little-things-architecture",
    "src": "/assets/diagrams/diagram-little-things-architecture.webp",
    "width": 1600,
    "height": 970,
    "kind": "diagram",
    "available": true
  },
  "diagram-room-in-the-box-workflow": {
    "key": "diagram-room-in-the-box-workflow",
    "src": "/assets/diagrams/diagram-room-in-the-box-workflow.webp",
    "width": 1600,
    "height": 1360,
    "kind": "diagram",
    "available": true
  },
  "uiux-ai-companion-room-interface": {
    "key": "uiux-ai-companion-room-interface",
    "src": "/assets/uiux/uiux-ai-companion-room-interface.webp",
    "width": 1600,
    "height": 1428,
    "kind": "uiux",
    "available": true
  },
  "uiux-finwise-ai-simulator": {
    "key": "uiux-finwise-ai-simulator",
    "src": "/assets/uiux/uiux-finwise-ai-simulator.webp",
    "width": 1014,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "uiux-finwise-digital-twin": {
    "key": "uiux-finwise-digital-twin",
    "src": "/assets/uiux/uiux-finwise-digital-twin.webp",
    "width": 965,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "uiux-finwise-main-dashboard": {
    "key": "uiux-finwise-main-dashboard",
    "src": "/assets/uiux/uiux-finwise-main-dashboard.webp",
    "width": 988,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "uiux-finwise-stress-testing": {
    "key": "uiux-finwise-stress-testing",
    "src": "/assets/uiux/uiux-finwise-stress-testing.webp",
    "width": 1105,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "uiux-little-things-home": {
    "key": "uiux-little-things-home",
    "src": "/assets/uiux/uiux-little-things-home.webp",
    "width": 294,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "uiux-little-things-personalisation": {
    "key": "uiux-little-things-personalisation",
    "src": "/assets/uiux/uiux-little-things-personalisation.webp",
    "width": 749,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "uiux-little-things-shop-all": {
    "key": "uiux-little-things-shop-all",
    "src": "/assets/uiux/uiux-little-things-shop-all.webp",
    "width": 847,
    "height": 1600,
    "kind": "uiux",
    "available": true
  },
  "resume-pdf": {
    "key": "resume-pdf",
    "src": "/assets/pdfs/dhruvan-resume.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-fundamentals": {
    "key": "cert-google-ai-fundamentals",
    "src": "/assets/pdfs/cert-google-ai-fundamentals.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-app-building": {
    "key": "cert-google-ai-app-building",
    "src": "/assets/pdfs/cert-google-ai-app-building.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-app-deployment": {
    "key": "cert-google-ai-app-deployment",
    "src": "/assets/pdfs/cert-google-ai-app-deployment.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-brainstorming-planning": {
    "key": "cert-google-ai-brainstorming-planning",
    "src": "/assets/pdfs/cert-google-ai-brainstorming-planning.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-content-creation": {
    "key": "cert-google-ai-content-creation",
    "src": "/assets/pdfs/cert-google-ai-content-creation.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-data-analysis": {
    "key": "cert-google-ai-data-analysis",
    "src": "/assets/pdfs/cert-google-ai-data-analysis.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-research-insights": {
    "key": "cert-google-ai-research-insights",
    "src": "/assets/pdfs/cert-google-ai-research-insights.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-writing-communicating": {
    "key": "cert-google-ai-writing-communicating",
    "src": "/assets/pdfs/cert-google-ai-writing-communicating.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-google-ai-professional-certificate": {
    "key": "cert-google-ai-professional-certificate",
    "src": "/assets/pdfs/cert-google-ai-professional-certificate.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-umich-programming-for-everybody": {
    "key": "cert-umich-programming-for-everybody",
    "src": "/assets/pdfs/cert-umich-programming-for-everybody.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-vanderbilt-generative-ai-deep-research": {
    "key": "cert-vanderbilt-generative-ai-deep-research",
    "src": "/assets/pdfs/cert-vanderbilt-generative-ai-deep-research.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-vanderbilt-generative-ai-primer": {
    "key": "cert-vanderbilt-generative-ai-primer",
    "src": "/assets/pdfs/cert-vanderbilt-generative-ai-primer.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-vanderbilt-generative-ai-strategic-leader": {
    "key": "cert-vanderbilt-generative-ai-strategic-leader",
    "src": "/assets/pdfs/cert-vanderbilt-generative-ai-strategic-leader.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  },
  "cert-vanderbilt-prompt-engineering-chatgpt": {
    "key": "cert-vanderbilt-prompt-engineering-chatgpt",
    "src": "/assets/pdfs/cert-vanderbilt-prompt-engineering-chatgpt.pdf",
    "width": 0,
    "height": 0,
    "kind": "pdf",
    "available": true
  }
};

export function getAsset(key: string): AssetRecord | undefined {
  return ASSET_MANIFEST[key];
}
