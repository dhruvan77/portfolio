import { getAsset } from '../data/assetManifest';

interface InterfacePreviewPlateProps {
  manifestKey: string;
  title: string;
  caption: string;
  badgeText?: string;
  palette?: [string, string, string];
  layoutHint?: 'dashboard' | 'chat' | 'storefront' | 'studio' | 'router';
  hideOverlayLabel?: boolean;
}

/**
 * Renders optimised WebP screenshots / Google Stitch screens when generated via
 * scripts/optimise-assets.mjs, and cleanly renders a truthful architectural schematic
 * preview plate (with zero broken images or fabricated metrics) when source PNGs are absent.
 */
export function InterfacePreviewPlate({
  manifestKey,
  title,
  caption,
  badgeText,
  palette = ['#15120F', '#D07A3C', '#E9E2D3'],
  layoutHint = 'dashboard',
  hideOverlayLabel = false,
}: InterfacePreviewPlateProps) {
  const asset = getAsset(manifestKey);
  const [bg, accent, ink] = palette;

  if (asset?.available && asset.src) {
    return (
      <div className="overflow-hidden border border-[#E9E2D3]/14 bg-[#12100E]">
        <img
          src={asset.src}
          alt={`${title} — ${caption}`}
          width={asset.width}
          height={asset.height}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-video w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-video w-full overflow-hidden border border-[#E9E2D3]/14"
      style={{ backgroundColor: bg }}
      role="img"
      aria-label={`${title} — ${caption}`}
    >
      {/* Clean geometric interface blueprint silhouette */}
      <svg viewBox="0 0 640 360" className="h-full w-full opacity-90" aria-hidden="true">
        <rect x="0" y="0" width="640" height="360" fill={bg} />
        {/* Top chrome hairline */}
        <line x1="28" y1="48" x2="612" y2="48" stroke={ink} strokeOpacity="0.16" />
        <rect x="28" y="22" width="110" height="10" rx="2" fill={ink} fillOpacity="0.32" />
        <rect x="520" y="22" width="92" height="10" rx="2" fill={accent} fillOpacity="0.7" />

        {layoutHint === 'chat' && (
          <>
            <rect x="28" y="68" width="380" height="260" rx="4" fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.14" />
            <rect x="48" y="92" width="230" height="28" rx="3" fill={ink} fillOpacity="0.1" />
            <rect x="168" y="136" width="220" height="38" rx="3" fill={accent} fillOpacity="0.24" stroke={accent} strokeOpacity="0.5" />
            <rect x="48" y="192" width="270" height="44" rx="3" fill={ink} fillOpacity="0.08" />
            <rect x="48" y="286" width="340" height="26" rx="3" fill={ink} fillOpacity="0.07" stroke={ink} strokeOpacity="0.16" />

            <rect x="424" y="68" width="188" height="260" rx="4" fill={ink} fillOpacity="0.04" stroke={accent} strokeOpacity="0.35" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x="440" y={92 + i * 54} width="156" height="40" rx="3" fill={ink} fillOpacity="0.06" />
                <rect x="450" y={104 + i * 54} width="96" height="6" rx="2" fill={accent} fillOpacity="0.75" />
                <rect x="450" y={116 + i * 54} width="124" height="5" rx="2" fill={ink} fillOpacity="0.28" />
              </g>
            ))}
          </>
        )}

        {layoutHint === 'storefront' && (
          <>
            <rect x="28" y="68" width="310" height="258" rx="4" fill={ink} fillOpacity="0.06" stroke={ink} strokeOpacity="0.14" />
            <rect x="52" y="114" width="180" height="16" rx="2" fill={ink} fillOpacity="0.55" />
            <rect x="52" y="142" width="230" height="10" rx="2" fill={ink} fillOpacity="0.25" />
            <rect x="52" y="162" width="190" height="10" rx="2" fill={ink} fillOpacity="0.2" />
            <rect x="52" y="202" width="112" height="28" rx="3" fill={accent} fillOpacity="0.82" />
            <rect x="356" y="68" width="256" height="122" rx="4" fill={accent} fillOpacity="0.16" stroke={accent} strokeOpacity="0.4" />
            <rect x="356" y="204" width="122" height="122" rx="4" fill={ink} fillOpacity="0.08" />
            <rect x="490" y="204" width="122" height="122" rx="4" fill={ink} fillOpacity="0.08" />
          </>
        )}

        {layoutHint === 'router' && (
          <>
            <rect x="34" y="140" width="144" height="86" rx="4" fill={ink} fillOpacity="0.07" stroke={ink} strokeOpacity="0.2" />
            <polygon points="318,118 372,182 318,246 264,182" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.5" />
            <line x1="178" y1="182" x2="264" y2="182" stroke={ink} strokeOpacity="0.45" strokeWidth="1.5" />
            {[94, 182, 270].map((y, idx) => (
              <g key={y}>
                <line x1="372" y1="182" x2="452" y2={y} stroke={accent} strokeOpacity={0.9 - idx * 0.2} strokeWidth="1.5" />
                <rect x="454" y={y - 24} width="152" height="48" rx="4" fill={ink} fillOpacity="0.07" stroke={accent} strokeOpacity="0.4" />
              </g>
            ))}
          </>
        )}

        {(layoutHint === 'dashboard' || layoutHint === 'studio') && (
          <>
            <rect x="28" y="68" width="142" height="258" rx="4" fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.12" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x="44" y={90 + i * 32} width="106" height="12" rx="2" fill={i === 1 ? accent : ink} fillOpacity={i === 1 ? 0.75 : 0.18} />
            ))}
            <rect x="186" y="68" width="426" height="154" rx="4" fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.14" />
            <path d="M 210 192 Q 290 156, 360 168 T 580 104" fill="none" stroke={accent} strokeWidth="2.2" />
            <path d="M 360 168 Q 470 132, 580 86" fill="none" stroke={ink} strokeOpacity="0.38" strokeDasharray="4 4" strokeWidth="1.3" />
            <rect x="186" y="236" width="206" height="90" rx="4" fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.12" />
            <rect x="406" y="236" width="206" height="90" rx="4" fill={ink} fillOpacity="0.05" stroke={ink} strokeOpacity="0.12" />
          </>
        )}
      </svg>

      {/* Bottom measured contrast scrim & plate title */}
      {!hideOverlayLabel && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0A09]/92 via-[#0B0A09]/70 to-transparent px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[#E9E2D3]">{title}</span>
            <span className="font-mono-tech text-[10px] text-[#D07A3C]">
              {badgeText || 'Schematic plate'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
