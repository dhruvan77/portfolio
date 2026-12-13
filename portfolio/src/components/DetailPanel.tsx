import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ARCHITECTURE_DIAGRAMS } from '../data/designLab';
import { PROJECTS } from '../data/projects';
import { ProjectItem, ProjectSlug } from '../data/types';
import { ArchitectureSchematic } from './ArchitectureSchematic';
import { Gallery } from './Gallery';
import { HonestStatus } from './HonestStatus';
import { StackChips } from './StackChips';

interface DetailPanelProps {
  project: ProjectItem;
  onClose: () => void;
  onSelectProject: (slug: ProjectSlug) => void;
}

export function DetailPanel({ project, onClose, onSelectProject }: DetailPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];
  const diagram = ARCHITECTURE_DIAGRAMS.find((d) => d.id === project.diagramId);

  // Move focus cleanly into the detail panel and trap Tab focus inside it
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [project.slug]);

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      className="fixed top-16 right-0 bottom-0 z-30 flex w-full max-w-2xl flex-col border-l border-[#E9E2D3]/14 bg-[#0B0A09]/96 text-[#E9E2D3]"
    >
      {/* Top Panel Controls */}
      <div className="flex items-center justify-between gap-4 border-b border-[#E9E2D3]/12 px-6 py-4">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-[#E9E2D3] transition-colors hover:text-[#D07A3C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Exhibits (Esc)
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectProject(prevProject.slug)}
            aria-label={`Previous project: ${prevProject.name}`}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#E9E2D3]/16 text-[#B8B0A0] transition-colors hover:border-[#D07A3C] hover:text-[#E9E2D3]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="font-mono-tech text-xs text-[#96A1AD]">
            {project.indexNumber} / 05
          </span>
          <button
            type="button"
            onClick={() => onSelectProject(nextProject.slug)}
            aria-label={`Next project: ${nextProject.name}`}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#E9E2D3]/16 text-[#B8B0A0] transition-colors hover:border-[#D07A3C] hover:text-[#E9E2D3]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Real HTML Content */}
      <div className="flex-1 space-y-8 overflow-y-auto px-6 py-7 sm:px-8">
        <header className="space-y-3 border-b border-[#E9E2D3]/12 pb-6">
          <p className="font-mono-tech text-xs text-[#D07A3C]">
            {project.indexNumber} · {project.roleTag}
          </p>
          <h2 id="project-detail-title" className="font-display text-4xl leading-tight text-[#E9E2D3] sm:text-5xl">
            {project.name}
          </h2>
          <p className="text-base leading-relaxed text-[#E9E2D3]/85">{project.summary}</p>

          {/* Real Links Only (or muted Not public yet chip for Kestrel) */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.notPublicYet && (
              <span className="inline-flex min-h-[38px] items-center border border-[#6F7A86]/45 bg-[#171512] px-3.5 font-mono-tech text-xs text-[#96A1AD]">
                Not public yet
              </span>
            )}
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs font-medium transition-colors ${
                  link.kind === 'demo'
                    ? 'bg-[#D07A3C] text-[#0B0A09] hover:bg-[#E49456]'
                    : 'border border-[#E9E2D3]/22 text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]'
                }`}
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </header>

        {/* Honest Status Block */}
        <HonestStatus
          statusLabel={project.statusLabel}
          honestStatus={project.honestStatus}
          notPublicYet={project.notPublicYet}
          lineageNote={project.lineageNote}
        />

        {/* Overview */}
        <section className="space-y-2.5">
          <h3 className="font-mono-tech text-xs text-[#96A1AD]">Overview</h3>
          <p className="text-sm leading-relaxed text-[#E9E2D3]/88">{project.overview}</p>
        </section>

        {/* Problem & Solution */}
        <section className="grid grid-cols-1 gap-6 border-t border-[#E9E2D3]/10 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <h3 className="font-mono-tech text-xs text-[#96A1AD]">Problem</h3>
            <p className="text-sm leading-relaxed text-[#B8B0A0]">{project.problem}</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-mono-tech text-xs text-[#D07A3C]">Solution</h3>
            <p className="text-sm leading-relaxed text-[#E9E2D3]/90">{project.solution}</p>
          </div>
        </section>

        {/* Key Features */}
        <section className="space-y-3 border-t border-[#E9E2D3]/10 pt-6">
          <h3 className="font-mono-tech text-xs text-[#96A1AD]">Features</h3>
          <ul className="space-y-2 text-sm leading-relaxed text-[#E9E2D3]/88">
            {project.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-[#D07A3C]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Architecture & Schematic */}
        <section className="space-y-4 border-t border-[#E9E2D3]/10 pt-6">
          <h3 className="font-mono-tech text-xs text-[#96A1AD]">Architecture</h3>
          <p className="text-sm leading-relaxed text-[#E9E2D3]/88">{project.architectureSummary}</p>
          {project.architectureSteps && (
            <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {project.architectureSteps.map((step) => (
                <li
                  key={step}
                  className="border border-[#E9E2D3]/10 bg-[#15120F] px-3.5 py-2 font-mono-tech text-xs text-[#E9E2D3]/90"
                >
                  {step}
                </li>
              ))}
            </ol>
          )}
          {diagram && <ArchitectureSchematic diagram={diagram} compact />}
        </section>

        {/* Stack */}
        <section className="space-y-2.5 border-t border-[#E9E2D3]/10 pt-6">
          <h3 className="font-mono-tech text-xs text-[#96A1AD]">Stack</h3>
          <StackChips items={project.stack} />
        </section>

        {/* Contribution */}
        <section className="space-y-2.5 border-t border-[#E9E2D3]/10 pt-6">
          <h3 className="font-mono-tech text-xs text-[#96A1AD]">My Contribution</h3>
          <p className="text-sm leading-relaxed text-[#E9E2D3]/88">{project.contribution}</p>
        </section>

        {/* Screenshot Gallery */}
        <section className="space-y-3 border-t border-[#E9E2D3]/10 pt-6 pb-4">
          <h3 className="font-mono-tech text-xs text-[#96A1AD]">Interface Gallery</h3>
          <Gallery screenshots={project.screenshots} projectName={project.name} />
        </section>
      </div>
    </aside>
  );
}
