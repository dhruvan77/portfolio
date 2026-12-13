import { FormEvent, ReactNode, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { getAsset } from '../data/assetManifest';
import {
  CERTIFICATIONS_PLATFORM,
  FEATURED_CERTIFICATIONS,
  GROUPED_REMAINING_CERTIFICATIONS,
} from '../data/certifications';
import { ARCHITECTURE_DIAGRAMS, DESIGN_SYSTEMS } from '../data/designLab';
import { ARCHIVE_BANNER, EXPERIENCE_ITEMS } from '../data/experience';
import { LINKS } from '../data/links';
import { CHAMBERS, PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { SKILLS, SKILLS_DISCLAIMER, SKILL_LEVEL_META } from '../data/skills';
import { ChamberId, GateChamberId, ProjectSlug } from '../data/types';
import { composeMailtoUrl } from '../utils/routing';
import { getHighlightedSets } from '../utils/skillsGraph';
import { ArchitectureSchematic } from './ArchitectureSchematic';
import { InterfacePreviewPlate } from './InterfacePreviewPlate';
import { ResumeAction } from './ResumeAction';

/* -------------------------------------------------------------------------- */
/* SHARED ON-DEMAND SLIDE-OVER SHEET (ZERO PERMANENT SIDE BOXES OVER 3D)      */
/* -------------------------------------------------------------------------- */

function SlideOverSheet({
  eyebrow,
  title,
  onClose,
  children,
  maxWidth = 'max-w-xl',
}: {
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  return (
    <aside
      role="dialog"
      aria-label={title}
      data-scroll-surface="true"
      className={`fixed top-16 right-0 bottom-0 z-30 flex w-full ${maxWidth} flex-col border-l border-[#E9E2D3]/14 bg-[#080706]/96`}
    >
      <div className="flex items-center justify-between border-b border-[#E9E2D3]/10 px-6 py-4">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#D07A3C]">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 font-display text-2xl text-[#E9E2D3]">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel and return to full 3D view"
          className="inline-flex h-9 w-9 items-center justify-center border border-[#E9E2D3]/18 text-[#96A1AD] transition-colors hover:border-[#D07A3C] hover:text-[#E9E2D3]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 00 — HUB (PURE FULL-BLEED 3D + FLOATING BORDERLESS CUE)            */
/* -------------------------------------------------------------------------- */

export function HubOverlay({
  focusedGateIndex,
  onFocusGate,
  onSelectGate,
  onScrollNext,
}: {
  focusedGateIndex: number;
  onFocusGate: (index: number) => void;
  onSelectGate: (id: GateChamberId) => void;
  onScrollNext: () => void;
}) {
  const focused = CHAMBERS[focusedGateIndex] ?? CHAMBERS[1];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 bg-gradient-to-t from-[#050404]/92 via-[#050404]/40 to-transparent px-6 pt-16 pb-6">
      <button
        type="button"
        onClick={() => onSelectGate(focused.id)}
        className="pointer-events-auto group inline-flex items-baseline gap-3 px-4 py-1 text-center"
      >
        <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D07A3C]">
          {focused.index}
        </span>
        <span className="font-display text-2xl tracking-wide text-[#E9E2D3] transition-colors group-hover:text-[#F6D5B4] sm:text-3xl">
          {focused.label}
        </span>
        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E9E2D3]/70 transition-colors group-hover:text-[#D07A3C]">
          <span>Enter</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </button>

      <div className="pointer-events-auto flex items-center gap-2.5" role="group" aria-label="Six chamber portals">
        {CHAMBERS.map((gate, idx) => {
          const isFocused = idx === focusedGateIndex;
          return (
            <button
              key={gate.id}
              type="button"
              onMouseEnter={() => onFocusGate(idx)}
              onFocus={() => onFocusGate(idx)}
              onClick={() => onSelectGate(gate.id)}
              aria-label={`Portal ${gate.index}: ${gate.label}`}
              className="group flex h-5 items-center px-0.5"
            >
              <span
                className={`block h-[2px] transition-all duration-300 ${
                  isFocused
                    ? 'w-10 bg-[#D07A3C]'
                    : 'w-5 bg-[#E9E2D3]/28 group-hover:w-7 group-hover:bg-[#E9E2D3]/70'
                }`}
              />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onScrollNext}
        className="pointer-events-auto inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#E9E2D3]/58 transition-colors hover:text-[#D07A3C]"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="h-3 w-3" aria-hidden="true" />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 01 — ABOUT (BORDERLESS FLOATING EDITORIAL + ON-DEMAND BIO SHEET)   */
/* -------------------------------------------------------------------------- */

export function AboutOverlay({
  drawerOpen,
  onSetDrawerOpen,
  onNavigate,
}: {
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
  onNavigate: (chamber: ChamberId) => void;
}) {
  return (
    <>
      {!drawerOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050404]/92 via-[#050404]/45 to-transparent px-6 pt-20 pb-7 sm:px-10">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#D07A3C]">
                01 · About · {PROFILE.institution}
              </p>
              <h2 className="font-display text-3xl leading-[1.12] text-[#E9E2D3] sm:text-4xl">
                {PROFILE.heroLine}
              </h2>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSetDrawerOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-2 border border-[#E9E2D3]/24 bg-[#0B0A09]/70 px-4 text-xs font-medium tracking-wide text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                <span>Read profile</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <ResumeAction label="Résumé" />
            </div>
          </div>
        </div>
      )}

      {drawerOpen && (
        <SlideOverSheet
          eyebrow="01 · About"
          title={PROFILE.name}
          onClose={() => onSetDrawerOpen(false)}
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="font-display text-3xl leading-tight text-[#E9E2D3]">
                {PROFILE.heroLine}
              </h3>
              <p className="text-sm text-[#D07A3C]">{PROFILE.role}</p>
              <p className="text-xs text-[#96A1AD]">{PROFILE.institution}</p>
            </div>

            <div className="space-y-3.5 border-t border-[#E9E2D3]/10 pt-5 text-sm leading-relaxed text-[#E9E2D3]/88">
              {PROFILE.aboutParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-[#E9E2D3]/10 pt-5">
              <h4 className="font-mono-tech text-xs text-[#96A1AD]">Focus areas</h4>
              <div className="flex flex-wrap gap-x-2.5 gap-y-1.5 text-xs text-[#E9E2D3]/90">
                {PROFILE.focusAreas.map((area, idx) => (
                  <span key={area} className="inline-flex items-center gap-2.5">
                    <span>{area}</span>
                    {idx < PROFILE.focusAreas.length - 1 && (
                      <span aria-hidden="true" className="text-[#6F7A86]">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#E9E2D3]/10 pt-5">
              <h4 className="font-mono-tech text-xs text-[#96A1AD]">What I’m working with</h4>
              <ul className="grid grid-cols-1 gap-1.5 text-xs text-[#B8B0A0] sm:grid-cols-2">
                {PROFILE.workingWith.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-[#E9E2D3]/10 pt-5">
              <p className="text-xs leading-relaxed text-[#B8B0A0]">{PROFILE.seeking}</p>
              <div className="flex flex-wrap items-center gap-3">
                <ResumeAction variant="primary" label="Résumé" />
                <button
                  type="button"
                  onClick={() => {
                    onSetDrawerOpen(false);
                    onNavigate('projects');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#E9E2D3]/22 px-4 text-xs font-medium text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
                >
                  <span>Inspect projects</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </SlideOverSheet>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 02 — PROJECTS MINIMAL SINGLE-LINE EXHIBITION STRIP                 */
/* -------------------------------------------------------------------------- */

export function ProjectsOverlay({
  selectedProject,
  hoveredProject,
  onSelectProject,
  onBack,
}: {
  selectedProject: ProjectSlug | null;
  hoveredProject: ProjectSlug | null;
  onSelectProject: (slug: ProjectSlug) => void;
  onBack: () => void;
}) {
  if (selectedProject) return null;

  const active =
    PROJECTS.find((p) => p.slug === hoveredProject) ?? PROJECTS[0];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 bg-gradient-to-t from-[#050404]/92 via-[#050404]/45 to-transparent px-4 pt-14 pb-6">
      <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#E9E2D3]/75">
        <span className="text-[#D07A3C]">{active.indexNumber}</span>
        <span className="mx-2 text-[#6F7A86]" aria-hidden="true">·</span>
        <span className="font-display text-lg tracking-wide text-[#E9E2D3]">{active.name}</span>
        <span className="mx-2 hidden text-[#6F7A86] sm:inline" aria-hidden="true">—</span>
        <span className="hidden text-[#B8B0A0] sm:inline">{active.exhibitSubtitle}</span>
      </p>

      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 border border-[#E9E2D3]/14 bg-[#080706]/80 px-2 py-1.5">
        {PROJECTS.map((project) => {
          const isHighlighted = hoveredProject === project.slug;
          return (
            <button
              key={project.slug}
              type="button"
              onClick={() => onSelectProject(project.slug)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 px-3 text-xs transition-colors ${
                isHighlighted
                  ? 'bg-[#D07A3C] font-medium text-[#0B0A09]'
                  : 'text-[#E9E2D3]/78 hover:bg-[#1A1511] hover:text-[#E9E2D3]'
              }`}
            >
              <span className={`font-mono-tech text-[10px] ${isHighlighted ? 'text-[#0B0A09]/80' : 'text-[#D07A3C]'}`}>
                {project.indexNumber}
              </span>
              <span className="whitespace-nowrap">{project.name}</span>
            </button>
          );
        })}

        <span className="mx-1 hidden h-4 w-[1px] bg-[#E9E2D3]/15 sm:block" aria-hidden="true" />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[34px] items-center gap-1 px-2.5 font-mono-tech text-[11px] text-[#96A1AD] hover:text-[#E9E2D3]"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          <span>Hub</span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 03 — SKILLS CONSTELLATION (BORDERLESS FLOATING FILTER + SHEET)     */
/* -------------------------------------------------------------------------- */

export function SkillsOverlay({
  drawerOpen,
  onSetDrawerOpen,
  selectedSkillId,
  selectedProjectSlug,
  onSelectSkill,
  onSelectProject,
}: {
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
  selectedSkillId: string | null;
  selectedProjectSlug: ProjectSlug | null;
  onSelectSkill: (id: string | null) => void;
  onSelectProject: (slug: ProjectSlug | null) => void;
}) {
  const { activeSkillIds, activeProjectSlugs } = getHighlightedSets({
    selectedSkillId,
    selectedProjectSlug,
  });

  const selectedSkill = SKILLS.find((s) => s.id === selectedSkillId);
  const selectedProject = PROJECTS.find((p) => p.slug === selectedProjectSlug);

  return (
    <>
      {!drawerOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050404]/92 via-[#050404]/45 to-transparent px-6 pt-20 pb-7 sm:px-10">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6">
            <div className="space-y-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#D07A3C]">
                03 · Skills Constellation · {SKILLS_DISCLAIMER}
              </p>
              <h2 className="font-display text-3xl text-[#E9E2D3] sm:text-4xl">
                {selectedSkill
                  ? `${selectedSkill.name} · ${SKILL_LEVEL_META[selectedSkill.level].label}`
                  : selectedProject
                    ? `${selectedProject.name} · ${activeSkillIds.size} linked skills`
                    : 'Click any star or project to illuminate links'}
              </h2>
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 pt-1">
                {PROJECTS.map((proj) => {
                  const active =
                    selectedProjectSlug === proj.slug ||
                    (selectedSkillId !== null && activeProjectSlugs.has(proj.slug));
                  return (
                    <button
                      key={proj.slug}
                      type="button"
                      onClick={() => {
                        onSelectSkill(null);
                        onSelectProject(selectedProjectSlug === proj.slug ? null : proj.slug);
                      }}
                      className={`min-h-[30px] border px-2.5 text-[11px] transition-colors ${
                        active
                          ? 'border-[#D07A3C] bg-[#D07A3C] font-medium text-[#0B0A09]'
                          : 'border-[#E9E2D3]/16 bg-[#0B0A09]/60 text-[#E9E2D3]/75 hover:border-[#D07A3C]/70 hover:text-[#E9E2D3]'
                      }`}
                    >
                      {proj.name}
                    </button>
                  );
                })}
                {(selectedProjectSlug || selectedSkillId) && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(null);
                      onSelectSkill(null);
                    }}
                    className="px-2 font-mono-tech text-[11px] text-[#D07A3C] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSetDrawerOpen(true)}
              className="pointer-events-auto inline-flex min-h-[38px] items-center gap-2 border border-[#E9E2D3]/24 bg-[#0B0A09]/70 px-4 text-xs font-medium tracking-wide text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
            >
              <span>Full skill index</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {drawerOpen && (
        <SlideOverSheet
          eyebrow={`03 · Skills · ${SKILLS_DISCLAIMER}`}
          title="Technology Matrix"
          onClose={() => onSetDrawerOpen(false)}
        >
          <div className="space-y-6">
            {(['working', 'project', 'familiar'] as const).map((lvl) => (
              <div key={lvl} className="space-y-2.5 border-b border-[#E9E2D3]/10 pb-5 last:border-b-0">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block rounded-full"
                    style={{
                      width: lvl === 'working' ? 10 : lvl === 'project' ? 8 : 6,
                      height: lvl === 'working' ? 10 : lvl === 'project' ? 8 : 6,
                      backgroundColor: SKILL_LEVEL_META[lvl].accent,
                    }}
                  />
                  <h3 className="font-mono-tech text-xs text-[#D07A3C]">
                    {SKILL_LEVEL_META[lvl].label}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SKILLS.filter((s) => s.level === lvl).map((skill) => {
                    const isSelected = selectedSkillId === skill.id;
                    const isConnected =
                      selectedProjectSlug !== null && activeSkillIds.has(skill.id);
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => {
                          onSelectProject(null);
                          onSelectSkill(isSelected ? null : skill.id);
                        }}
                        className={`min-h-[32px] border px-2.5 text-xs transition-colors ${
                          isSelected || isConnected
                            ? 'border-[#D07A3C] bg-[#211912] text-[#E9E2D3]'
                            : 'border-[#E9E2D3]/12 bg-[#12100E] text-[#B8B0A0] hover:border-[#E9E2D3]/30 hover:text-[#E9E2D3]'
                        }`}
                      >
                        {skill.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </SlideOverSheet>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 04 — THE LAB (BORDERLESS FLOATING + ON-DEMAND GALLERY SHEET)       */
/* -------------------------------------------------------------------------- */

export function LabOverlay({
  drawerOpen,
  onSetDrawerOpen,
  activeTab,
  onChangeTab,
}: {
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
  activeTab: 'systems' | 'diagrams';
  onChangeTab: (tab: 'systems' | 'diagrams') => void;
}) {
  return (
    <>
      {!drawerOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050404]/92 via-[#050404]/45 to-transparent px-6 pt-20 pb-7 sm:px-10">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#D07A3C]">
                04 · The Lab · Design Systems &amp; Architecture
              </p>
              <h2 className="font-display text-3xl text-[#E9E2D3] sm:text-4xl">
                Three Stitch visual systems &amp; six system schematics
              </h2>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onChangeTab('systems');
                  onSetDrawerOpen(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-2 border border-[#E9E2D3]/24 bg-[#0B0A09]/70 px-4 text-xs font-medium text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                <span>Design systems (3)</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeTab('diagrams');
                  onSetDrawerOpen(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-2 border border-[#E9E2D3]/18 bg-[#0B0A09]/70 px-4 text-xs font-medium text-[#E9E2D3]/85 transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                <span>Schematics (6)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {drawerOpen && (
        <SlideOverSheet
          eyebrow="04 · The Lab"
          title={activeTab === 'systems' ? 'Design Systems (3)' : 'Architecture Schematics (6)'}
          onClose={() => onSetDrawerOpen(false)}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            <div className="inline-flex items-center border border-[#E9E2D3]/16 bg-[#14110E] p-0.5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'systems'}
                onClick={() => onChangeTab('systems')}
                className={`min-h-[34px] px-3.5 text-xs font-medium transition-colors ${
                  activeTab === 'systems'
                    ? 'bg-[#D07A3C] text-[#0B0A09]'
                    : 'text-[#96A1AD] hover:text-[#E9E2D3]'
                }`}
              >
                Design Systems (3)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'diagrams'}
                onClick={() => onChangeTab('diagrams')}
                className={`min-h-[34px] px-3.5 text-xs font-medium transition-colors ${
                  activeTab === 'diagrams'
                    ? 'bg-[#D07A3C] text-[#0B0A09]'
                    : 'text-[#96A1AD] hover:text-[#E9E2D3]'
                }`}
              >
                Architecture Diagrams (6)
              </button>
            </div>

            {activeTab === 'systems' ? (
              <div className="space-y-8">
                {DESIGN_SYSTEMS.map((sys) => (
                  <article key={sys.id} className="space-y-5 border-b border-[#E9E2D3]/12 pb-8 last:border-b-0">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-3xl text-[#E9E2D3]">{sys.name}</h3>
                      <p className="text-sm text-[#B8B0A0]">{sys.subtitle}</p>
                      <p className="font-mono-tech text-xs text-[#D07A3C]">{sys.implementationStatus}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {sys.swatches.map((swatch) => (
                        <div key={swatch.hex} className="border border-[#E9E2D3]/12 bg-[#14110E] p-3">
                          <div
                            className="mb-2 h-9 w-full border border-[#E9E2D3]/14"
                            style={{ backgroundColor: swatch.hex }}
                            aria-hidden="true"
                          />
                          <p className="text-xs font-medium text-[#E9E2D3]">{swatch.name}</p>
                          <p className="font-mono-tech text-[11px] text-[#96A1AD]">{swatch.hex}</p>
                        </div>
                      ))}
                    </div>

                    <div className="border border-[#E9E2D3]/10 bg-[#14110E] p-4">
                      <p className="font-mono-tech text-[11px] text-[#96A1AD]">
                        Typography specimen · {sys.fonts.display} + {sys.fonts.body}
                      </p>
                      <p className="mt-2 font-display text-2xl text-[#E9E2D3]">
                        {sys.fonts.specimenHeadline}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8B0A0]">
                        {sys.fonts.specimenBody}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {sys.screens.map((screen) => {
                        const pal: [string, string, string] =
                          sys.id === 'finwise'
                            ? ['#0F1514', '#006948', '#F8F9FF']
                            : sys.id === 'little-things'
                              ? ['#1B1814', '#BD814E', '#FFF8F0']
                              : ['#14141C', '#4F46E5', '#F9F9F7'];
                        return (
                          <figure key={screen.id} className="space-y-1.5">
                            <InterfacePreviewPlate
                              manifestKey={screen.manifestKey}
                              title={screen.title}
                              caption={screen.label}
                              badgeText={screen.label}
                              palette={pal}
                              layoutHint={sys.id === 'little-things' ? 'storefront' : sys.id === 'ai-companion-room' ? 'chat' : 'dashboard'}
                              hideOverlayLabel
                            />
                            <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="text-[#E9E2D3]">{screen.title}</span>
                              <span className="font-mono-tech text-[10px] text-[#96A1AD]">
                                {screen.label}
                              </span>
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {ARCHITECTURE_DIAGRAMS.map((diagram) => (
                  <ArchitectureSchematic key={diagram.id} diagram={diagram} />
                ))}
              </div>
            )}
          </div>
        </SlideOverSheet>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 05 — ARCHIVE (BORDERLESS FLOATING + ON-DEMAND ARCHIVE SHEET)       */
/* -------------------------------------------------------------------------- */

export function ArchiveOverlay({
  drawerOpen,
  onSetDrawerOpen,
}: {
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
}) {
  return (
    <>
      {!drawerOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050404]/92 via-[#050404]/45 to-transparent px-6 pt-20 pb-7 sm:px-10">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#D07A3C]">
                05 · Archive · {ARCHIVE_BANNER}
              </p>
              <h2 className="font-display text-3xl text-[#E9E2D3] sm:text-4xl">
                Independent builds, hackathons &amp; Coursera credentials
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onSetDrawerOpen(true)}
              className="pointer-events-auto inline-flex min-h-[38px] items-center gap-2 border border-[#E9E2D3]/24 bg-[#0B0A09]/70 px-4 text-xs font-medium tracking-wide text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
            >
              <span>Open archive</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {drawerOpen && (
        <SlideOverSheet
          eyebrow="05 · Archive"
          title="Experience & Certifications"
          onClose={() => onSetDrawerOpen(false)}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-8">
            <div className="border border-[#D07A3C]/35 bg-[#1B1510] px-4 py-2.5 font-mono-tech text-xs text-[#E49456]">
              {ARCHIVE_BANNER}
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-2xl text-[#E9E2D3]">
                Independent Builds &amp; Milestones
              </h3>
              <div className="space-y-3">
                {EXPERIENCE_ITEMS.map((item) => (
                  <article key={item.id} className="border border-[#E9E2D3]/10 bg-[#14110E] p-4">
                    <p className="font-mono-tech text-[11px] text-[#D07A3C]">{item.category}</p>
                    <h4 className="mt-1 text-sm font-medium text-[#E9E2D3]">{item.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#B8B0A0]">{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="space-y-5 border-t border-[#E9E2D3]/12 pt-6">
              <div>
                <h3 className="font-display text-2xl text-[#E9E2D3]">Certifications</h3>
                <p className="mt-1 font-mono-tech text-xs text-[#96A1AD]">
                  Platform: {CERTIFICATIONS_PLATFORM} · Title and issuer listed without inferred dates
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-mono-tech text-xs text-[#D07A3C]">Featured</h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {FEATURED_CERTIFICATIONS.map((cert) => {
                    const pdf = getAsset(cert.pdfAssetKey);
                    return (
                      <div
                        key={cert.id}
                        className="flex flex-wrap items-center justify-between gap-3 border border-[#D07A3C]/35 bg-[#17130F] px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#E9E2D3]">{cert.title}</p>
                          <p className="mt-0.5 text-xs text-[#96A1AD]">
                            {cert.issuer} · {cert.platform}
                          </p>
                        </div>
                        {pdf?.available && pdf.src ? (
                          <a
                            href={pdf.src}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#E9E2D3]/20 px-3 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            PDF
                          </a>
                        ) : (
                          <span className="font-mono-tech text-[11px] text-[#6F7A86]">
                            Certificate PDF
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                {GROUPED_REMAINING_CERTIFICATIONS.map((group) => (
                  <div key={group.issuer} className="space-y-2">
                    <h4 className="font-mono-tech text-xs text-[#96A1AD]">{group.issuer}</h4>
                    <ul className="divide-y divide-[#E9E2D3]/10 border border-[#E9E2D3]/10 bg-[#12100E]">
                      {group.items.map((cert) => {
                        const pdf = getAsset(cert.pdfAssetKey);
                        return (
                          <li key={cert.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                            <span className="text-[#E9E2D3]/90">{cert.title}</span>
                            {pdf?.available && pdf.src ? (
                              <a
                                href={pdf.src}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0 font-mono-tech text-[11px] text-[#D07A3C] hover:underline"
                              >
                                PDF
                              </a>
                            ) : (
                              <span className="shrink-0 font-mono-tech text-[11px] text-[#6F7A86]">
                                {cert.issuer}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SlideOverSheet>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 06 — CONTACT BEACON (BORDERLESS FLOATING + ON-DEMAND COMPOSER)     */
/* -------------------------------------------------------------------------- */

export function ContactOverlay({
  drawerOpen,
  onSetDrawerOpen,
}: {
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [composedUrl, setComposedUrl] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleCompose = (e: FormEvent) => {
    e.preventDefault();
    const url = composeMailtoUrl({
      email: LINKS.email,
      subject,
      name,
      message,
    });
    setComposedUrl(url);
    window.location.href = url;
  };

  return (
    <>
      {!drawerOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050404]/92 via-[#050404]/45 to-transparent px-6 pt-20 pb-7 sm:px-10">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#D07A3C]">
                06 · Direct Communication
              </p>
              <a
                href={LINKS.mailto}
                className="pointer-events-auto block font-display text-3xl text-[#E9E2D3] transition-colors hover:text-[#D07A3C] sm:text-4xl"
              >
                {LINKS.email}
              </a>
              <p className="text-xs text-[#B8B0A0]">{PROFILE.seeking}</p>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E9E2D3]/22 bg-[#0B0A09]/70 px-3.5 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#5E9C76]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
              <a
                href={LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E9E2D3]/18 bg-[#0B0A09]/70 px-3.5 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E9E2D3]/18 bg-[#0B0A09]/70 px-3.5 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <ResumeAction label="Résumé" />
              <button
                type="button"
                onClick={() => onSetDrawerOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#D07A3C] px-4 text-xs font-medium text-[#0B0A09] hover:bg-[#E49456]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Compose</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {drawerOpen && (
        <SlideOverSheet
          eyebrow="06 · Contact Beacon"
          title="Compose Email Draft"
          onClose={() => onSetDrawerOpen(false)}
        >
          <form onSubmit={handleCompose} className="space-y-5">
            <p className="text-xs leading-relaxed text-[#96A1AD]">
              Static site with no backend server. Submitting opens your default email client via a prefilled mailto link addressed to{' '}
              <span className="font-mono-tech text-[#E9E2D3]">{LINKS.email}</span>.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs text-[#B8B0A0]">
                  Your name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Optional"
                  className="min-h-[40px] w-full border border-[#E9E2D3]/18 bg-[#12100E] px-3 text-sm text-[#E9E2D3] placeholder:text-[#6F7A86] focus:border-[#D07A3C] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-subject" className="mb-1 block text-xs text-[#B8B0A0]">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship or collaboration"
                  className="min-h-[40px] w-full border border-[#E9E2D3]/18 bg-[#12100E] px-3 text-sm text-[#E9E2D3] placeholder:text-[#6F7A86] focus:border-[#D07A3C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-1 block text-xs text-[#B8B0A0]">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your note to open in your email client..."
                className="w-full border border-[#E9E2D3]/18 bg-[#12100E] px-3 py-2 text-sm text-[#E9E2D3] placeholder:text-[#6F7A86] focus:border-[#D07A3C] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#D07A3C] px-5 text-xs font-medium text-[#0B0A09] hover:bg-[#E49456]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open in mail client</span>
              </button>
              {composedUrl && (
                <a
                  href={composedUrl}
                  className="font-mono-tech text-xs text-[#D07A3C] underline underline-offset-4"
                >
                  Direct mailto link ready
                </a>
              )}
            </div>
          </form>
        </SlideOverSheet>
      )}
    </>
  );
}
