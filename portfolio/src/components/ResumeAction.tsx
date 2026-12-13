import { useEffect, useState } from 'react';
import { Download, FileText, Printer, X } from 'lucide-react';
import { getAsset } from '../data/assetManifest';
import { FEATURED_CERTIFICATIONS } from '../data/certifications';
import { EXPERIENCE_ITEMS } from '../data/experience';
import { LINKS } from '../data/links';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';

interface ResumeActionProps {
  variant?: 'primary' | 'secondary';
  label?: string;
}

/**
 * Links directly to the optimised Dhruvan_Resume.pdf when present in public/assets/pdfs/,
 * or opens a clean print-ready truthful Résumé Sheet modal (zero 404s) when source PDFs
 * have not yet been copied into public/assets/.
 */
export function ResumeAction({
  variant = 'secondary',
  label = 'Résumé',
}: ResumeActionProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const resumeAsset = getAsset('resume-pdf');

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSheetOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [sheetOpen]);

  const className =
    variant === 'primary'
      ? 'inline-flex min-h-[42px] items-center gap-2 bg-[#D07A3C] px-4 py-2 text-xs font-medium text-[#0B0A09] transition-colors hover:bg-[#E49456]'
      : 'inline-flex min-h-[42px] items-center gap-2 border border-[#E9E2D3]/22 bg-[#15120F] px-4 py-2 text-xs font-medium text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]';

  if (resumeAsset?.available && resumeAsset.src) {
    return (
      <a href={resumeAsset.src} download="Dhruvan_Resume.pdf" className={className}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </a>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setSheetOpen(true)} className={className}>
        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dhruvan S S — Résumé Summary"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0A09]/95 p-4 sm:p-6"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-3xl flex-col border border-[#E9E2D3]/18 bg-[#15120F] text-[#E9E2D3]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E9E2D3]/12 px-6 py-4">
              <div>
                <h3 className="font-display text-2xl text-[#E9E2D3]">{PROFILE.name} — Résumé</h3>
                <p className="font-mono-tech text-[11px] text-[#96A1AD]">
                  Structured summary from portfolio records
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D07A3C]/50 px-3 text-xs text-[#E9E2D3] hover:bg-[#D07A3C] hover:text-[#0B0A09]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close résumé"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[#E9E2D3]/18 text-[#B8B0A0] hover:border-[#D07A3C] hover:text-[#E9E2D3]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-6 overflow-y-auto px-6 py-6 text-sm">
              <div className="space-y-1">
                <p className="font-medium text-[#E9E2D3]">{PROFILE.role}</p>
                <p className="text-[#B8B0A0]">{PROFILE.institution}</p>
                <p className="font-mono-tech text-xs text-[#D07A3C]">
                  {LINKS.email} · github.com/dhruvan77
                </p>
              </div>

              <div className="space-y-2 border-t border-[#E9E2D3]/10 pt-4">
                <h4 className="font-mono-tech text-xs text-[#96A1AD]">Projects</h4>
                <ul className="space-y-2.5">
                  {PROJECTS.map((p) => (
                    <li key={p.slug}>
                      <span className="font-medium text-[#E9E2D3]">{p.name}</span>
                      <span className="mx-2 text-[#6F7A86]">·</span>
                      <span className="text-xs text-[#96A1AD]">{p.statusLabel}</span>
                      <p className="mt-0.5 text-xs text-[#B8B0A0]">{p.summary}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 border-t border-[#E9E2D3]/10 pt-4">
                <h4 className="font-mono-tech text-xs text-[#96A1AD]">
                  Project &amp; Hackathon Experience (Not Formal Employment)
                </h4>
                <ul className="space-y-1.5 text-xs text-[#B8B0A0]">
                  {EXPERIENCE_ITEMS.slice(0, 4).map((e) => (
                    <li key={e.id}>· {e.title}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 border-t border-[#E9E2D3]/10 pt-4">
                <h4 className="font-mono-tech text-xs text-[#96A1AD]">Featured Certifications (Coursera)</h4>
                <ul className="space-y-1 text-xs text-[#B8B0A0]">
                  {FEATURED_CERTIFICATIONS.map((c) => (
                    <li key={c.id}>
                      {c.title} — {c.issuer}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
