import { useEffect, useState } from 'react';
import { ArrowDown, Maximize2, Minimize2 } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { MixturesModule } from './components/MixturesModule';
import { GlossarySection } from './components/GlossarySection';
import { DecantationLab } from './components/DecantationLab';
import { FiltrationLab } from './components/FiltrationLab';
import { WastewaterStationQuiz } from './components/WastewaterStationQuiz';
import { DiagramLabelingSection } from './components/DiagramLabelingSection';

type SchemaStepId = 'eau-usee' | 'decantation' | 'filtration';

interface SchemaTooltipInfo {
  id: SchemaStepId;
  title: string;
  description: string;
  alignClass: string;
}

const SCHEMA_TOOLTIPS: Record<SchemaStepId, SchemaTooltipInfo> = {
  'eau-usee': {
    id: 'eau-usee',
    title: '1. Eau usée (mélange hétérogène)',
    description:
      'Contient du sable, de la boue et des débris visibles à l’œil nu qu’il faut séparer étape par étape.',
    alignClass: 'left-0',
  },
  decantation: {
    id: 'decantation',
    title: '2. Décantation (par gravité)',
    description:
      'Au repos, les éléments les plus lourds (sable, boues) tombent au fond et les graisses flottent en surface.',
    alignClass: 'left-1/2 -translate-x-1/2',
  },
  filtration: {
    id: 'filtration',
    title: '3. Filtration (filtrat limpide)',
    description:
      'Le filtre retient les dernières particules solides (résidu) et laisse passer l’eau claire (filtrat).',
    alignClass: 'right-0',
  },
};

