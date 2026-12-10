import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Droplets, RotateCcw } from 'lucide-react';
import { FILTER_MEDIA, type FilterMedium } from '../data/mixturesData';

interface FiltrationLabProps {
  resetKey: number;
}

type SimPhase = 'idle' | 'pouring' | 'done' | 'clogged';
type FiltrationPart = 'beaker' | 'funnel' | 'filter' | 'erlenmeyer' | 'filtrate';

export function FiltrationLab({ resetKey }: FiltrationLabProps) {
  const [selectedFilterId, setSelectedFilterId] = useState<FilterMedium['id']>('grille');
  const [phase, setPhase] = useState<SimPhase>('idle');
  const [pourProgress, setPourProgress] = useState(0); // 0..100
  const [hoveredPart, setHoveredPart] = useState<FiltrationPart | null>(null);

  const [lastReset, setLastReset] = useState(resetKey);
  if (resetKey !== lastReset) {
    setLastReset(resetKey);
    setSelectedFilterId('grille');
    setPhase('idle');
    setPourProgress(0);
  }

  const filter: FilterMedium =
    FILTER_MEDIA.find((f) => f.id === selectedFilterId) ?? FILTER_MEDIA[0];

  const willClog = filter.canClogWithRawWater;

  useEffect(() => {
    if (phase !== 'pouring') return;

    const interval = window.setInterval(() => {
      setPourProgress((prev) => {
        const next = prev + 4;
        if (willClog && next >= 48) {
          setPhase('clogged');
          return 48;
        }
        if (next >= 100) {
          setPhase('done');
          return 100;
        }
        return next;
      });
    }, 80);

    return () => window.clearInterval(interval);
  }, [phase, willClog]);

  const handleStartPour = () => {
    setPourProgress(0);
    setPhase('pouring');
  };

  const handleReset = () => {
    setPhase('idle');
    setPourProgress(0);
  };

  const handleChangeFilter = (nextFilter: FilterMedium['id']) => {
    setSelectedFilterId(nextFilter);
    setPhase('idle');
    setPourProgress(0);
  };

  // Compute filtrate clarity based on filter pore size with raw muddy water
  const computeFiltrateClarity = (): {
    clarityPct: number;
    statusText: string;
    tone: 'neutral' | 'warning' | 'success';
    filtrateColor: string;
    residueNote: string;
    filtrateNote: string;
  } => {
    if (phase === 'idle') {
      return {
        clarityPct: 0,
        statusText: 'PRÊT POUR LA FILTRATION',
        tone: 'neutral',
        filtrateColor: 'transparent',
        residueNote: 'Aucun résidu pour le moment.',
        filtrateNote: 'Choisis un filtre puis verse l’eau brute boueuse.',
      };
    }
    if (phase === 'clogged') {
      return {
        clarityPct: 55,
        statusText: '▲ FILTRE COLMATÉ (BOUCHÉ)',
        tone: 'warning',
        filtrateColor: '#BAE6FD',
        residueNote:
          'Trop de boues et de sable ont bouché les tout petits pores du papier filtre !',
        filtrateNote:
          'L’eau stagne dans l’entonnoir : il faut toujours décanter l’eau boueuse avant une filtration fine.',
      };
    }

    if (filter.id === 'grille') {
      return {
        clarityPct: 30,
        statusText: '▲ FILTRAT ENCORE TRÈS TROUBLE',
        tone: 'warning',
        filtrateColor: '#8B6F52',
        residueNote: 'Gros débris, feuilles et brindilles retenus sur la grille.',
        filtrateNote: 'Le sable et la boue traversent les mailles de 5 mm.',
      };
    }

    if (filter.id === 'sable') {
      return {
        clarityPct: 68,
        statusText: '▲ FILTRAT LÉGÈREMENT TROUBLE',
        tone: 'warning',
        filtrateColor: '#94A3B8',
        residueNote: 'Débris et grains de sable retenus dans les pores du sable.',
        filtrateNote: 'Les très fines particules d’argile passent encore un peu.',
      };
    }

    return {
      clarityPct: 98,
      statusText: '● FILTRAT LIMPIDE',
      tone: 'success',
      filtrateColor: '#BAE6FD',
      residueNote: 'Débris, sable et fines particules de boue piégés sur le papier filtre (résidu).',
      filtrateNote: 'Le filtrat qui coule dans l’erlenmeyer est parfaitement limpide !',
    };
  };

  const result = computeFiltrateClarity();

  return (
    <section id="filtration" className="scroll-mt-20 py-14 border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-sky-700 mb-2">
            03. Technique n°2 · Retenir selon la taille des grains
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            La filtration : retenir les solides dans un filtre
          </h2>
          <p className="mt-2 text-base text-slate-600 leading-relaxed">
            Un filtre agit comme un tamis percé de tout petits pores. Teste différents filtres avec
            l’eau brute boueuse pour observer le <strong>résidu</strong> et le{' '}
            <strong>filtrat</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Stage: Funnel & Erlenmeyer Simulation */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div
                className={`text-xs font-mono font-semibold flex items-center gap-1.5 ${
                  result.tone === 'success'
                    ? 'text-emerald-700'
                    : result.tone === 'warning'
                      ? 'text-amber-700'
                      : 'text-slate-600'
                }`}
              >
                {result.tone === 'success' && (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                {result.tone === 'warning' && (
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{result.statusText}</span>
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-600">
                Limpidité du filtrat :{' '}
                <span className="font-semibold text-slate-900">
                  {phase === 'idle' ? '—' : `${result.clarityPct}%`}
                </span>
              </div>
            </div>

            {/* Interactive SVG Apparatus */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-2">
              <div className="relative w-64 shrink-0 flex flex-col items-center">
                {hoveredPart && (
                  <div
                    role="tooltip"
                    className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-20 w-64 rounded-lg bg-slate-900 text-white p-3 shadow-lg pointer-events-none"
                  >
                    <div className="text-xs font-semibold text-sky-300 mb-1">
                      {hoveredPart === 'beaker'
                        ? 'Bécher de mélange'
                        : hoveredPart === 'funnel'
                          ? 'Entonnoir'
                          : hoveredPart === 'filter'
                            ? `${filter.name} & résidu`
                            : hoveredPart === 'erlenmeyer'
                              ? 'Erlenmeyer'
                              : 'Le filtrat'}
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed">
                      {hoveredPart === 'beaker'
                        ? 'Contient l’eau brute boueuse avec débris, sable et terre.'
                        : hoveredPart === 'funnel'
                          ? 'Soutient le filtre et canalise le liquide vers l’erlenmeyer.'
                          : hoveredPart === 'filter'
                            ? `Ses pores (${filter.poreLabel}) bloquent les grains solides plus gros (le résidu) et laissent passer l’eau.`
                            : hoveredPart === 'erlenmeyer'
                              ? 'Flacon en verre à col étroit qui stabilise l’entonnoir et recueille le liquide filtré.'
                              : 'Liquide qui a traversé le filtre. Il devient limpide lorsque les particules solides ont été retenues.'}
                    </p>
                  </div>
                )}

                <svg
                  viewBox="0 0 260 320"
                  className="w-full h-auto overflow-visible"
                  aria-label="Montage interactif de filtration avec entonnoir, filtre et erlenmeyer"
                >
                  <defs>
                    <clipPath id="erlenmeyer-interior">
                      <path d="M 115.5 210 L 81.5 288 Q 78 298.5 90 298.5 L 170 298.5 Q 182 298.5 178.5 288 L 144.5 210 Z" />
                    </clipPath>
                    <clipPath id="top-beaker-interior">
                      <rect x="33.5" y="17.5" width="39" height="47" rx="2" />
                    </clipPath>
                  </defs>

                  {/* Pouring Stream when pouring */}
                  {phase === 'pouring' && (
                    <path
                      d="M 84 24 Q 116 36 128 86"
                      fill="none"
                      stroke="#785A3C"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Top Tilted Beaker */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Bécher de mélange"
                    onMouseEnter={() => setHoveredPart('beaker')}
                    onMouseLeave={() => setHoveredPart(null)}
                    onFocus={() => setHoveredPart('beaker')}
                    onBlur={() => setHoveredPart(null)}
                    onClick={() => setHoveredPart((p) => (p === 'beaker' ? null : 'beaker'))}
                    className="cursor-pointer outline-none"
                    transform={phase === 'pouring' ? 'rotate(28 65 40)' : 'rotate(0 65 40)'}
                  >
                    <g clipPath="url(#top-beaker-interior)">
                      <rect
                        x="33.5"
                        y={28 + pourProgress * 0.34}
                        width="39"
                        height={Math.max(0, 36.5 - pourProgress * 0.34)}
                        fill="#785A3C"
                        fillOpacity="0.8"
                      />
                    </g>
                    <rect
                      x="32"
                      y="16"
                      width="42"
                      height="50"
                      rx="3"
                      fill="transparent"
                      stroke={hoveredPart === 'beaker' ? '#0284C7' : '#334155'}
                      strokeWidth={hoveredPart === 'beaker' ? '2.8' : '2.2'}
                    />
                    <text x="53" y="10" textAnchor="middle" className="text-[10px] fill-slate-600">
                      Mélange
                    </text>
                  </g>

                  {/* Funnel */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Entonnoir"
                    onMouseEnter={() => setHoveredPart('funnel')}
                    onMouseLeave={() => setHoveredPart(null)}
                    onFocus={() => setHoveredPart('funnel')}
                    onBlur={() => setHoveredPart(null)}
                    onClick={() => setHoveredPart((p) => (p === 'funnel' ? null : 'funnel'))}
                    className="cursor-pointer outline-none"
                  >
                    <path
                      d="M 80 78 L 180 78 L 140 148 L 140 185 L 120 185 L 120 148 Z"
                      fill="#F8FAFC"
                      stroke={hoveredPart === 'funnel' ? '#0284C7' : '#334155'}
                      strokeWidth={hoveredPart === 'funnel' ? '3' : '2.5'}
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Filter Medium & Residue inside Funnel */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Filtre et résidu"
                    onMouseEnter={() => setHoveredPart('filter')}
                    onMouseLeave={() => setHoveredPart(null)}
                    onFocus={() => setHoveredPart('filter')}
                    onBlur={() => setHoveredPart(null)}
                    onClick={() => setHoveredPart((p) => (p === 'filter' ? null : 'filter'))}
                    className="cursor-pointer outline-none"
                  >
                    <rect x="86" y="80" width="88" height="65" fill="transparent" />
                    {filter.id === 'grille' && (
                      <line
                        x1="95"
                        y1="106"
                        x2="165"
                        y2="106"
                        stroke={hoveredPart === 'filter' ? '#0284C7' : '#475569'}
                        strokeWidth="4"
                        strokeDasharray="6 4"
                      />
                    )}
                    {filter.id === 'sable' && (
                      <>
                        <polygon points="94,100 166,100 148,132 112,132" fill="#FDE68A" />
                        <polygon
                          points="104,116 156,116 146,132 114,132"
                          fill="#D97706"
                          fillOpacity="0.6"
                        />
                        {hoveredPart === 'filter' && (
                          <polygon
                            points="94,100 166,100 148,132 112,132"
                            fill="none"
                            stroke="#0284C7"
                            strokeWidth="2"
                          />
                        )}
                      </>
                    )}
                    {filter.id === 'papier' && (
                      <polygon
                        points="88,82 172,82 130,144"
                        fill="#FFFFFF"
                        stroke={hoveredPart === 'filter' ? '#0284C7' : '#94A3B8'}
                        strokeWidth={hoveredPart === 'filter' ? '2.2' : '1.5'}
                      />
                    )}

                    {/* Standing water in clogged funnel */}
                    {phase === 'clogged' && (
                      <polygon
                        points="90,88 170,88 152,118 108,118"
                        fill="#785A3C"
                        fillOpacity="0.85"
                      />
                    )}

                    {/* Trapped Residue particles on filter */}
                    {pourProgress > 15 && (
                      <g>
                        <circle cx="118" cy="102" r="3" fill="#451A03" />
                        <circle cx="132" cy="104" r="3.5" fill="#713F12" />
                        <circle cx="144" cy="100" r="2.5" fill="#3F6212" />
                        <circle cx="125" cy="108" r="2.8" fill="#574234" />
                        <circle cx="138" cy="107" r="2.2" fill="#92400E" />
                      </g>
                    )}
                  </g>

                  {/* Falling Droplet into Erlenmeyer */}
                  {phase === 'pouring' && (
                    <circle cx="130" cy="202" r="3.5" fill={result.filtrateColor} />
                  )}

                  {/* Erlenmeyer hit target (behind filtrate so hovering liquid shows Filtrate tooltip) */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Erlenmeyer"
                    onMouseEnter={() => setHoveredPart('erlenmeyer')}
                    onMouseLeave={() => setHoveredPart(null)}
                    onFocus={() => setHoveredPart('erlenmeyer')}
                    onBlur={() => setHoveredPart(null)}
                    onClick={() => setHoveredPart((p) => (p === 'erlenmeyer' ? null : 'erlenmeyer'))}
                    className="cursor-pointer outline-none"
                  >
                    <path
                      d="M 114 178 L 114 210 L 80 288 Q 76 300 90 300 L 170 300 Q 184 300 180 288 L 146 210 L 146 178 Z"
                      fill="transparent"
                    />
                  </g>

                  {/* Filtrate inside Erlenmeyer (strictly clipped inside flask walls) */}
                  {pourProgress > 10 && (
                    <g
                      tabIndex={0}
                      role="button"
                      aria-label="Filtrat recueilli"
                      onMouseEnter={() => setHoveredPart('filtrate')}
                      onMouseLeave={() => setHoveredPart(null)}
                      onFocus={() => setHoveredPart('filtrate')}
                      onBlur={() => setHoveredPart(null)}
                      onClick={() => setHoveredPart((p) => (p === 'filtrate' ? null : 'filtrate'))}
                      className="cursor-pointer outline-none"
                      clipPath="url(#erlenmeyer-interior)"
                    >
                      <rect
                        x="76"
                        y={298 - Math.min(60, pourProgress * 0.6)}
                        width="108"
                        height={Math.min(60, pourProgress * 0.6) + 2}
                        fill={result.filtrateColor}
                        fillOpacity="0.82"
                        stroke={hoveredPart === 'filtrate' ? '#0284C7' : 'none'}
                        strokeWidth="2"
                      />
                    </g>
                  )}

                  {/* Erlenmeyer Flask outline rendered above filtrate */}
                  <path
                    d="M 114 178 L 114 210 L 80 288 Q 76 300 90 300 L 170 300 Q 184 300 180 288 L 146 210 L 146 178"
                    fill="none"
                    stroke={hoveredPart === 'erlenmeyer' ? '#0284C7' : '#334155'}
                    strokeWidth={hoveredPart === 'erlenmeyer' ? '3' : '2.5'}
                    strokeLinejoin="round"
                    className="pointer-events-none"
                  />

                  {/* Fine leftover particles in filtrate if poorly filtered */}
                  {pourProgress > 38 && result.clarityPct < 80 && (
                    <g fill="#574234" fillOpacity="0.65" className="pointer-events-none">
                      <circle cx="110" cy="280" r="2" />
                      <circle cx="136" cy="286" r="2.2" />
                      <circle cx="152" cy="281" r="1.8" />
                      <circle cx="124" cy="291" r="2" />
                    </g>
                  )}

                  {/* Labels with clean leader lines */}
                  <text x="190" y="106" className="text-[11px] fill-slate-800 font-semibold pointer-events-none">
                    Résidu
                  </text>
                  <line x1="168" y1="103" x2="186" y2="103" stroke="#94A3B8" strokeWidth="1" className="pointer-events-none" />

                  <text x="190" y="275" className="text-[11px] fill-sky-900 font-semibold pointer-events-none">
                    Filtrat
                  </text>
                  <line x1="172" y1="272" x2="186" y2="272" stroke="#94A3B8" strokeWidth="1" className="pointer-events-none" />
                </svg>
                <span className="mt-1 text-[11px] text-slate-500 text-center">
                  Survole un élément du montage pour voir son rôle
                </span>
              </div>

              {/* Outcome cards */}
              <div className="flex-1 space-y-3 w-full">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-xs font-semibold text-slate-900 block">
                    Sur le filtre : le résidu
                  </span>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {result.residueNote}
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-lg border ${
                    result.tone === 'success'
                      ? 'bg-emerald-50 border-emerald-200'
                      : result.tone === 'warning'
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-900 block">
                    Dans l’erlenmeyer : le filtrat
                  </span>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                    {result.filtrateNote}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-sky-50 border border-sky-200">
                  <span className="text-xs font-semibold text-sky-950 block">
                    À savoir sur les substances dissoutes
                  </span>
                  <p className="text-xs text-sky-900 mt-1 leading-relaxed">
                    Si l’eau contenait du sel ou des engrais dissous, même le papier filtre le plus
                    fin les laisserait passer dans le filtrat.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Deck: Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Choisir ton filtre
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Compare ce qui se passe avec l’eau brute boueuse selon la taille des trous du
                  filtre.
                </p>
              </div>

              {/* Filter type */}
              <div>
                <span className="block text-xs font-semibold text-slate-800 mb-2">
                  Type de filtre
                </span>
                <div className="space-y-2">
                  {FILTER_MEDIA.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleChangeFilter(item.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        selectedFilterId === item.id
                          ? 'bg-sky-50 border-sky-600 text-slate-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{item.name}</span>
                        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {item.poreLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1">{item.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleStartPour}
                disabled={phase === 'pouring'}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                <Droplets className="w-4 h-4" aria-hidden="true" />
                {phase === 'pouring' ? 'Filtration en cours...' : 'Verser le mélange'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Vider
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
