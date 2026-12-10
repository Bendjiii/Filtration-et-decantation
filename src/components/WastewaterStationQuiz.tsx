import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { WASTEWATER_STAGES } from '../data/mixturesData';

interface WastewaterStationQuizProps {
  resetKey: number;
}

export function WastewaterStationQuiz({ resetKey }: WastewaterStationQuizProps) {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [hoveredStageIndex, setHoveredStageIndex] = useState<number | null>(null);

  const [lastReset, setLastReset] = useState(resetKey);
  if (resetKey !== lastReset) {
    setLastReset(resetKey);
    setActiveStageIndex(0);
    setHoveredStageIndex(null);
  }

  const activeStage = WASTEWATER_STAGES[activeStageIndex];

  return (
    <section id="station" className="scroll-mt-20 py-14 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-sky-700 mb-2">
            04. Application réelle · Dans une station d’épuration
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            Le parcours des eaux usées étape par étape
          </h2>
          <p className="mt-2 text-base text-slate-600 leading-relaxed">
            Pour nettoyer l’eau des maisons avant de la rendre à la rivière, les stations
            d’épuration enchaînent filtration grossière, décantation et filtration fine dans un ordre
            précis. Survole ou clique sur chaque étape pour l’explorer.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-6">
          {/* Step selector strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {WASTEWATER_STAGES.map((stage, idx) => {
              const isActive = idx === activeStageIndex;
              const isHovered = idx === hoveredStageIndex;
              return (
                <div key={stage.id} className="relative">
                  {isHovered && (
                    <div
                      role="tooltip"
                      className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-20 w-60 rounded-lg bg-slate-900 text-white p-2.5 shadow-lg pointer-events-none"
                    >
                      <div className="text-[11px] font-semibold text-sky-300 mb-0.5">
                        {stage.technique}
                      </div>
                      <p className="text-[11px] text-slate-100 leading-snug">
                        Retire : {stage.removedConstituents}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveStageIndex(idx)}
                    onMouseEnter={() => setHoveredStageIndex(idx)}
                    onMouseLeave={() => setHoveredStageIndex(null)}
                    onFocus={() => setHoveredStageIndex(idx)}
                    onBlur={() => setHoveredStageIndex(null)}
                    className={`w-full h-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white border-sky-600 shadow-sm'
                        : 'bg-white/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-1">
                      <span>Étape {stage.stepNumber}</span>
                      <span className="tabular-nums">{stage.waterClarityPercent}% claire</span>
                    </div>
                    <div className="font-display text-sm font-semibold text-slate-900">
                      {stage.title}
                    </div>
                    <div className="text-xs text-sky-800 mt-1">{stage.technique}</div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Active stage detail */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <div className="text-xs font-mono text-slate-500">
                Étape {activeStage.stepNumber} · {activeStage.technique}
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                {activeStage.title}
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{activeStage.summary}</p>
              <p className="text-xs text-slate-600">
                <span className="font-semibold text-slate-900">Constituants retirés : </span>
                {activeStage.removedConstituents}
              </p>
            </div>

            <div className="md:col-span-4 flex flex-col items-start md:items-end justify-between gap-4 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
              <div className="w-full">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
                  <span>Clarté de l’eau</span>
                  <span className="font-semibold text-slate-900">
                    {activeStage.waterClarityPercent}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-sky-600 transition-transform duration-300 origin-left"
                    style={{
                      transform: `scaleX(${activeStage.waterClarityPercent / 100})`,
                    }}
                  />
                </div>
              </div>

              {activeStageIndex < WASTEWATER_STAGES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveStageIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Étape suivante
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveStageIndex(0)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Revoir depuis le début
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
