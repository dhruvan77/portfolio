import { Volume2, VolumeX, Layers, List, FastForward } from 'lucide-react';
import { CHAMBERS, PROFILE } from '../data/profile';
import { ChamberId, GateChamberId, ViewMode } from '../data/types';

interface HUDProps {
  chamber: ChamberId;
  mode: ViewMode;
  webglSupported: boolean;
  audioEnabled: boolean;
  isTransitioning: boolean;
  hintText: string;
  onSelectChamber: (chamber: ChamberId) => void;
  onToggleMode: () => void;
  onToggleAudio: () => void;
  onSkipTransition: () => void;
}

export function HUD({
  chamber,
  mode,
  webglSupported,
  audioEnabled,
  isTransitioning,
  onSelectChamber,
  onToggleMode,
  onToggleAudio,
  onSkipTransition,
}: HUDProps) {
  const isIndex = mode === 'index';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-colors ${
          isIndex
            ? 'border-b border-[#E9E2D3]/12 bg-[#0B0A09]/95'
            : 'bg-gradient-to-b from-[#060505]/80 via-[#060505]/30 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          {/* Zone 1: Minimal Monogram */}
          <button
            type="button"
            onClick={() => onSelectChamber('hub')}
            className="shrink-0 whitespace-nowrap font-display text-lg tracking-[0.14em] text-[#E9E2D3] transition-colors hover:text-[#D07A3C]"
            aria-label="Dhruvan S S — Return to main hub"
          >
            {PROFILE.wordmark}
          </button>

          {/* Zone 2: Clean Floating Section Links */}
          <nav
            aria-label="Chambers"
            className="hidden items-center gap-6 md:flex lg:gap-8"
          >
            {CHAMBERS.map((item) => {
              const active = chamber === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectChamber(item.id as GateChamberId)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? 'text-[#E9E2D3]'
                      : 'text-[#E9E2D3]/55 hover:text-[#E9E2D3]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1px] bg-[#D07A3C]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Minimal Mode & Sound Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {webglSupported && (
              <button
                type="button"
                onClick={onToggleMode}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#E9E2D3]/16 bg-[#0B0A09]/55 px-3 text-[11px] font-medium tracking-wider text-[#E9E2D3]/85 transition-colors hover:border-[#D07A3C]/80 hover:text-[#E9E2D3]"
                aria-label={mode === '3d' ? 'Switch to Index mode' : 'Switch to 3D Universe mode'}
              >
                {mode === '3d' ? (
                  <>
                    <List className="h-3.5 w-3.5 text-[#D07A3C]" aria-hidden="true" />
                    <span>Index</span>
                  </>
                ) : (
                  <>
                    <Layers className="h-3.5 w-3.5 text-[#D07A3C]" aria-hidden="true" />
                    <span>3D</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleAudio}
              aria-pressed={audioEnabled}
              aria-label={audioEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
              className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center border border-[#E9E2D3]/14 bg-[#0B0A09]/55 text-[#E9E2D3]/65 transition-colors hover:border-[#D07A3C]/80 hover:text-[#E9E2D3]"
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#D07A3C]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile compact 6-button row in 3D mode */}
        {mode === '3d' && (
          <nav
            aria-label="Mobile chambers"
            className="flex items-center gap-1 overflow-x-auto px-4 pb-2 md:hidden"
          >
            {CHAMBERS.map((item) => {
              const active = chamber === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectChamber(item.id)}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 text-[11px] uppercase tracking-wider transition-colors ${
                    active ? 'text-[#D07A3C]' : 'text-[#E9E2D3]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Active Transition Skip Control (only rendered while transitioning) */}
      {mode === '3d' && isTransitioning && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-end px-6">
          <button
            type="button"
            onClick={onSkipTransition}
            className="pointer-events-auto inline-flex min-h-[34px] items-center gap-1.5 border border-[#D07A3C]/60 bg-[#0B0A09]/90 px-3.5 font-mono-tech text-[11px] text-[#E9E2D3] transition-colors hover:bg-[#D07A3C] hover:text-[#0B0A09]"
          >
            <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
            Skip
          </button>
        </div>
      )}
    </>
  );
}
