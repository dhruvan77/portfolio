import { useEffect, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { ProjectScreenshot } from '../data/types';
import { InterfacePreviewPlate } from './InterfacePreviewPlate';

interface GalleryProps {
  screenshots: ProjectScreenshot[];
  projectName: string;
}

function getPlateConfig(type: ProjectScreenshot['schematicType']): {
  palette: [string, string, string];
  layoutHint: 'dashboard' | 'chat' | 'storefront' | 'studio' | 'router';
} {
  switch (type) {
    case 'kestrel-chat':
      return { palette: ['#12100E', '#D07A3C', '#E9E2D3'], layoutHint: 'chat' };
    case 'room-landing':
    case 'room-active':
    case 'room-specialists':
      return { palette: ['#141210', '#D07A3C', '#E9E2D3'], layoutHint: 'chat' };
    case 'little-things-home':
    case 'little-things-studio':
      return { palette: ['#1B1814', '#BD814E', '#FFF8F0'], layoutHint: 'storefront' };
    case 'finwise-coach':
      return { palette: ['#0F1514', '#006948', '#F8F9FF'], layoutHint: 'dashboard' };
    case 'green-ai-landing':
    case 'green-ai-playground':
      return { palette: ['#111512', '#5E9C76', '#E9E2D3'], layoutHint: 'router' };
  }
}

export function Gallery({ screenshots, projectName }: GalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setActiveIndex(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeIndex]);

  const activeShot = activeIndex !== null ? screenshots[activeIndex] : null;

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {screenshots.map((shot, idx) => {
          const cfg = getPlateConfig(shot.schematicType);
          return (
            <figure key={shot.id} className="space-y-2">
              <button
                type="button"
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setActiveIndex(idx);
                }}
                className="group relative block w-full text-left focus-visible:outline-2 focus-visible:outline-[#D07A3C]"
                aria-label={`Inspect ${projectName} screen: ${shot.title}`}
              >
                <InterfacePreviewPlate
                  manifestKey={shot.manifestKey}
                  title={shot.title}
                  caption={shot.caption}
                  palette={cfg.palette}
                  layoutHint={cfg.layoutHint}
                />
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 border border-[#E9E2D3]/20 bg-[#0B0A09]/90 px-2 py-1 font-mono-tech text-[10px] text-[#E9E2D3] opacity-85 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  Inspect
                </span>
              </button>
              <figcaption className="text-xs leading-relaxed text-[#96A1AD]">
                <span className="text-[#E9E2D3]/85">{shot.title}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#6F7A86]">·</span>
                <span>{shot.caption}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Accessible Lightbox Modal */}
      {activeShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} — ${activeShot.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0A09]/95 p-6"
          onClick={() => {
            setActiveIndex(null);
            triggerRef.current?.focus();
          }}
        >
          <div
            className="w-full max-w-4xl border border-[#E9E2D3]/18 bg-[#15120F] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h4 className="font-display text-2xl text-[#E9E2D3]">{activeShot.title}</h4>
                <p className="text-xs text-[#96A1AD]">{activeShot.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(null);
                  triggerRef.current?.focus();
                }}
                aria-label="Close screen preview"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#E9E2D3]/20 text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <InterfacePreviewPlate
              manifestKey={activeShot.manifestKey}
              title={activeShot.title}
              caption={activeShot.caption}
              palette={getPlateConfig(activeShot.schematicType).palette}
              layoutHint={getPlateConfig(activeShot.schematicType).layoutHint}
            />
          </div>
        </div>
      )}
    </div>
  );
}