export default function App() {
  const [resetKey, setResetKey] = useState(0);
  const [hoveredStep, setHoveredStep] = useState<SchemaStepId | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      if (document.fullscreenElement) {
        setFullscreenError(null);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleResetAll = () => {
    setResetKey((prev) => prev + 1);
  };

  const handleToggleFullscreen = async () => {
    setFullscreenError(null);
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else {
          setFullscreenError('Le mode plein écran n’est pas pris en charge par ce navigateur.');
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      setFullscreenError(
        'Le plein écran est bloqué dans cet aperçu. Ouvre l’application dans un nouvel onglet ou appuie sur F11.'
      );
    }
  };

  const activeTooltip = hoveredStep ? SCHEMA_TOOLTIPS[hoveredStep] : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar onResetAll={handleResetAll} />

      <main className="flex-1">
        {/* Hero Overview */}
        <section id="accueil" className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Physique-Chimie · Niveau 6ème</span>
                <span aria-hidden="true">·</span>
                <span>La matière et les mélanges</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] max-w-2xl">
                Comment nettoyer les eaux usées par décantation et filtration ?
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Manipule des béchers, observe la différence entre un mélange homogène et un mélange
                hétérogène, puis teste comment séparer la terre, le sable et les débris de l’eau.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#melanges"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap"
                >
                  Commencer le laboratoire
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#decantation"
                  className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Aller à la décantation
                </a>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-4 h-4" aria-hidden="true" />
                      Quitter le plein écran
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      Mode plein écran
                    </>
                  )}
                </button>
              </div>

              {fullscreenError && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 max-w-lg">
                  {fullscreenError}
                </p>
              )}
            </div>

            {/* Clean Scientific Visual Overview Card with Interactive Tooltips */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Schéma de principe : séparer un mélange hétérogène
                </span>
              </div>

              <div className="relative">
                {activeTooltip && (
                  <div
                    role="tooltip"
                    className={`absolute -top-2 -translate-y-full z-20 w-64 rounded-lg bg-slate-900 text-white p-3 shadow-lg pointer-events-none ${activeTooltip.alignClass}`}
                  >
                    <div className="text-xs font-semibold text-sky-300 mb-1">
                      {activeTooltip.title}
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed">
                      {activeTooltip.description}
                    </p>
                  </div>
                )}

                <svg
                  viewBox="0 0 340 200"
                  className="w-full h-auto overflow-visible"
                  aria-label="Schéma interactif résumant le passage de l'eau usée à la décantation puis à la filtration"
                >
                  {/* Step 1: Dirty Water */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Eau usée : survole ou sélectionne pour lire l'explication"
                    onMouseEnter={() => setHoveredStep('eau-usee')}
                    onMouseLeave={() => setHoveredStep(null)}
                    onFocus={() => setHoveredStep('eau-usee')}
                    onBlur={() => setHoveredStep(null)}
                    onClick={() =>
                      setHoveredStep((prev) => (prev === 'eau-usee' ? null : 'eau-usee'))
                    }
                    className="cursor-pointer outline-none"
                  >
                    <rect
                      x="8"
                      y="24"
                      width="92"
                      height="164"
                      rx="8"
                      fill={hoveredStep === 'eau-usee' ? '#E0F2FE' : 'transparent'}
                      fillOpacity={hoveredStep === 'eau-usee' ? 0.55 : 0}
                      stroke={hoveredStep === 'eau-usee' ? '#0284C7' : 'transparent'}
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <rect
                      x="14"
                      y="34"
                      width="80"
                      height="106"
                      rx="6"
                      fill="#926239"
                      fillOpacity="0.24"
                      stroke={hoveredStep === 'eau-usee' ? '#0284C7' : '#334155'}
                      strokeWidth="2"
                    />
                    <circle cx="38" cy="72" r="4" fill="#574234" />
                    <circle cx="62" cy="96" r="5" fill="#B45309" />
                    <circle cx="48" cy="118" r="3.5" fill="#574234" />
                    <rect x="26" y="42" width="22" height="4" rx="2" fill="#4D7C0F" />
                    <text
                      x="54"
                      y="162"
                      textAnchor="middle"
                      className="text-[11px] fill-slate-800 font-semibold"
                    >
                      Eau usée
                    </text>
                    <text x="54" y="177" textAnchor="middle" className="text-[10px] fill-slate-500">
                      Hétérogène
                    </text>
                  </g>

                  {/* Arrow 1 */}
                  <path
                    d="M 102 86 L 124 86"
                    stroke="#0284C7"
                    strokeWidth="2"
                    markerEnd="url(#arrowHead)"
                  />

                  {/* Step 2: Decantation */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Décantation : survole ou sélectionne pour lire l'explication"
                    onMouseEnter={() => setHoveredStep('decantation')}
                    onMouseLeave={() => setHoveredStep(null)}
                    onFocus={() => setHoveredStep('decantation')}
                    onBlur={() => setHoveredStep(null)}
                    onClick={() =>
                      setHoveredStep((prev) => (prev === 'decantation' ? null : 'decantation'))
                    }
                    className="cursor-pointer outline-none"
                  >
                    <rect
                      x="126"
                      y="24"
                      width="92"
                      height="164"
                      rx="8"
                      fill={hoveredStep === 'decantation' ? '#E0F2FE' : 'transparent'}
                      fillOpacity={hoveredStep === 'decantation' ? 0.55 : 0}
                      stroke={hoveredStep === 'decantation' ? '#0284C7' : 'transparent'}
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <rect
                      x="132"
                      y="34"
                      width="80"
                      height="106"
                      rx="6"
                      fill="#38BDF8"
                      fillOpacity="0.22"
                      stroke={hoveredStep === 'decantation' ? '#0284C7' : '#334155'}
                      strokeWidth="2"
                    />
                    <path
                      d="M 133 122 Q 172 114 211 122 L 211 139 L 133 139 Z"
                      fill="#785A3C"
                      fillOpacity="0.85"
                    />
                    <rect x="140" y="38" width="64" height="8" rx="2" fill="#A3E635" fillOpacity="0.55" />
                    <text
                      x="172"
                      y="162"
                      textAnchor="middle"
                      className="text-[11px] fill-slate-800 font-semibold"
                    >
                      Décantation
                    </text>
                    <text x="172" y="177" textAnchor="middle" className="text-[10px] fill-slate-500">
                      Par gravité
                    </text>
                  </g>

                  {/* Arrow 2 */}
                  <path
                    d="M 220 86 L 242 86"
                    stroke="#0284C7"
                    strokeWidth="2"
                    markerEnd="url(#arrowHead)"
                  />

                  {/* Step 3: Filtration */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label="Filtration : survole ou sélectionne pour lire l'explication"
                    onMouseEnter={() => setHoveredStep('filtration')}
                    onMouseLeave={() => setHoveredStep(null)}
                    onFocus={() => setHoveredStep('filtration')}
                    onBlur={() => setHoveredStep(null)}
                    onClick={() =>
                      setHoveredStep((prev) => (prev === 'filtration' ? null : 'filtration'))
                    }
                    className="cursor-pointer outline-none"
                  >
                    <rect
                      x="244"
                      y="24"
                      width="90"
                      height="164"
                      rx="8"
                      fill={hoveredStep === 'filtration' ? '#E0F2FE' : 'transparent'}
                      fillOpacity={hoveredStep === 'filtration' ? 0.55 : 0}
                      stroke={hoveredStep === 'filtration' ? '#0284C7' : 'transparent'}
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <polygon
                      points="250,36 326,36 296,86 280,86"
                      fill="#F8FAFC"
                      stroke={hoveredStep === 'filtration' ? '#0284C7' : '#334155'}
                      strokeWidth="2"
                    />
                    <line
                      x1="264"
                      y1="58"
                      x2="312"
                      y2="58"
                      stroke="#64748B"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                    <rect
                      x="258"
                      y="96"
                      width="60"
                      height="44"
                      rx="6"
                      fill="#BAE6FD"
                      fillOpacity="0.85"
                      stroke={hoveredStep === 'filtration' ? '#0284C7' : '#334155'}
                      strokeWidth="2"
                    />
                    <text
                      x="288"
                      y="162"
                      textAnchor="middle"
                      className="text-[11px] fill-slate-800 font-semibold"
                    >
                      Filtration
                    </text>
                    <text x="288" y="177" textAnchor="middle" className="text-[10px] fill-slate-500">
                      Filtrat limpide
                    </text>
                  </g>

                  <defs>
                    <marker
                      id="arrowHead"
                      markerWidth="6"
                      markerHeight="6"
                      refX="5"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M 0 0 L 6 3 L 0 6 Z" fill="#0284C7" />
                    </marker>
                  </defs>
                </svg>
              </div>

              <p className="text-xs text-slate-500">
                Survole ou clique sur une étape du schéma pour afficher son rôle.
              </p>
            </div>
          </div>
        </section>

        <MixturesModule resetKey={resetKey} />
        <DecantationLab resetKey={resetKey} />
        <FiltrationLab resetKey={resetKey} />
        <WastewaterStationQuiz resetKey={resetKey} />
        <GlossarySection />
        <DiagramLabelingSection resetKey={resetKey} />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Application réalisée à des fins éducatives avec Google AI Studio (modèle Gemini).
            Conception et développement : Benjamin Marchetti.
          </span>
          <a
            href="#accueil"
            className="hover:text-slate-800 hover:underline whitespace-nowrap shrink-0"
          >
            Revenir en haut de la page
          </a>
        </div>
      </footer>
    </div>
  );
}
