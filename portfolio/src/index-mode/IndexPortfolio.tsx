import { FormEvent, useEffect, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Layers,
  Mail,
  Send,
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
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import {
  SKILLS,
  SKILLS_DISCLAIMER,
  SKILL_CONNECTIONS,
  SKILL_LEVEL_META,
} from '../data/skills';
import { ChamberId, ProjectSlug } from '../data/types';
import { composeMailtoUrl } from '../utils/routing';
import { ArchitectureSchematic } from '../components/ArchitectureSchematic';
import { Gallery } from '../components/Gallery';
import { HonestStatus } from '../components/HonestStatus';
import { InterfacePreviewPlate } from '../components/InterfacePreviewPlate';
import { ResumeAction } from '../components/ResumeAction';
import { StackChips } from '../components/StackChips';

interface IndexPortfolioProps {
  activeChamber: ChamberId;
  activeProjectSlug: ProjectSlug | null;
  reducedMotion: boolean;
  webglSupported: boolean;
  onEnter3D: () => void;
}

export function IndexPortfolio({
  activeChamber,
  activeProjectSlug,
  reducedMotion,
  webglSupported,
  onEnter3D,
}: IndexPortfolioProps) {
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = { kestrel: true };
    if (activeProjectSlug) initial[activeProjectSlug] = true;
    return initial;
  });
  const [skillFilterProject, setSkillFilterProject] = useState<ProjectSlug | null>(null);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [composedUrl, setComposedUrl] = useState<string | null>(null);

  // Smooth restrained scrolling via Lenis when reduced motion is off
  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Scroll to deep-linked section or project cleanly
  useEffect(() => {
    if (activeProjectSlug) {
      setExpandedProjects((prev) => ({ ...prev, [activeProjectSlug]: true }));
      const el = document.getElementById(`project-${activeProjectSlug}`);
      el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (activeChamber && activeChamber !== 'hub') {
      const el = document.getElementById(`section-${activeChamber}`);
      el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, [activeChamber, activeProjectSlug, reducedMotion]);

  const handleCopyEmail = async () => {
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
    const url = composeMailtoUrl({ email: LINKS.email, subject, name, message });
    setComposedUrl(url);
    window.location.href = url;
  };

  return (
    <main className="min-h-screen bg-[#0B0A09] pt-24 pb-24 text-[#E9E2D3]">
      <div className="mx-auto max-w-[1160px] space-y-24 px-5 sm:px-8">
        {/* ------------------------------------------------------------------ */}
        {/* 01 · ABOUT & HERO                                                  */}
        {/* ------------------------------------------------------------------ */}
        <section id="section-about" aria-labelledby="index-hero-title" className="scroll-mt-24 space-y-10">
          <div className="space-y-5 border-b border-[#E9E2D3]/14 pb-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono-tech text-xs text-[#D07A3C]">
                {PROFILE.name} · {PROFILE.introSubtitle}
              </p>
              {webglSupported && (
                <button
                  type="button"
                  onClick={onEnter3D}
                  className="inline-flex min-h-[38px] items-center gap-2 border border-[#D07A3C]/50 bg-[#17130F] px-3.5 text-xs font-medium text-[#E9E2D3] transition-colors hover:bg-[#D07A3C] hover:text-[#0B0A09]"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Explore 3D Universe</span>
                </button>
              )}
            </div>

            <h1
              id="index-hero-title"
              className="max-w-4xl font-display text-4xl leading-[1.06] text-[#E9E2D3] sm:text-6xl"
            >
              {PROFILE.heroLine}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#B8B0A0]">
              {PROFILE.role}, {PROFILE.institution}. {PROFILE.positioning}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#section-projects"
                className="inline-flex min-h-[44px] items-center bg-[#D07A3C] px-5 text-xs font-medium text-[#0B0A09] transition-colors hover:bg-[#E49456]"
              >
                View all five projects
              </a>
              <a
                href="#section-contact"
                className="inline-flex min-h-[44px] items-center border border-[#E9E2D3]/22 px-5 text-xs font-medium text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
              >
                Contact
              </a>
              <ResumeAction label="Résumé" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-4 text-sm leading-relaxed text-[#E9E2D3]/88 lg:col-span-7">
              <h2 className="font-display text-3xl text-[#E9E2D3]">About</h2>
              {PROFILE.aboutParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
              <p className="pt-1 text-sm text-[#D07A3C]">{PROFILE.seeking}</p>
            </div>

            <div className="space-y-6 border border-[#E9E2D3]/12 bg-[#14110E] p-6 lg:col-span-5">
              <div>
                <h3 className="font-mono-tech text-xs text-[#D07A3C]">Focus areas</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#E9E2D3]/88">
                  {PROFILE.focusAreas.map((area) => (
                    <li key={area}>· {area}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#E9E2D3]/10 pt-5">
                <h3 className="font-mono-tech text-xs text-[#96A1AD]">What I’m working with</h3>
                <ul className="mt-3 space-y-1.5 text-xs text-[#B8B0A0]">
                  {PROFILE.workingWith.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 02 · PROJECTS (ALL FIVE IN EXACT ORDER)                            */}
        {/* ------------------------------------------------------------------ */}
        <section id="section-projects" aria-labelledby="index-projects-title" className="scroll-mt-24 space-y-8 border-t border-[#E9E2D3]/14 pt-16">
          <div className="space-y-2">
            <p className="font-mono-tech text-xs text-[#D07A3C]">02 · Projects</p>
            <h2 id="index-projects-title" className="font-display text-4xl text-[#E9E2D3] sm:text-5xl">
              Selected Engineering Builds
            </h2>
            <p className="max-w-2xl text-sm text-[#B8B0A0]">
              Five builds ordered from current solo flagship to earlier prototypes and hackathon team work, each paired with an honest scope and limitations block.
            </p>
          </div>

          <div className="space-y-8">
            {PROJECTS.map((project) => {
              const isOpen = !!expandedProjects[project.slug];
              const diagram = ARCHITECTURE_DIAGRAMS.find((d) => d.id === project.diagramId);

              return (
                <article
                  key={project.slug}
                  id={`project-${project.slug}`}
                  className="scroll-mt-24 border border-[#E9E2D3]/14 bg-[#12100E]"
                >
                  <div className="space-y-4 p-6 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <p className="font-mono-tech text-xs text-[#D07A3C]">
                        {project.indexNumber} · {project.roleTag}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-[#96A1AD]">
                        <span>{project.statusLabel}</span>
                        {project.notPublicYet && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="border border-[#6F7A86]/45 bg-[#1B1916] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#96A1AD]">
                              Not public yet
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <h3 className="font-display text-3xl text-[#E9E2D3] sm:text-4xl">
                        {project.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {project.links.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex min-h-[38px] items-center gap-1.5 px-3.5 text-xs font-medium transition-colors ${
                              link.kind === 'demo'
                                ? 'bg-[#D07A3C] text-[#0B0A09] hover:bg-[#E49456]'
                                : 'border border-[#E9E2D3]/22 text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]'
                            }`}
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ))}
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setExpandedProjects((prev) => ({
                              ...prev,
                              [project.slug]: !prev[project.slug],
                            }))
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E9E2D3]/18 px-3.5 text-xs text-[#B8B0A0] hover:border-[#D07A3C] hover:text-[#E9E2D3]"
                        >
                          <span>{isOpen ? 'Collapse details' : 'Full architecture & gallery'}</span>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="max-w-3xl text-sm leading-relaxed text-[#E9E2D3]/88">
                      {project.summary}
                    </p>

                    <StackChips items={project.stack} />

                    <HonestStatus
                      statusLabel={project.statusLabel}
                      honestStatus={project.honestStatus}
                      notPublicYet={project.notPublicYet}
                      lineageNote={project.lineageNote}
                    />
                  </div>

                  {isOpen && (
                    <div className="space-y-8 border-t border-[#E9E2D3]/12 bg-[#0F0D0B] p-6 sm:p-8">
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="space-y-2">
                          <h4 className="font-mono-tech text-xs text-[#96A1AD]">Overview</h4>
                          <p className="text-sm leading-relaxed text-[#E9E2D3]/86">{project.overview}</p>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-mono-tech text-xs text-[#96A1AD]">Problem</h4>
                          <p className="text-sm leading-relaxed text-[#B8B0A0]">{project.problem}</p>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-mono-tech text-xs text-[#D07A3C]">Solution</h4>
                          <p className="text-sm leading-relaxed text-[#E9E2D3]/90">{project.solution}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-8 border-t border-[#E9E2D3]/10 pt-6 lg:grid-cols-2">
                        <div className="space-y-3">
                          <h4 className="font-mono-tech text-xs text-[#96A1AD]">Key Features</h4>
                          <ul className="space-y-2 text-sm text-[#E9E2D3]/88">
                            {project.features.map((f) => (
                              <li key={f} className="flex items-start gap-2.5">
                                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-[#D07A3C]" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-3">
                          <h4 className="font-mono-tech text-xs text-[#96A1AD]">My Contribution</h4>
                          <p className="text-sm leading-relaxed text-[#E9E2D3]/88">{project.contribution}</p>

                          {project.architectureSteps && (
                            <div className="pt-2">
                              <h5 className="mb-2 font-mono-tech text-xs text-[#D07A3C]">
                                Execution Pipeline
                              </h5>
                              <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {project.architectureSteps.map((step) => (
                                  <li
                                    key={step}
                                    className="border border-[#E9E2D3]/10 bg-[#15120F] px-3 py-1.5 font-mono-tech text-[11px] text-[#E9E2D3]/90"
                                  >
                                    {step}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>
                      </div>

                      {diagram && <ArchitectureSchematic diagram={diagram} />}

                      <div className="space-y-3 border-t border-[#E9E2D3]/10 pt-6">
                        <h4 className="font-mono-tech text-xs text-[#96A1AD]">Interface Gallery</h4>
                        <Gallery screenshots={project.screenshots} projectName={project.name} />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 03 · SKILLS                                                        */}
        {/* ------------------------------------------------------------------ */}
        <section id="section-skills" aria-labelledby="index-skills-title" className="scroll-mt-24 space-y-8 border-t border-[#E9E2D3]/14 pt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono-tech text-xs text-[#D07A3C]">03 · Skills</p>
              <h2 id="index-skills-title" className="font-display text-4xl text-[#E9E2D3] sm:text-5xl">
                Technical Capabilities
              </h2>
            </div>
            <p className="border border-[#E9E2D3]/16 bg-[#14110E] px-3.5 py-2 font-mono-tech text-xs text-[#96A1AD]">
              {SKILLS_DISCLAIMER}
            </p>
          </div>

          {/* Interactive Project Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 font-mono-tech text-xs text-[#96A1AD]">Highlight by project:</span>
            <button
              type="button"
              onClick={() => setSkillFilterProject(null)}
              className={`min-h-[36px] border px-3 text-xs transition-colors ${
                skillFilterProject === null
                  ? 'border-[#D07A3C] bg-[#211912] text-[#E9E2D3]'
                  : 'border-[#E9E2D3]/14 text-[#96A1AD] hover:text-[#E9E2D3]'
              }`}
            >
              All
            </button>
            {PROJECTS.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() =>
                  setSkillFilterProject(skillFilterProject === p.slug ? null : p.slug)
                }
                className={`min-h-[36px] border px-3 text-xs transition-colors ${
                  skillFilterProject === p.slug
                    ? 'border-[#D07A3C] bg-[#211912] text-[#E9E2D3]'
                    : 'border-[#E9E2D3]/14 text-[#96A1AD] hover:text-[#E9E2D3]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {(['working', 'project', 'familiar'] as const).map((lvl) => {
              const meta = SKILL_LEVEL_META[lvl];
              const list = SKILLS.filter((s) => s.level === lvl);
              return (
                <div key={lvl} className="space-y-4 border border-[#E9E2D3]/12 bg-[#12100E] p-6">
                  <div className="space-y-1 border-b border-[#E9E2D3]/10 pb-3">
                    <h3 className="font-display text-2xl text-[#E9E2D3]">{meta.label}</h3>
                    <p className="text-xs text-[#96A1AD]">{meta.description}</p>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {list.map((skill) => {
                      const matches =
                        skillFilterProject === null ||
                        skill.linkedProjects.includes(skillFilterProject);
                      return (
                        <li
                          key={skill.id}
                          className={`flex items-baseline justify-between gap-2 transition-opacity ${
                            matches ? 'opacity-100 text-[#E9E2D3]' : 'opacity-35 text-[#6F7A86]'
                          }`}
                        >
                          <span>{skill.name}</span>
                          <span className="font-mono-tech text-[10px] text-[#96A1AD]">
                            {skill.linkedProjects.length} {skill.linkedProjects.length === 1 ? 'build' : 'builds'}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Skill-to-Project Connections Matrix */}
          <div className="border border-[#E9E2D3]/12 bg-[#12100E] p-6">
            <h3 className="mb-4 font-mono-tech text-xs text-[#D07A3C]">
              Skill-to-Project Connections
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SKILL_CONNECTIONS.map((conn) => (
                <div key={conn.capability} className="border-b border-[#E9E2D3]/10 pb-2.5 text-xs">
                  <p className="font-medium text-[#E9E2D3]">{conn.capability}</p>
                  <p className="mt-0.5 text-[#96A1AD]">
                    {conn.projects
                      .map((slug) => PROJECTS.find((p) => p.slug === slug)?.name)
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 04 · THE LAB (DESIGN SYSTEMS + 6 ARCHITECTURE DIAGRAMS)            */}
        {/* ------------------------------------------------------------------ */}
        <section id="section-lab" aria-labelledby="index-lab-title" className="scroll-mt-24 space-y-12 border-t border-[#E9E2D3]/14 pt-16">
          <div className="space-y-2">
            <p className="font-mono-tech text-xs text-[#D07A3C]">04 · The Lab</p>
            <h2 id="index-lab-title" className="font-display text-4xl text-[#E9E2D3] sm:text-5xl">
              Design Systems &amp; Architecture Schematics
            </h2>
            <p className="max-w-2xl text-sm text-[#B8B0A0]">
              Three Google Stitch UI/UX systems (all eight screens explicitly labelled as design concepts with placeholder data) and six framed system architecture schematics.
            </p>
          </div>

          <div className="space-y-12">
            {DESIGN_SYSTEMS.map((sys) => (
              <article key={sys.id} className="space-y-6 border border-[#E9E2D3]/12 bg-[#12100E] p-6 sm:p-8">
                <div className="space-y-1.5">
                  <h3 className="font-display text-3xl text-[#E9E2D3]">{sys.name}</h3>
                  <p className="text-sm text-[#B8B0A0]">{sys.subtitle}</p>
                  <p className="font-mono-tech text-xs text-[#D07A3C]">{sys.implementationStatus}</p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
                    {sys.swatches.map((swatch) => (
                      <div key={swatch.hex} className="border border-[#E9E2D3]/12 bg-[#161310] p-3">
                        <div
                          className="mb-2.5 h-10 w-full border border-[#E9E2D3]/16"
                          style={{ backgroundColor: swatch.hex }}
                          aria-hidden="true"
                        />
                        <p className="text-xs font-medium text-[#E9E2D3]">{swatch.name}</p>
                        <p className="font-mono-tech text-[11px] text-[#96A1AD]">{swatch.hex}</p>
                      </div>
                    ))}
                  </div>
                  <div className="border border-[#E9E2D3]/10 bg-[#161310] p-4 lg:col-span-5">
                    <p className="font-mono-tech text-[11px] text-[#96A1AD]">
                      Fonts · {sys.fonts.display} + {sys.fonts.body}
                    </p>
                    <p className="mt-2 font-display text-2xl text-[#E9E2D3]">
                      {sys.fonts.specimenHeadline}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#B8B0A0]">
                      {sys.fonts.specimenBody}
                    </p>
                  </div>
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
                          layoutHint={
                            sys.id === 'little-things'
                              ? 'storefront'
                              : sys.id === 'ai-companion-room'
                                ? 'chat'
                                : 'dashboard'
                          }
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

          <div className="space-y-6">
            <h3 className="font-display text-3xl text-[#E9E2D3]">
              Six System Architecture Schematics
            </h3>
            <div className="grid grid-cols-1 gap-6">
              {ARCHITECTURE_DIAGRAMS.map((diagram) => (
                <ArchitectureSchematic key={diagram.id} diagram={diagram} />
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 05 · ARCHIVE (EXPERIENCE & CERTIFICATIONS)                         */}
        {/* ------------------------------------------------------------------ */}
        <section id="section-archive" aria-labelledby="index-archive-title" className="scroll-mt-24 space-y-8 border-t border-[#E9E2D3]/14 pt-16">
          <div className="space-y-3">
            <p className="font-mono-tech text-xs text-[#D07A3C]">05 · Archive</p>
            <h2 id="index-archive-title" className="font-display text-4xl text-[#E9E2D3] sm:text-5xl">
              Experience, Achievements &amp; Certifications
            </h2>
            <div className="border border-[#D07A3C]/35 bg-[#1B1510] px-4 py-3 font-mono-tech text-xs text-[#E49456]">
              {ARCHIVE_BANNER}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {EXPERIENCE_ITEMS.map((item) => (
              <article key={item.id} className="border border-[#E9E2D3]/12 bg-[#12100E] p-5">
                <p className="font-mono-tech text-[11px] text-[#D07A3C]">{item.category}</p>
                <h3 className="mt-1.5 text-base font-medium text-[#E9E2D3]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8B0A0]">{item.detail}</p>
              </article>
            ))}
          </div>

          {/* Certifications */}
          <div className="space-y-6 pt-4">
            <div>
              <h3 className="font-display text-3xl text-[#E9E2D3]">
                Certifications ({CERTIFICATIONS_PLATFORM})
              </h3>
              <p className="mt-1 text-xs text-[#96A1AD]">
                Title and issuer shown only; dates and credential IDs are not inferred.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {FEATURED_CERTIFICATIONS.map((cert) => {
                const pdf = getAsset(cert.pdfAssetKey);
                return (
                  <div
                    key={cert.id}
                    className="flex flex-col justify-between gap-4 border border-[#D07A3C]/35 bg-[#17130F] p-5"
                  >
                    <div>
                      <p className="font-mono-tech text-[11px] text-[#D07A3C]">Featured</p>
                      <h4 className="mt-1.5 text-base font-medium text-[#E9E2D3]">{cert.title}</h4>
                      <p className="mt-1 text-xs text-[#96A1AD]">
                        {cert.issuer} · {cert.platform}
                      </p>
                    </div>
                    {pdf?.available && pdf.src ? (
                      <a
                        href={pdf.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1.5 font-mono-tech text-xs text-[#D07A3C] hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Open certificate PDF
                      </a>
                    ) : (
                      <span className="font-mono-tech text-[11px] text-[#6F7A86]">
                        Coursera Certificate
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {GROUPED_REMAINING_CERTIFICATIONS.map((group) => (
                <div key={group.issuer} className="space-y-2.5 border border-[#E9E2D3]/12 bg-[#12100E] p-5">
                  <h4 className="font-mono-tech text-xs text-[#D07A3C]">{group.issuer}</h4>
                  <ul className="space-y-2 text-xs text-[#E9E2D3]/88">
                    {group.items.map((cert) => {
                      const pdf = getAsset(cert.pdfAssetKey);
                      return (
                        <li key={cert.id} className="flex items-start justify-between gap-2 border-t border-[#E9E2D3]/8 pt-2 first:border-t-0 first:pt-0">
                          <span>{cert.title}</span>
                          {pdf?.available && pdf.src && (
                            <a
                              href={pdf.src}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 font-mono-tech text-[10px] text-[#D07A3C] hover:underline"
                            >
                              PDF
                            </a>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 06 · CONTACT                                                       */}
        {/* ------------------------------------------------------------------ */}
        <section id="section-contact" aria-labelledby="index-contact-title" className="scroll-mt-24 space-y-8 border-t border-[#E9E2D3]/14 pt-16">
          <div className="space-y-2">
            <p className="font-mono-tech text-xs text-[#D07A3C]">06 · Contact</p>
            <h2 id="index-contact-title" className="font-display text-4xl text-[#E9E2D3] sm:text-5xl">
              Get in Touch
            </h2>
            <p className="max-w-2xl text-sm text-[#B8B0A0]">{PROFILE.seeking}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-5 border border-[#E9E2D3]/12 bg-[#12100E] p-6 lg:col-span-5">
              <div>
                <p className="font-mono-tech text-xs text-[#96A1AD]">Direct email</p>
                <a
                  href={LINKS.mailto}
                  className="mt-1 block font-mono-tech text-base text-[#E9E2D3] hover:text-[#D07A3C]"
                >
                  {LINKS.email}
                </a>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#E9E2D3]/22 px-4 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#5E9C76]" aria-hidden="true" />
                      <span>Copied email</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
                <a
                  href={LINKS.mailto}
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#D07A3C] px-4 text-xs font-medium text-[#0B0A09] hover:bg-[#E49456]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send email</span>
                </a>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#E9E2D3]/10 pt-5">
                <a
                  href={LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#E9E2D3]/18 px-4 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#E9E2D3]/18 px-4 text-xs text-[#E9E2D3] hover:border-[#D07A3C] hover:text-[#D07A3C]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <ResumeAction label="Résumé" />
              </div>
            </div>

            <form
              onSubmit={handleCompose}
              className="space-y-4 border border-[#E9E2D3]/12 bg-[#12100E] p-6 lg:col-span-7"
            >
              <div>
                <h3 className="font-mono-tech text-xs text-[#D07A3C]">Mailto Draft Composer</h3>
                <p className="mt-1 text-xs text-[#96A1AD]">
                  No backend exists on this site. Submitting opens your email client with the draft prefilled.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="idx-name" className="mb-1 block text-xs text-[#B8B0A0]">
                    Name
                  </label>
                  <input
                    id="idx-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Optional"
                    className="min-h-[42px] w-full border border-[#E9E2D3]/18 bg-[#0B0A09] px-3 text-sm text-[#E9E2D3] placeholder:text-[#6F7A86] focus:border-[#D07A3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="idx-subject" className="mb-1 block text-xs text-[#B8B0A0]">
                    Subject
                  </label>
                  <input
                    id="idx-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Internship, collaboration, or project inquiry"
                    className="min-h-[42px] w-full border border-[#E9E2D3]/18 bg-[#0B0A09] px-3 text-sm text-[#E9E2D3] placeholder:text-[#6F7A86] focus:border-[#D07A3C] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="idx-message" className="mb-1 block text-xs text-[#B8B0A0]">
                  Message
                </label>
                <textarea
                  id="idx-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your note..."
                  className="w-full border border-[#E9E2D3]/18 bg-[#0B0A09] px-3 py-2 text-sm text-[#E9E2D3] placeholder:text-[#6F7A86] focus:border-[#D07A3C] focus:outline-none"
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
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E9E2D3]/12 pt-8 text-xs text-[#6F7A86]">
          <span>{PROFILE.name} · {PROFILE.institution}</span>
          <a href="#section-about" className="hover:text-[#E9E2D3]">
            Back to top
          </a>
        </footer>
      </div>
    </main>
  );
}
