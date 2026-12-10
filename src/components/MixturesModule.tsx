import { useState } from 'react';
import { Check, Eye, HelpCircle, Microscope, X } from 'lucide-react';
import { MIXTURE_SAMPLES, type MixtureSample, type MixtureType } from '../data/mixturesData';

interface MixturesModuleProps {
  resetKey: number;
}

export function MixturesModule({ resetKey }: MixturesModuleProps) {
  const [selectedId, setSelectedId] = useState<string>(MIXTURE_SAMPLES[0].id);
  const [answers, setAnswers] = useState<Record<string, MixtureType>>({});
  const [zoomMode, setZoomMode] = useState<'macro' | 'micro'>('macro');

  // Reset local state when resetKey increments
  const [lastReset, setLastReset] = useState(resetKey);
  if (resetKey !== lastReset) {
    setLastReset(resetKey);
    setSelectedId(MIXTURE_SAMPLES[0].id);
    setAnswers({});
    setZoomMode('macro');
  }

  const selectedSample: MixtureSample =
    MIXTURE_SAMPLES.find((s) => s.id === selectedId) ?? MIXTURE_SAMPLES[0];

  const userChoice = answers[selectedSample.id];
  const isAnswered = userChoice !== undefined;
  const isCorrect = isAnswered && userChoice === selectedSample.correctType;
  const completedCount = Object.keys(answers).length;
  const correctCount = MIXTURE_SAMPLES.filter((s) => answers[s.id] === s.correctType).length;

  const handleClassify = (choice: MixtureType) => {
    setAnswers((prev) => ({ ...prev, [selectedSample.id]: choice }));
  };

  return (
    <section id="melanges" className="scroll-mt-20 py-14 border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-700 mb-2">
              01. Rappel de cours · Observer la matière
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
              Mélange homogène ou mélange hétérogène ?
            </h2>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">
              Avant de nettoyer une eau usée, il faut savoir reconnaître le type de mélange. Clique
              sur chaque bécher, observe à l’œil nu ou à la loupe, puis classe le mélange.
            </p>
          </div>
          <div className="text-sm text-slate-600 tabular-nums shrink-0">
            <span>{completedCount} / {MIXTURE_SAMPLES.length} classés</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
            <span className="font-semibold text-slate-900">{correctCount} réussis</span>
          </div>
        </div>

        {/* Two-zone lab bench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Zone: Beaker Shelf & Magnifier Stage */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="text-sm font-semibold text-slate-900">
                  Paillasse d’observation ({selectedSample.name})
                </span>
                <div
                  role="group"
                  aria-label="Mode d'observation"
                  className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setZoomMode('macro')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      zoomMode === 'macro'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    À l’œil nu
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomMode('micro')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      zoomMode === 'micro'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Microscope className="w-3.5 h-3.5" aria-hidden="true" />
                    Zoom loupe
                  </button>
                </div>
              </div>

              {/* Observation Canvas */}
              <div className="relative rounded-lg bg-slate-50 border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-44 h-48 shrink-0 flex items-center justify-center">
                  <BeakerVisual sample={selectedSample} zoomMode={zoomMode} />
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {selectedSample.name}
                    </h3>
                    <p className="text-xs text-slate-500">{selectedSample.subtitle}</p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900 block mb-1">
                      {zoomMode === 'macro' ? 'Observation à l’œil nu :' : 'Observation à la loupe :'}
                    </span>
                    {zoomMode === 'macro'
                      ? selectedSample.macroObservation
                      : selectedSample.microObservation}
                  </div>
                </div>
              </div>
            </div>

            {/* Beaker Selector Shelf */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-3">
                Choisir un autre échantillon sur la paillasse :
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {MIXTURE_SAMPLES.map((sample) => {
                  const ans = answers[sample.id];
                  const isSel = sample.id === selectedSample.id;
                  const sampleRight = ans !== undefined && ans === sample.correctType;
                  const sampleWrong = ans !== undefined && ans !== sample.correctType;

                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setSelectedId(sample.id)}
                      className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-sky-50 border-sky-600 text-slate-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">{sample.name}</span>
                        {sampleRight && (
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-label="Correct" />
                        )}
                        {sampleWrong && (
                          <X className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-label="À revoir" />
                        )}
                      </div>
                      <span className="block text-[11px] text-slate-500 truncate mt-0.5">
                        {ans === undefined
                          ? 'Non classé'
                          : ans === 'homogene'
                            ? 'Classé homogène'
                            : 'Classé hétérogène'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Zone: Classification & Key Rule */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Classer cet échantillon
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  D’après ton observation, de quel type de mélange s’agit-il ?
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleClassify('homogene')}
                  className={`px-4 py-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    userChoice === 'homogene'
                      ? selectedSample.correctType === 'homogene'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                        : 'bg-amber-50 border-amber-600 text-amber-900'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  Mélange homogène
                </button>
                <button
                  type="button"
                  onClick={() => handleClassify('heterogene')}
                  className={`px-4 py-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    userChoice === 'heterogene'
                      ? selectedSample.correctType === 'heterogene'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                        : 'bg-amber-50 border-amber-600 text-amber-900'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  Mélange hétérogène
                </button>
              </div>

              {isAnswered ? (
                <div
                  role="status"
                  className={`p-4 rounded-lg border text-sm leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold mb-1">
                    {isCorrect ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>Exact !</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                        <span>Pas tout à fait, observe bien :</span>
                      </>
                    )}
                  </div>
                  <p>{selectedSample.explanation}</p>
                </div>
              ) : (
                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600">
                  Sélectionne une des deux réponses ci-dessus pour vérifier ton observation.
                </div>
              )}
            </div>

            {/* Concise 6ème definition comparison */}
            <div className="border-t border-slate-200 pt-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                La règle à retenir en 6ème
              </h4>
              <div className="grid grid-cols-1 gap-3 text-xs leading-relaxed">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-slate-900">Mélange homogène : </span>
                  <span className="text-slate-600">
                    On ne distingue pas ses différents constituants à l’œil nu (ex : eau salée, sirop).
                    La décantation et la filtration ne peuvent pas les séparer.
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-sky-50 border border-sky-200">
                  <span className="font-semibold text-sky-950">Mélange hétérogène : </span>
                  <span className="text-sky-900">
                    On distingue au moins deux constituants à l’œil nu (ex : eau boueuse, eau usée).
                    On peut les séparer par <strong>décantation</strong> et par <strong>filtration</strong>.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type BeakerPart = 'liquid' | 'top' | 'particles' | 'loupe';

function BeakerVisual({
  sample,
  zoomMode,
}: {
  sample: MixtureSample;
  zoomMode: 'macro' | 'micro';
}) {
  const [hoveredPart, setHoveredPart] = useState<BeakerPart | null>(null);

  const getTooltip = (part: BeakerPart): { title: string; text: string } => {
    if (part === 'loupe') {
      return {
        title: `Vue à la loupe · ${sample.name}`,
        text: sample.microObservation,
      };
    }
    if (part === 'top') {
      return sample.particleType === 'oil'
        ? {
            title: 'Couche d’huile',
            text: 'Liquide non miscible et moins dense que l’eau : il flotte au-dessus.',
          }
        : {
            title: 'Débris et graisses flottants',
            text: 'Constituants solides légers qui restent en surface.',
          };
    }
    if (part === 'particles') {
      return {
        title: 'Grains solides visibles',
        text: 'Particules non dissoutes qui restent visibles à l’œil nu (mélange hétérogène).',
      };
    }
    if (sample.particleType === 'dissolved') {
      return {
        title: 'Phase liquide uniforme',
        text: 'Les constituants sont entièrement dissous et répartis partout de façon invisible.',
      };
    }
    if (sample.particleType === 'oil') {
      return {
        title: 'Couche d’eau',
        text: 'Plus dense que l’huile, l’eau reste en dessous sans se mélanger.',
      };
    }
    return {
      title: 'Liquide trouble',
      text: 'L’eau contient des particules en suspension qu’il faudra séparer.',
    };
  };

  const tooltip = hoveredPart ? getTooltip(hoveredPart) : null;

  if (zoomMode === 'micro') {
    return (
      <div className="relative flex flex-col items-center">
        {tooltip && (
          <div
            role="tooltip"
            className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-20 w-56 rounded-lg bg-slate-900 text-white p-2.5 shadow-lg pointer-events-none"
          >
            <div className="text-[11px] font-semibold text-sky-300 mb-0.5">{tooltip.title}</div>
            <p className="text-[11px] text-slate-100 leading-snug">{tooltip.text}</p>
          </div>
        )}
        <svg
          viewBox="0 0 160 160"
          tabIndex={0}
          role="button"
          aria-label={`Vue à la loupe de ${sample.name} : survole ou clique pour afficher les détails`}
          onMouseEnter={() => setHoveredPart('loupe')}
          onMouseLeave={() => setHoveredPart(null)}
          onFocus={() => setHoveredPart('loupe')}
          onBlur={() => setHoveredPart(null)}
          onClick={() => setHoveredPart((prev) => (prev === 'loupe' ? null : 'loupe'))}
          className={`w-40 h-40 rounded-full border-2 bg-white shadow-inner cursor-pointer outline-none transition-colors ${
            hoveredPart === 'loupe' ? 'border-sky-600' : 'border-slate-300'
          }`}
        >
          <defs>
            <clipPath id={`loupe-clip-${sample.id}`}>
              <circle cx="80" cy="80" r="76" />
            </clipPath>
          </defs>
          <g clipPath={`url(#loupe-clip-${sample.id})`}>
            <rect
              x="0"
              y="0"
              width="160"
              height="160"
              fill={sample.liquidColor}
              fillOpacity={sample.liquidOpacity * 0.45}
            />
            {sample.particleType === 'dissolved' && (
              <>
                {[
                  [28, 34],
                  [58, 28],
                  [95, 40],
                  [128, 35],
                  [38, 68],
                  [76, 62],
                  [112, 72],
                  [25, 102],
                  [64, 98],
                  [102, 108],
                  [135, 96],
                  [48, 132],
                  [88, 130],
                  [122, 128],
                ].map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r="3"
                    fill={sample.id === 'eau-sirop' ? '#047857' : '#0284C7'}
                    fillOpacity="0.65"
                  />
                ))}
                <text
                  x="80"
                  y="148"
                  textAnchor="middle"
                  className="text-[9px] fill-slate-700 font-medium"
                >
                  Répartition uniforme
                </text>
              </>
            )}

            {sample.particleType === 'oil' && (
              <>
                <rect x="0" y="0" width="160" height="72" fill="#EAB308" fillOpacity="0.75" />
                <line x1="0" y1="72" x2="160" y2="72" stroke="#CA8A04" strokeWidth="2" />
                <circle cx="50" cy="94" r="6" fill="#EAB308" fillOpacity="0.7" />
                <circle cx="110" cy="86" r="4" fill="#EAB308" fillOpacity="0.7" />
                <text
                  x="80"
                  y="42"
                  textAnchor="middle"
                  className="text-[10px] fill-amber-950 font-semibold"
                >
                  Huile (non miscible)
                </text>
                <text
                  x="80"
                  y="122"
                  textAnchor="middle"
                  className="text-[10px] fill-sky-950 font-semibold"
                >
                  Eau
                </text>
              </>
            )}

            {(sample.particleType === 'mud' ||
              sample.particleType === 'sand' ||
              sample.particleType === 'wastewater') && (
              <>
                {[
                  [35, 42, 6],
                  [84, 52, 8],
                  [122, 46, 5],
                  [52, 85, 7],
                  [98, 92, 9],
                  [32, 118, 6],
                  [76, 124, 10],
                  [118, 116, 7],
                ].map(([cx, cy, r], idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={sample.particleType === 'sand' ? '#D97706' : '#574234'}
                    stroke="#451A03"
                    strokeWidth="1"
                  />
                ))}
                {sample.particleType === 'wastewater' && (
                  <>
                    <rect
                      x="30"
                      y="20"
                      width="24"
                      height="5"
                      rx="2"
                      fill="#4D7C0F"
                      transform="rotate(-12 30 20)"
                    />
                    <ellipse cx="105" cy="24" rx="14" ry="6" fill="#FACC15" fillOpacity="0.85" />
                  </>
                )}
                <text
                  x="80"
                  y="148"
                  textAnchor="middle"
                  className="text-[9px] fill-slate-800 font-medium"
                >
                  Grains solides visibles
                </text>
              </>
            )}
          </g>
        </svg>
        <span className="mt-1.5 text-[11px] text-slate-500 text-center">
          Survole la loupe pour lire
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center">
      {tooltip && (
        <div
          role="tooltip"
          className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-20 w-56 rounded-lg bg-slate-900 text-white p-2.5 shadow-lg pointer-events-none"
        >
          <div className="text-[11px] font-semibold text-sky-300 mb-0.5">{tooltip.title}</div>
          <p className="text-[11px] text-slate-100 leading-snug">{tooltip.text}</p>
        </div>
      )}
      <svg
        viewBox="0 0 140 170"
        className="w-36 h-44 overflow-visible"
        aria-label={`Bécher interactif de ${sample.name}`}
      >
        {/* Liquid body */}
        <g
          tabIndex={0}
          role="button"
          aria-label="Zone liquide du bécher"
          onMouseEnter={() => setHoveredPart('liquid')}
          onMouseLeave={() => setHoveredPart(null)}
          onFocus={() => setHoveredPart('liquid')}
          onBlur={() => setHoveredPart(null)}
          onClick={() => setHoveredPart((prev) => (prev === 'liquid' ? null : 'liquid'))}
          className="cursor-pointer outline-none"
        >
          <path
            d="M 28 52 L 28 142 Q 28 152 38 152 L 102 152 Q 112 152 112 142 L 112 52 Z"
            fill={sample.liquidColor}
            fillOpacity={sample.liquidOpacity}
            stroke={hoveredPart === 'liquid' ? '#0284C7' : 'transparent'}
            strokeWidth="2"
          />
        </g>

        {/* Top layer for oil or wastewater scum */}
        {sample.hasTopLayer && (
          <g
            tabIndex={0}
            role="button"
            aria-label="Couche supérieure flottante"
            onMouseEnter={() => setHoveredPart('top')}
            onMouseLeave={() => setHoveredPart(null)}
            onFocus={() => setHoveredPart('top')}
            onBlur={() => setHoveredPart(null)}
            onClick={() => setHoveredPart((prev) => (prev === 'top' ? null : 'top'))}
            className="cursor-pointer outline-none"
          >
            <rect
              x="28"
              y="52"
              width="84"
              height="20"
              fill={sample.topLayerColor}
              fillOpacity="0.88"
              stroke={hoveredPart === 'top' ? '#0284C7' : 'transparent'}
              strokeWidth="2"
            />
          </g>
        )}

        {/* Solid grains for sand / mud / wastewater */}
        {sample.particleType === 'sand' && (
          <g
            tabIndex={0}
            role="button"
            aria-label="Grains de sable"
            onMouseEnter={() => setHoveredPart('particles')}
            onMouseLeave={() => setHoveredPart(null)}
            onFocus={() => setHoveredPart('particles')}
            onBlur={() => setHoveredPart(null)}
            onClick={() => setHoveredPart((prev) => (prev === 'particles' ? null : 'particles'))}
            className="cursor-pointer outline-none"
            fill="#B45309"
          >
            <path
              d="M 30 138 Q 70 130 110 139 L 110 148 Q 70 152 30 148 Z"
              fill="#D97706"
              stroke={hoveredPart === 'particles' ? '#0284C7' : 'transparent'}
              strokeWidth="1.5"
            />
            <circle cx="45" cy="116" r="2.2" />
            <circle cx="88" cy="124" r="2" />
            <circle cx="65" cy="108" r="1.8" />
          </g>
        )}

        {(sample.particleType === 'mud' || sample.particleType === 'wastewater') && (
          <g
            tabIndex={0}
            role="button"
            aria-label="Particules solides en suspension"
            onMouseEnter={() => setHoveredPart('particles')}
            onMouseLeave={() => setHoveredPart(null)}
            onFocus={() => setHoveredPart('particles')}
            onBlur={() => setHoveredPart(null)}
            onClick={() => setHoveredPart((prev) => (prev === 'particles' ? null : 'particles'))}
            className="cursor-pointer outline-none"
            fill="#451A03"
            fillOpacity="0.75"
          >
            <rect
              x="34"
              y="72"
              width="72"
              height="74"
              rx="4"
              fill="transparent"
              stroke={hoveredPart === 'particles' ? '#0284C7' : 'transparent'}
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <circle cx="44" cy="82" r="2.5" />
            <circle cx="72" cy="96" r="3" />
            <circle cx="96" cy="78" r="2.2" />
            <circle cx="56" cy="118" r="3.2" />
            <circle cx="84" cy="126" r="2.6" />
            <circle cx="42" cy="136" r="2.8" />
            <circle cx="94" cy="138" r="3.2" />
            {sample.particleType === 'wastewater' && (
              <>
                <rect x="42" y="57" width="16" height="3.5" rx="1.5" fill="#3F6212" />
                <rect x="78" y="61" width="14" height="3" rx="1.5" fill="#713F12" />
              </>
            )}
          </g>
        )}

        {/* Beaker Glass Outline */}
        <path
          d="M 22 26 L 28 34 L 28 142 Q 28 152 38 152 L 102 152 Q 112 152 112 142 L 112 34 L 118 26"
          fill="none"
          stroke="#334155"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none"
        />
        {/* Graduation lines */}
        <line x1="34" y1="75" x2="46" y2="75" stroke="#475569" strokeWidth="1.5" className="pointer-events-none" />
        <line x1="34" y1="100" x2="43" y2="100" stroke="#475569" strokeWidth="1.5" className="pointer-events-none" />
        <line x1="34" y1="125" x2="46" y2="125" stroke="#475569" strokeWidth="1.5" className="pointer-events-none" />
      </svg>
      <span className="mt-1 text-[11px] text-slate-500 text-center">
        Survole le bécher pour observer
      </span>
    </div>
  );
}
