import { getAsset } from '../data/assetManifest';
import { ArchitectureDiagramEntry } from '../data/types';

interface ArchitectureSchematicProps {
  diagram: ArchitectureDiagramEntry;
  compact?: boolean;
}

function DiagramSvg({ id }: { id: ArchitectureDiagramEntry['id'] }) {
  switch (id) {
    case 'kestrel-pipeline':
      return (
        <svg viewBox="0 0 920 420" className="h-full w-full" role="img" aria-label="Kestrel ten-step pipeline schematic">
          <defs>
            <marker id="arrow-copper" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D07A3C" />
            </marker>
          </defs>
          <rect x="0" y="0" width="920" height="420" fill="#110F0D" />
          {/* Top Row: Steps 1-5 */}
          {[
            ['01', 'Google Sign-in', 'Firebase Auth'],
            ['02', 'Load State', 'History · Tasks · Memory'],
            ['03', 'Intent Agent', 'Gemini / OpenAI-compat'],
            ['04', 'Structured Plan', 'Schema-validated JSON'],
            ['05', 'Transactional DB', 'PostgreSQL · Drizzle'],
          ].map(([num, title, sub], i) => {
            const x = 32 + i * 176;
            return (
              <g key={num}>
                <rect x={x} y="54" width="152" height="104" rx="4" fill="#171411" stroke={i === 4 ? '#D07A3C' : '#3A342E'} strokeWidth="1.2" />
                <text x={x + 14} y="78" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">{num}</text>
                <text x={x + 14} y="104" fill="#E9E2D3" fontSize="13.5" fontFamily="Inter Tight, sans-serif" fontWeight="600">{title}</text>
                <text x={x + 14} y="128" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">{sub}</text>
                {i < 4 && (
                  <line x1={x + 152} y1="106" x2={x + 174} y2="106" stroke="#D07A3C" strokeWidth="1.3" markerEnd="url(#arrow-copper)" />
                )}
              </g>
            );
          })}
          {/* Connector 05 -> 06 */}
          <path d="M 812 158 L 812 240" stroke="#D07A3C" strokeWidth="1.3" fill="none" markerEnd="url(#arrow-copper)" />
          {/* Bottom Row: Steps 10 <- 6 */}
          {[
            ['10', 'Live Delivery', 'SSE · Web Push · SW'],
            ['09', 'Grounded Reply', 'Context-backed response'],
            ['08', 'Memory Curation', 'Distilled recall state'],
            ['07', 'Idempotency Guards', 'Deduplicated dispatch'],
            ['06', 'Worker Scheduler', 'Background follow-ups'],
          ].map(([num, title, sub], i) => {
            const x = 32 + i * 176;
            return (
              <g key={num}>
                <rect x={x} y="244" width="152" height="104" rx="4" fill="#171411" stroke={i === 0 ? '#D07A3C' : '#3A342E'} strokeWidth="1.2" />
                <text x={x + 14} y="268" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">{num}</text>
                <text x={x + 14} y="294" fill="#E9E2D3" fontSize="13.5" fontFamily="Inter Tight, sans-serif" fontWeight="600">{title}</text>
                <text x={x + 14} y="318" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">{sub}</text>
                {i > 0 && (
                  <line x1={x} y1="296" x2={x - 22} y2="296" stroke="#D07A3C" strokeWidth="1.3" markerEnd="url(#arrow-copper)" />
                )}
              </g>
            );
          })}
          <text x="32" y="392" fill="#6F7A86" fontSize="11" fontFamily="JetBrains Mono, monospace">
            KESTREL TEN-STEP PIPELINE · NODE / EXPRESS · GOOGLE CLOUD SQL (POSTGRESQL) · DRIZZLE ORM
          </text>
        </svg>
      );

    case 'room-in-the-box-workflow':
      return (
        <svg viewBox="0 0 920 420" className="h-full w-full" role="img" aria-label="Room in the Box multi-agent workflow schematic">
          <defs>
            <marker id="arrow-room" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D07A3C" />
            </marker>
          </defs>
          <rect x="0" y="0" width="920" height="420" fill="#110F0D" />
          {/* Phase track */}
          {['Explore', 'Narrow', 'Converge', 'Wrap-up'].map((phase, i) => (
            <g key={phase}>
              <rect x={120 + i * 175} y="28" width="142" height="30" rx="3" fill="#181512" stroke="#3B352E" />
              <text x={191 + i * 175} y="47" textAnchor="middle" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">
                {`0${i + 1} · ${phase}`}
              </text>
            </g>
          ))}
          {/* Master AI -> Manager AI -> Specialists -> Concluder -> Final Answer */}
          <rect x="34" y="152" width="144" height="96" rx="4" fill="#181512" stroke="#D07A3C" />
          <text x="50" y="184" fill="#E9E2D3" fontSize="14" fontWeight="600" fontFamily="Inter Tight, sans-serif">Master AI</text>
          <text x="50" y="208" fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">Frames user brief</text>
          <text x="50" y="226" fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">&amp; opens room</text>

          <line x1="178" y1="200" x2="224" y2="200" stroke="#D07A3C" strokeWidth="1.4" markerEnd="url(#arrow-room)" />

          <rect x="228" y="142" width="164" height="116" rx="4" fill="#1D1814" stroke="#E49456" strokeWidth="1.4" />
          <text x="244" y="176" fill="#E9E2D3" fontSize="14" fontWeight="600" fontFamily="Inter Tight, sans-serif">Manager AI</text>
          <text x="244" y="200" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">1 speaker / turn</text>
          <text x="244" y="220" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">Pydantic turn routing</text>
          <text x="244" y="238" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">over shared transcript</text>

          <line x1="392" y1="200" x2="438" y2="200" stroke="#D07A3C" strokeWidth="1.4" markerEnd="url(#arrow-room)" />

          {/* Specialist Panel */}
          <rect x="442" y="88" width="214" height="224" rx="4" fill="#171411" stroke="#3B352E" />
          <text x="458" y="116" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">SPECIALIST POOL</text>
          {['Student', 'Professor', 'Scientist', 'Judge', 'Technical Expert', 'Product Manager', "Devil's Advocate + Custom"].map((role, idx) => (
            <text key={role} x="458" y={142 + idx * 23} fill="#E9E2D3" fontSize="12" fontFamily="Inter Tight, sans-serif">
              {`· ${role}`}
            </text>
          ))}

          {/* Feedback loop back to Manager */}
          <path d="M 548 312 L 548 346 L 310 346 L 310 262" fill="none" stroke="#6F7A86" strokeDasharray="4 4" strokeWidth="1.2" markerEnd="url(#arrow-room)" />
          <text x="368" y="338" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">Shared transcript loop (SSE)</text>

          <line x1="656" y1="200" x2="702" y2="200" stroke="#D07A3C" strokeWidth="1.4" markerEnd="url(#arrow-room)" />

          <rect x="706" y="128" width="180" height="144" rx="4" fill="#181512" stroke="#D07A3C" />
          <text x="722" y="160" fill="#E9E2D3" fontSize="14" fontWeight="600" fontFamily="Inter Tight, sans-serif">Concluder</text>
          <text x="722" y="182" fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">Synthesises debate</text>
          <line x1="722" y1="200" x2="868" y2="200" stroke="#3B352E" />
          <text x="722" y="226" fill="#E9E2D3" fontSize="14" fontWeight="600" fontFamily="Inter Tight, sans-serif">Master Final Answer</text>
          <text x="722" y="248" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">FastAPI · Groq · Supabase</text>

          <text x="34" y="392" fill="#6F7A86" fontSize="11" fontFamily="JetBrains Mono, monospace">
            ROOM IN THE BOX · FASTAPI · HTTPX · PYDANTIC · SSE · GROQ (GPT-OSS-120B) · REACT / VITE
          </text>
        </svg>
      );

    case 'little-things-architecture':
      return (
        <svg viewBox="0 0 920 420" className="h-full w-full" role="img" aria-label="Little Things Studio frontend architecture schematic">
          <rect x="0" y="0" width="920" height="420" fill="#110F0D" />
          {[
            { x: 36, y: 58, w: 260, h: 128, k: 'ROUTING LAYER', t: 'Next.js App Router', d: '17 routes · 30-product catalogue\nEditorial luxury storefront pages' },
            { x: 330, y: 58, w: 260, h: 128, k: 'INTERACTIVE STUDIOS', t: 'Personalisation & Hamper', d: 'Live gift customisation\nMulti-item hamper builder' },
            { x: 624, y: 58, w: 260, h: 128, k: 'CLIENT STATE & FORMS', t: 'Zustand + RHF / Zod', d: 'Simulated cart & checkout flow\nZero real payments or backend' },
            { x: 36, y: 224, w: 406, h: 118, k: 'MOTION & 3D LAYER', t: 'GSAP / ScrollTrigger · Lenis · Motion · R3F', d: 'Layered choreography with reduced-motion and mobile fallbacks' },
            { x: 478, y: 224, w: 406, h: 118, k: 'DESIGN SYSTEM LINEAGE', t: 'Atelier Editorial Luxury (Google Stitch)', d: 'Playfair Display + Manrope · #14130F · #566251 · #BD814E · #FFF8F0' },
          ].map((box) => (
            <g key={box.t}>
              <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="4" fill="#171411" stroke="#3B352E" strokeWidth="1.2" />
              <text x={box.x + 18} y={box.y + 28} fill="#D07A3C" fontSize="10.5" fontFamily="JetBrains Mono, monospace">{box.k}</text>
              <text x={box.x + 18} y={box.y + 56} fill="#E9E2D3" fontSize="14.5" fontWeight="600" fontFamily="Inter Tight, sans-serif">{box.t}</text>
              {box.d.split('\n').map((line, i) => (
                <text key={i} x={box.x + 18} y={box.y + 82 + i * 20} fill="#96A1AD" fontSize="11.5" fontFamily="Inter Tight, sans-serif">{line}</text>
              ))}
            </g>
          ))}
          <text x="36" y="392" fill="#6F7A86" fontSize="11" fontFamily="JetBrains Mono, monospace">
            LITTLE THINGS STUDIO · FRONTEND-ONLY DEMO · SIMULATED CART, CHECKOUT &amp; ACCOUNTS
          </text>
        </svg>
      );

    case 'finwise-architecture':
      return (
        <svg viewBox="0 0 920 420" className="h-full w-full" role="img" aria-label="FinWise AI deterministic engine and 13-tool LLM coach architecture schematic">
          <defs>
            <marker id="arrow-fw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D07A3C" />
            </marker>
          </defs>
          <rect x="0" y="0" width="920" height="420" fill="#110F0D" />
          {/* Left: Deterministic Python Core */}
          <rect x="34" y="48" width="400" height="296" rx="4" fill="#151814" stroke="#5E9C76" strokeWidth="1.3" />
          <text x="54" y="78" fill="#5E9C76" fontSize="11" fontFamily="JetBrains Mono, monospace">DETERMINISTIC PYTHON ENGINE (ALL MATH)</text>
          <text x="54" y="106" fill="#E9E2D3" fontSize="15" fontWeight="600" fontFamily="Inter Tight, sans-serif">FastAPI · SQLAlchemy / Alembic · 18 Tables</text>
          {[
            'Forecasting (Statsmodels / Pandas)',
            'Anomaly Detection (scikit-learn)',
            'What-If Scenario Simulation',
            'Downside Stress Testing',
            '61 Documented API Operations · 88 Passing Pytest Tests',
          ].map((item, idx) => (
            <g key={item}>
              <rect x="54" y={128 + idx * 38} width="360" height="28" rx="3" fill="#1B1F1B" stroke="#2F3B32" />
              <text x="68" y={146 + idx * 38} fill="#E9E2D3" fontSize="11.5" fontFamily="Inter Tight, sans-serif">{item}</text>
            </g>
          ))}

          {/* Strict Boundary */}
          <line x1="434" y1="168" x2="508" y2="168" stroke="#D07A3C" strokeWidth="1.5" markerEnd="url(#arrow-fw)" />
          <line x1="508" y1="224" x2="434" y2="224" stroke="#D07A3C" strokeWidth="1.5" markerEnd="url(#arrow-fw)" />
          <text x="471" y="154" textAnchor="middle" fill="#D07A3C" fontSize="10" fontFamily="JetBrains Mono, monospace">13 Tools</text>
          <text x="471" y="246" textAnchor="middle" fill="#96A1AD" fontSize="10" fontFamily="JetBrains Mono, monospace">JSON Figs</text>

          {/* Right: Constrained LLM Coach */}
          <rect x="514" y="48" width="372" height="296" rx="4" fill="#181411" stroke="#D07A3C" strokeWidth="1.3" />
          <text x="534" y="78" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">LLM EXPLANATION LAYER (NO ARITHMETIC)</text>
          <text x="534" y="106" fill="#E9E2D3" fontSize="15" fontWeight="600" fontFamily="Inter Tight, sans-serif">Groq gpt-oss-120b Coach</text>
          <text x="534" y="138" fill="#B8B0A0" fontSize="12.5" fontFamily="Inter Tight, sans-serif">1. Interprets user financial question</text>
          <text x="534" y="166" fill="#B8B0A0" fontSize="12.5" fontFamily="Inter Tight, sans-serif">2. Selects from 13 server-bound tools</text>
          <text x="534" y="194" fill="#B8B0A0" fontSize="12.5" fontFamily="Inter Tight, sans-serif">3. Receives verified deterministic numbers</text>
          <text x="534" y="222" fill="#B8B0A0" fontSize="12.5" fontFamily="Inter Tight, sans-serif">4. Explains results in plain language</text>
          <rect x="534" y="256" width="332" height="64" rx="3" fill="#12100E" stroke="#3B352E" />
          <text x="548" y="280" fill="#E9E2D3" fontSize="12" fontFamily="Inter Tight, sans-serif">Client: Vanilla JS + Supabase Auth</text>
          <text x="548" y="302" fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">Presented at Arthaton 2026</text>

          <text x="34" y="392" fill="#6F7A86" fontSize="11" fontFamily="JetBrains Mono, monospace">
            FINWISE AI · DETERMINISTIC COMPUTATION SEPARATED FROM LLM EXPLANATION
          </text>
        </svg>
      );

    case 'green-ai-routing':
      return (
        <svg viewBox="0 0 920 420" className="h-full w-full" role="img" aria-label="Green AI prompt complexity routing and fallback chain schematic">
          <defs>
            <marker id="arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D07A3C" />
            </marker>
          </defs>
          <rect x="0" y="0" width="920" height="420" fill="#110F0D" />
          <rect x="34" y="156" width="166" height="96" rx="4" fill="#171411" stroke="#3B352E" />
          <text x="52" y="188" fill="#E9E2D3" fontSize="14" fontWeight="600" fontFamily="Inter Tight, sans-serif">Incoming Prompt</text>
          <text x="52" y="212" fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">React + Vite client</text>

          <line x1="200" y1="204" x2="262" y2="204" stroke="#D07A3C" strokeWidth="1.4" markerEnd="url(#arrow-green)" />

          {/* Complexity Prism Classifier */}
          <polygon points="344,126 426,204 344,282 266,204" fill="#1B1612" stroke="#D07A3C" strokeWidth="1.5" />
          <text x="346" y="198" textAnchor="middle" fill="#E9E2D3" fontSize="13" fontWeight="600" fontFamily="Inter Tight, sans-serif">Complexity</text>
          <text x="346" y="218" textAnchor="middle" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">Classifier</text>

          {/* Three Complexity Paths */}
          {[
            { y: 74, label: 'Low Complexity', target: 'Smaller Groq gpt-oss model', stroke: '#5E9C76' },
            { y: 174, label: 'Medium Complexity', target: 'Balanced Groq gpt-oss model', stroke: '#D07A3C' },
            { y: 274, label: 'High Complexity', target: 'Larger Groq gpt-oss model', stroke: '#E9E2D3' },
          ].map((tier) => (
            <g key={tier.label}>
              <path d={`M 426 204 C 468 204, 468 ${tier.y + 30}, 510 ${tier.y + 30}`} fill="none" stroke={tier.stroke} strokeWidth="1.4" markerEnd="url(#arrow-green)" />
              <rect x="516" y={tier.y} width="222" height="62" rx="4" fill="#171411" stroke={tier.stroke} />
              <text x="532" y={tier.y + 25} fill="#E9E2D3" fontSize="13" fontWeight="600" fontFamily="Inter Tight, sans-serif">{tier.label}</text>
              <text x="532" y={tier.y + 45} fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">{tier.target}</text>
            </g>
          ))}

          {/* Fallback Chain */}
          <rect x="768" y="106" width="120" height="196" rx="4" fill="#171411" stroke="#3B352E" />
          <text x="782" y="138" fill="#D07A3C" fontSize="10.5" fontFamily="JetBrains Mono, monospace">RESILIENCE</text>
          <text x="782" y="166" fill="#E9E2D3" fontSize="13" fontWeight="600" fontFamily="Inter Tight, sans-serif">Fallback</text>
          <text x="782" y="184" fill="#E9E2D3" fontSize="13" fontWeight="600" fontFamily="Inter Tight, sans-serif">Chain</text>
          <text x="782" y="216" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">+ Simulated</text>
          <text x="782" y="234" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">resource</text>
          <text x="782" y="252" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">readout</text>
          <line x1="738" y1="204" x2="764" y2="204" stroke="#6F7A86" strokeWidth="1.3" markerEnd="url(#arrow-green)" />

          <text x="34" y="392" fill="#6F7A86" fontSize="11" fontFamily="JetBrains Mono, monospace">
            GREEN AI · 4-PERSON HACKATHON PROTOTYPE (~8 HOURS) · FASTAPI · GROQ GPT-OSS · SIMULATED READOUT
          </text>
        </svg>
      );

    case 'finwise-to-kestrel':
      return (
        <svg viewBox="0 0 920 420" className="h-full w-full" role="img" aria-label="FinWise AI to Kestrel architectural lineage schematic">
          <defs>
            <marker id="arrow-lin" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#D07A3C" />
            </marker>
          </defs>
          <rect x="0" y="0" width="920" height="420" fill="#110F0D" />
          <rect x="44" y="64" width="320" height="260" rx="4" fill="#171411" stroke="#6F7A86" strokeWidth="1.3" />
          <text x="64" y="96" fill="#96A1AD" fontSize="11" fontFamily="JetBrains Mono, monospace">EARLIER PHASE · ARTHATON 2026</text>
          <text x="64" y="128" fill="#E9E2D3" fontSize="22" fontFamily="Instrument Serif, serif">FinWise AI</text>
          {[
            'Python + FastAPI + SQLAlchemy (18 tables)',
            'Deterministic analytics + 13 server-bound tools',
            'Supabase Auth + Vanilla JS interface',
            'Request-response financial coaching',
          ].map((l, i) => (
            <text key={l} x="64" y={168 + i * 32} fill="#B8B0A0" fontSize="12" fontFamily="Inter Tight, sans-serif">{`· ${l}`}</text>
          ))}

          {/* Lineage Bridge */}
          <line x1="364" y1="194" x2="552" y2="194" stroke="#D07A3C" strokeWidth="2" markerEnd="url(#arrow-lin)" />
          <rect x="394" y="150" width="132" height="30" rx="3" fill="#1D1712" stroke="#D07A3C" />
          <text x="460" y="169" textAnchor="middle" fill="#E49456" fontSize="10.5" fontFamily="JetBrains Mono, monospace">EVOLVED &amp; RENAMED</text>
          <text x="460" y="222" textAnchor="middle" fill="#96A1AD" fontSize="10.5" fontFamily="JetBrains Mono, monospace">Carried forward:</text>
          <text x="460" y="240" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Inter Tight, sans-serif">Structured schemas,</text>
          <text x="460" y="256" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Inter Tight, sans-serif">relational discipline,</text>
          <text x="460" y="272" textAnchor="middle" fill="#B8B0A0" fontSize="10.5" fontFamily="Inter Tight, sans-serif">grounded model replies</text>

          <rect x="558" y="64" width="320" height="260" rx="4" fill="#191511" stroke="#D07A3C" strokeWidth="1.5" />
          <text x="578" y="96" fill="#D07A3C" fontSize="11" fontFamily="JetBrains Mono, monospace">CURRENT FLAGSHIP · SOLO BUILD</text>
          <text x="578" y="128" fill="#E9E2D3" fontSize="22" fontFamily="Instrument Serif, serif">Kestrel</text>
          {[
            'React + TypeScript + Node / Express',
            'PostgreSQL (Cloud SQL) + Drizzle ORM + Firebase Auth',
            'Ten-step pipeline with idempotent scheduler',
            'Proactive follow-ups via SSE & Web Push',
          ].map((l, i) => (
            <text key={l} x="578" y={168 + i * 32} fill="#E9E2D3" fontSize="12" fontFamily="Inter Tight, sans-serif">{`· ${l}`}</text>
          ))}

          <text x="44" y="392" fill="#6F7A86" fontSize="11" fontFamily="JetBrains Mono, monospace">
            ARCHITECTURAL LINEAGE · FINWISE AI → KESTREL
          </text>
        </svg>
      );
  }
}

export function ArchitectureSchematic({ diagram, compact = false }: ArchitectureSchematicProps) {
  const asset = getAsset(diagram.manifestKey);

  return (
    <figure className="border border-[#E9E2D3]/14 bg-[#12100E]">
      <div className="flex items-center justify-between gap-4 border-b border-[#E9E2D3]/10 px-4 py-2.5">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-medium text-[#E9E2D3]">{diagram.title}</h4>
          {!compact && (
            <p className="mt-0.5 text-xs text-[#96A1AD]">{diagram.subtitle}</p>
          )}
        </div>
        <span className="shrink-0 font-mono-tech text-[11px] text-[#D07A3C]">Technical Schematic</span>
      </div>

      <div className="aspect-[16/7.4] w-full overflow-hidden bg-[#110F0D]">
        {asset?.available && asset.src ? (
          <img
            src={asset.src}
            alt={diagram.title}
            width={asset.width}
            height={asset.height}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        ) : (
          <DiagramSvg id={diagram.id} />
        )}
      </div>

      {!compact && (
        <figcaption className="border-t border-[#E9E2D3]/10 px-4 py-3 text-xs leading-relaxed text-[#B8B0A0]">
          {diagram.summary}
        </figcaption>
      )}
    </figure>
  );
}
