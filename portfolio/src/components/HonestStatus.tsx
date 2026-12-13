interface HonestStatusProps {
  statusLabel: string;
  honestStatus: string;
  notPublicYet?: boolean;
  lineageNote?: string;
}

export function HonestStatus({
  statusLabel,
  honestStatus,
  notPublicYet,
  lineageNote,
}: HonestStatusProps) {
  return (
    <section
      aria-label="Honest status"
      className="border border-[#E9E2D3]/14 bg-[#15120F] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono-tech text-xs font-medium tracking-wider text-[#D07A3C]">
          Honest Status
        </h3>
        <div className="flex items-center gap-3 text-xs text-[#B8B0A0]">
          <span>{statusLabel}</span>
          {notPublicYet && (
            <>
              <span aria-hidden="true">·</span>
              <span className="border border-[#6F7A86]/45 bg-[#1C1A17] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#96A1AD]">
                Not public yet
              </span>
            </>
          )}
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[#E9E2D3]/90">{honestStatus}</p>
      {lineageNote && (
        <p className="mt-2.5 font-mono-tech text-xs text-[#96A1AD]">
          Lineage: {lineageNote}
        </p>
      )}
    </section>
  );
}
