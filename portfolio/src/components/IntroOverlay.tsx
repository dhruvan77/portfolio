import { ArrowRight, List } from 'lucide-react';
import { PROFILE } from '../data/profile';

interface IntroOverlayProps {
  onEnter: () => void;
  onSkip: () => void;
  onOpenIndex: () => void;
}

export function IntroOverlay({ onEnter, onSkip, onOpenIndex }: IntroOverlayProps) {
  return (
    <section
      aria-label="Introduction"
      className="fixed inset-0 z-40 flex flex-col items-center justify-between px-6 py-10 text-center"
    >
      {/* Top quiet skip control */}
      <div className="flex w-full max-w-[1440px] items-center justify-end">
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[40px] px-3 font-mono-tech text-xs text-[#96A1AD] transition-colors hover:text-[#E9E2D3]"
        >
          Skip intro
        </button>
      </div>

      {/* Centered Typographic Monument */}
      <div className="max-w-2xl space-y-5">
        <p className="font-mono-tech text-xs tracking-[0.22em] text-[#D07A3C]">
          THE INFINITE UNIVERSE
        </p>
        <h1 className="font-display text-5xl leading-[1.02] tracking-tight text-[#E9E2D3] sm:text-7xl">
          {PROFILE.wordmark}
        </h1>
        <p className="text-base text-[#B8B0A0] sm:text-lg">
          {PROFILE.introSubtitle}
        </p>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#E9E2D3]/80">
          {PROFILE.heroLine}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#D07A3C] px-7 py-3 text-sm font-medium text-[#0B0A09] transition-colors hover:bg-[#E49456]"
          >
            <span>Enter experience</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenIndex}
            className="inline-flex min-h-[46px] items-center gap-2 border border-[#E9E2D3]/24 bg-[#0B0A09]/85 px-5 py-3 text-sm font-medium text-[#E9E2D3] transition-colors hover:border-[#D07A3C] hover:text-[#D07A3C]"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            <span>Conventional view</span>
          </button>
        </div>
      </div>

      {/* Grounded quiet footer note */}
      <p className="font-mono-tech text-[11px] text-[#6F7A86]">
        {PROFILE.role} · {PROFILE.institution}
      </p>
    </section>
  );
}
