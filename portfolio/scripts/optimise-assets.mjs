#!/usr/bin/env node
/**
 * Optimises portfolio images (screenshots, architecture diagrams, Google Stitch UI/UX screens)
 * to WebP (max 1600px wide, quality 82, preserving aspect ratio) and copies PDFs unchanged
 * from ./DHRUVAN-Portfolio into ./public/assets/, then regenerates ./src/data/assetManifest.ts.
 *
 * Usage:
 *   npm install -D sharp
 *   node scripts/optimise-assets.mjs [path-to-DHRUVAN-Portfolio]
 */

import fs from 'node:fs';
import path from 'node:path';

const SOURCE_ROOT = path.resolve(process.argv[2] || 'DHRUVAN-Portfolio');
const PUBLIC_ASSETS = path.resolve('public/assets');
const MANIFEST_OUTPUT = path.resolve('src/data/assetManifest.ts');
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 82;

function toKebab(str) {
  return str
    .replace(/\.[^.]+$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function walkFiles(dir, ignoreDirs = new Set(['source'])) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignoreDirs.has(entry.name.toLowerCase())) {
        results.push(...walkFiles(fullPath, ignoreDirs));
      }
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

const RENAMES = new Map([
  ['screenshot 2026-12-10 011527.png', 'green-ai-landing'],
  ['screenshot 2026-12-10 011600.png', 'green-ai-playground'],
]);

// Maps file-derived names to the keys the site components look up.
function siteKey(key) {
  const k = key
    .replace(/fin-wise/g, 'finwise')
    .replace(/chat-gpt/g, 'chatgpt')
    .replace(/-coursera$/, '');
  const aliases = {
    'finwise-ai-01-ai-financial-coach': 'finwise-ai-financial-coach',
    'kestrel-01-chat-and-active-reminders': 'kestrel-chat-and-active-reminders',
    'little-things-studio-01-home-hero': 'little-things-home-hero',
    'little-things-studio-02-personalisation-studio': 'little-things-personalisation-studio',
    'room-in-the-box-01-landing-hero': 'room-in-the-box-landing-hero',
    'room-in-the-box-02-active-room-banner-and-brief': 'room-in-the-box-active-room',
    'room-in-the-box-03-brief-and-specialist-panel': 'room-in-the-box-specialist-panel',
    'uiux-ai-companion-room-room-interface': 'uiux-ai-companion-room-interface',
    'uiux-finwise-ai-ai-simulator': 'uiux-finwise-ai-simulator',
    'uiux-finwise-ai-financial-digital-twin': 'uiux-finwise-digital-twin',
    'uiux-finwise-ai-main-dashboard': 'uiux-finwise-main-dashboard',
    'uiux-finwise-ai-stress-testing': 'uiux-finwise-stress-testing',
    'uiux-little-things-studio-home': 'uiux-little-things-home',
    'uiux-little-things-studio-personalisation-studio': 'uiux-little-things-personalisation',
    'uiux-little-things-studio-shop-all-products': 'uiux-little-things-shop-all',
    'cert-google-ai-for-brainstorming-and-planning': 'cert-google-ai-brainstorming-planning',
    'cert-google-ai-for-research-and-insights': 'cert-google-ai-research-insights',
    'cert-google-ai-for-writing-and-communicating': 'cert-google-ai-writing-communicating',
    'cert-google-ai-for-app-building': 'cert-google-ai-app-building',
    'cert-google-ai-for-app-deployment': 'cert-google-ai-app-deployment',
    'cert-google-ai-for-content-creation': 'cert-google-ai-content-creation',
    'cert-google-ai-for-data-analysis': 'cert-google-ai-data-analysis',
    'cert-university-of-michigan-programming-for-everybody-getting-started-with-python':
      'cert-umich-programming-for-everybody',
    'cert-vanderbilt-generative-ai-deep-research-strategic-ai-edge-for-leaders':
      'cert-vanderbilt-generative-ai-deep-research',
    'cert-vanderbilt-generative-ai-strategic-leader-specialization':
      'cert-vanderbilt-generative-ai-strategic-leader',
    'cert-vanderbilt-prompt-engineering-for-chatgpt': 'cert-vanderbilt-prompt-engineering-chatgpt',
  };
  return aliases[k] || k;
}

async function main() {
  if (!fs.existsSync(SOURCE_ROOT)) {
    console.error(`Source folder not found: ${SOURCE_ROOT}`);
    console.error('Place DHRUVAN-Portfolio in the project root or pass its path as an argument.');
    process.exit(1);
  }

  let sharp;
  try {
    ({ default: sharp } = await import('sharp'));
  } catch {
    console.error('sharp is required to optimise images. Run: npm install -D sharp');
    process.exit(1);
  }

  fs.mkdirSync(path.join(PUBLIC_ASSETS, 'screenshots'), { recursive: true });
  fs.mkdirSync(path.join(PUBLIC_ASSETS, 'diagrams'), { recursive: true });
  fs.mkdirSync(path.join(PUBLIC_ASSETS, 'uiux'), { recursive: true });
  fs.mkdirSync(path.join(PUBLIC_ASSETS, 'pdfs'), { recursive: true });

  const manifest = {};

  async function processImage(inputFile, bucket, keyName) {
    keyName = siteKey(keyName);
    const outFile = path.join(PUBLIC_ASSETS, bucket, `${keyName}.webp`);
    const info = await sharp(inputFile)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toFile(outFile);

    manifest[keyName] = {
      key: keyName,
      src: `/assets/${bucket}/${keyName}.webp`,
      width: info.width,
      height: info.height,
      kind: bucket === 'screenshots' ? 'screenshot' : bucket === 'diagrams' ? 'diagram' : 'uiux',
      available: true,
    };
  }

  // 1. Project screenshots
  const screenshotsDir = path.join(SOURCE_ROOT, '06 - Visual-Assets', 'Project-Screenshots');
  for (const file of walkFiles(screenshotsDir)) {
    if (!/\.png$/i.test(file)) continue;
    const baseLower = path.basename(file).toLowerCase();
    // Skip FinWise sign-in screenshot by default for privacy unless explicitly reviewed
    if (baseLower === '02-sign-in.png') continue;
    const parent = toKebab(path.basename(path.dirname(file)));
    const renamed = RENAMES.get(baseLower);
    const keyName = renamed || `${parent}-${toKebab(path.basename(file))}`;
    await processImage(file, 'screenshots', keyName);
  }

  // 2. Architecture diagrams (ignore source/ folder)
  const diagramsDir = path.join(SOURCE_ROOT, '06 - Visual-Assets', 'Architecture-Diagrams');
  for (const file of walkFiles(diagramsDir, new Set(['source']))) {
    if (!/\.png$/i.test(file)) continue;
    const keyName = `diagram-${toKebab(path.basename(file))}`;
    await processImage(file, 'diagrams', keyName);
  }

  // 3. UI/UX screens (screen.png only, never code.html)
  const uiuxDir = path.join(SOURCE_ROOT, '07 - UI-UX');
  for (const file of walkFiles(uiuxDir)) {
    if (path.basename(file).toLowerCase() !== 'screen.png') continue;
    const rel = path.relative(uiuxDir, file).split(path.sep);
    const systemSlug = toKebab(rel[0] || 'concept');
    const screenSlug = toKebab(rel[rel.length - 2] || 'screen');
    const keyName = `uiux-${systemSlug}-${screenSlug}`;
    await processImage(file, 'uiux', keyName);
  }

  // 4. PDFs (Résumé + Certifications)
  const resumeSource = path.join(SOURCE_ROOT, '01 - Profile', 'Dhruvan_Resume.pdf');
  if (fs.existsSync(resumeSource)) {
    const dest = path.join(PUBLIC_ASSETS, 'pdfs', 'dhruvan-resume.pdf');
    fs.copyFileSync(resumeSource, dest);
    manifest['resume-pdf'] = {
      key: 'resume-pdf',
      src: '/assets/pdfs/dhruvan-resume.pdf',
      width: 0,
      height: 0,
      kind: 'pdf',
      available: true,
    };
  }

  const certsDir = path.join(SOURCE_ROOT, '05 - Certifications');
  for (const file of walkFiles(certsDir)) {
    if (!/\.pdf$/i.test(file)) continue;
    const keyName = siteKey(`cert-${toKebab(path.basename(file))}`);
    const dest = path.join(PUBLIC_ASSETS, 'pdfs', `${keyName}.pdf`);
    fs.copyFileSync(file, dest);
    manifest[keyName] = {
      key: keyName,
      src: `/assets/pdfs/${keyName}.pdf`,
      width: 0,
      height: 0,
      kind: 'pdf',
      available: true,
    };
  }

  const outputCode = `export interface AssetRecord {
  key: string;
  src: string | null;
  width: number;
  height: number;
  kind: 'screenshot' | 'diagram' | 'uiux' | 'pdf';
  available: boolean;
}

export const ASSET_MANIFEST: Record<string, AssetRecord> = ${JSON.stringify(manifest, null, 2)};

export function getAsset(key: string): AssetRecord | undefined {
  return ASSET_MANIFEST[key];
}
`;

  fs.writeFileSync(MANIFEST_OUTPUT, outputCode, 'utf8');
  console.log(`Optimised ${Object.keys(manifest).length} assets into public/assets/ and updated src/data/assetManifest.ts.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
