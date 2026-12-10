import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';

interface DiagramLabelingSectionProps {
  resetKey: number;
}

interface LabelSlot {
  id: string;
  numberLabel: string;
  correctWordId: string;
  /** Position of the slot box in percentage inside the diagram wrapper */
  boxTopPct: number;
  boxLeftPct: number;
  /** SVG anchor point where the leader line starts */
  targetX: number;
  targetY: number;
  /** SVG line end near the slot box */
  lineEndX: number;
  lineEndY: number;
}

interface WordItem {
  id: string;
  label: string;
}

const DECANT_WORDS: WordItem[] = [
  { id: 'depot', label: 'Le dépôt' },
  { id: 'becher', label: 'Le bécher' },
  { id: 'flottants', label: 'Les flottants' },
  { id: 'surnageant', label: 'Le surnageant' },
];

const DECANT_SLOTS: LabelSlot[] = [
  {
    id: 'dec-1',
    numberLabel: '1',
    correctWordId: 'flottants',
    boxTopPct: 15,
    boxLeftPct: 60,
    targetX: 150,
    targetY: 49,
    lineEndX: 192,
    lineEndY: 36,
  },
  {
    id: 'dec-2',
    numberLabel: '2',
    correctWordId: 'surnageant',
    boxTopPct: 40,
    boxLeftPct: 60,
    targetX: 150,
    targetY: 112,
    lineEndX: 192,
    lineEndY: 96,
  },
  {
    id: 'dec-3',
    numberLabel: '3',
    correctWordId: 'depot',
    boxTopPct: 65,
    boxLeftPct: 60,
    targetX: 148,
    targetY: 180,
    lineEndX: 192,
    lineEndY: 156,
  },
  {
    id: 'dec-4',
    numberLabel: '4',
    correctWordId: 'becher',
    boxTopPct: 85,
    boxLeftPct: 60,
    targetX: 164,
    targetY: 192,
    lineEndX: 192,
    lineEndY: 204,
  },
];

const FILTRATION_WORDS: WordItem[] = [
  { id: 'filtrat', label: 'Le filtrat' },
  { id: 'entonnoir', label: 'L’entonnoir' },
  { id: 'residu', label: 'Le résidu' },
  { id: 'erlenmeyer', label: 'L’erlenmeyer' },
  { id: 'filtre', label: 'Le filtre' },
];

const FILTRATION_SLOTS: LabelSlot[] = [
  {
    id: 'fil-1',
    numberLabel: '1',
    correctWordId: 'entonnoir',
    boxTopPct: 13,
    boxLeftPct: 58,
    targetX: 134,
    targetY: 38,
    lineEndX: 185,
    lineEndY: 31,
  },
  {
    id: 'fil-2',
    numberLabel: '2',
    correctWordId: 'filtre',
    boxTopPct: 31,
    boxLeftPct: 58,
    targetX: 116,
    targetY: 54,
    lineEndX: 185,
    lineEndY: 74,
  },
  {
    id: 'fil-3',
    numberLabel: '3',
    correctWordId: 'residu',
    boxTopPct: 49,
    boxLeftPct: 58,
    targetX: 94,
    targetY: 74,
    lineEndX: 185,
    lineEndY: 118,
  },
  {
    id: 'fil-4',
    numberLabel: '4',
    correctWordId: 'erlenmeyer',
    boxTopPct: 67.5,
    boxLeftPct: 58,
    targetX: 126,
    targetY: 178,
    lineEndX: 185,
    lineEndY: 162,
  },
  {
    id: 'fil-5',
    numberLabel: '5',
    correctWordId: 'filtrat',
    boxTopPct: 85,
    boxLeftPct: 58,
    targetX: 102,
    targetY: 202,
    lineEndX: 185,
    lineEndY: 204,
  },
];

export function DiagramLabelingSection({ resetKey }: DiagramLabelingSectionProps) {
  const [decantPlaced, setDecantPlaced] = useState<Record<string, string>>({});
  const [decantSelectedWord, setDecantSelectedWord] = useState<string | null>(null);
  const [decantChecked, setDecantChecked] = useState(false);

  const [filtrationPlaced, setFiltrationPlaced] = useState<Record<string, string>>({});
  const [filtrationSelectedWord, setFiltrationSelectedWord] = useState<string | null>(null);
  const [filtrationChecked, setFiltrationChecked] = useState(false);

  const [lastReset, setLastReset] = useState(resetKey);
  if (resetKey !== lastReset) {
    setLastReset(resetKey);
    setDecantPlaced({});
    setDecantSelectedWord(null);
    setDecantChecked(false);
    setFiltrationPlaced({});
    setFiltrationSelectedWord(null);
    setFiltrationChecked(false);
  }

  return (
    <section id="schemas" className="scroll-mt-20 py-14 bg-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-sky-700 mb-2">
            Synthèse visuelle · S’entraîner à légender
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
            Schémas à légender avec les mots clés
          </h2>
          <p className="mt-2 text-base text-slate-600 leading-relaxed">
            Clique sur un mot clé puis sur l’étiquette correspondante du schéma (ou glisse-le
            directement dedans), puis vérifie tes réponses.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 1: Decantation Labeling */}
          <LabelingCard
            title="Schéma 1 : La décantation (avant / après)"
            subtitle="Observe le mélange avant puis après le repos, et replace les 4 mots clés."
            words={DECANT_WORDS}
            slots={DECANT_SLOTS}
            placed={decantPlaced}
            selectedWord={decantSelectedWord}
            checked={decantChecked}
            onSelectWord={setDecantSelectedWord}
            onPlaceWord={(slotId, wordId) => {
              setDecantChecked(false);
              setDecantPlaced((prev) => {
                const next = { ...prev };
                // Remove word from any previous slot so each word is used once
                for (const key of Object.keys(next)) {
                  if (next[key] === wordId) delete next[key];
                }
                next[slotId] = wordId;
                return next;
              });
              setDecantSelectedWord(null);
            }}
            onClearSlot={(slotId) => {
              setDecantChecked(false);
              setDecantPlaced((prev) => {
                const next = { ...prev };
                delete next[slotId];
                return next;
              });
            }}
            onCheck={() => setDecantChecked(true)}
            onReset={() => {
              setDecantPlaced({});
              setDecantSelectedWord(null);
              setDecantChecked(false);
            }}
            renderSvg={(slots) => (
              <svg
                viewBox="0 0 320 240"
                className="w-full h-full"
                aria-label="Schéma avant et après décantation à légender"
              >
                <defs>
                  <marker
                    id="decant-arrow"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M 0 0 L 6 3 L 0 6 Z" fill="#0284C7" />
                  </marker>
                </defs>

                {/* BEAKER 1: AVANT LA DÉCANTATION */}
                <path
                  d="M 12 42 L 12 190 Q 12 200 22 200 L 62 200 Q 72 200 72 190 L 72 42 Z"
                  fill="#926239"
                  fillOpacity="0.62"
                />
                {/* Mixed particles everywhere */}
                <circle cx="24" cy="64" r="2.8" fill="#574234" />
                <circle cx="52" cy="78" r="3" fill="#B45309" />
                <circle cx="36" cy="96" r="2.5" fill="#451A03" />
                <circle cx="58" cy="118" r="3.2" fill="#574234" />
                <circle cx="22" cy="136" r="3" fill="#B45309" />
                <circle cx="46" cy="152" r="2.6" fill="#451A03" />
                <circle cx="30" cy="176" r="3.2" fill="#B45309" />
                <circle cx="58" cy="184" r="2.8" fill="#574234" />
                <rect x="26" y="54" width="14" height="3.5" rx="1.5" fill="#3F6212" />
                <rect x="44" y="106" width="12" height="3.5" rx="1.5" fill="#4D7C0F" />
                {/* Beaker 1 glass outline */}
                <path
                  d="M 6 24 L 12 32 L 12 190 Q 12 200 22 200 L 62 200 Q 72 200 72 190 L 72 32 L 78 24"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="42"
                  y="220"
                  textAnchor="middle"
                  className="text-[11px] fill-slate-700 font-semibold"
                >
                  Avant
                </text>

                {/* Arrow between Avant and Après */}
                <text
                  x="88"
                  y="112"
                  textAnchor="middle"
                  className="text-[9px] fill-sky-800 font-medium"
                >
                  Repos
                </text>
                <line
                  x1="78"
                  y1="120"
                  x2="98"
                  y2="120"
                  stroke="#0284C7"
                  strokeWidth="2"
                  markerEnd="url(#decant-arrow)"
                />

                {/* BEAKER 2: APRÈS LA DÉCANTATION */}
                {/* Liquid middle layer (surnageant) */}
                <path
                  d="M 104 42 L 104 190 Q 104 200 114 200 L 154 200 Q 164 200 164 190 L 164 42 Z"
                  fill="#BAE6FD"
                  fillOpacity="0.7"
                />
                {/* Top floating layer */}
                <rect x="104" y="42" width="60" height="14" fill="#A3E635" fillOpacity="0.72" />
                <rect x="112" y="47" width="14" height="3.5" rx="1.5" fill="#3F6212" />
                <rect x="136" y="46" width="12" height="3.5" rx="1.5" fill="#4D7C0F" />

                {/* Bottom deposit */}
                <path
                  d="M 104 166 Q 134 158 164 166 L 164 190 Q 164 200 154 200 L 114 200 Q 104 200 104 190 Z"
                  fill="#785A3C"
                  fillOpacity="0.88"
                />
                <circle cx="118" cy="184" r="2.8" fill="#B45309" />
                <circle cx="136" cy="180" r="3" fill="#92400E" />
                <circle cx="150" cy="186" r="2.6" fill="#B45309" />

                {/* Beaker 2 glass outline */}
                <path
                  d="M 98 24 L 104 32 L 104 190 Q 104 200 114 200 L 154 200 Q 164 200 164 190 L 164 32 L 170 24"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="134"
                  y="220"
                  textAnchor="middle"
                  className="text-[11px] fill-slate-700 font-semibold"
                >
                  Après
                </text>

                {/* Leader lines */}
                {slots.map((slot) => (
                  <g key={slot.id}>
                    <line
                      x1={slot.targetX}
                      y1={slot.targetY}
                      x2={slot.lineEndX}
                      y2={slot.lineEndY}
                      stroke="#64748B"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                    />
                    <circle cx={slot.targetX} cy={slot.targetY} r="3" fill="#0284C7" />
                  </g>
                ))}
              </svg>
            )}
          />

          {/* Card 2: Filtration Labeling */}
          <LabelingCard
            title="Schéma 2 : La filtration"
            subtitle="Replace les 5 mots clés sur le montage expérimental."
            words={FILTRATION_WORDS}
            slots={FILTRATION_SLOTS}
            placed={filtrationPlaced}
            selectedWord={filtrationSelectedWord}
            checked={filtrationChecked}
            onSelectWord={setFiltrationSelectedWord}
            onPlaceWord={(slotId, wordId) => {
              setFiltrationChecked(false);
              setFiltrationPlaced((prev) => {
                const next = { ...prev };
                for (const key of Object.keys(next)) {
                  if (next[key] === wordId) delete next[key];
                }
                next[slotId] = wordId;
                return next;
              });
              setFiltrationSelectedWord(null);
            }}
            onClearSlot={(slotId) => {
              setFiltrationChecked(false);
              setFiltrationPlaced((prev) => {
                const next = { ...prev };
                delete next[slotId];
                return next;
              });
            }}
            onCheck={() => setFiltrationChecked(true)}
            onReset={() => {
              setFiltrationPlaced({});
              setFiltrationSelectedWord(null);
              setFiltrationChecked(false);
            }}
            renderSvg={(slots) => (
              <svg
                viewBox="0 0 320 240"
                className="w-full h-full"
                aria-label="Schéma de filtration à légender"
              >
                <defs>
                  <clipPath id="labeling-erlenmeyer-clip">
                    <path d="M 80 128 L 46 206 Q 42 218 56 218 L 128 218 Q 142 218 138 206 L 104 128 Z" />
                  </clipPath>
                </defs>

                {/* Funnel */}
                <path
                  d="M 44 28 L 140 28 L 100 96 L 100 128 L 84 128 L 84 96 Z"
                  fill="#F8FAFC"
                  stroke="#334155"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />

                {/* Filter paper inside funnel */}
                <polygon
                  points="52,32 132,32 92,92"
                  fill="#FFFFFF"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />

                {/* Residue on filter */}
                <path d="M 74 62 Q 92 74 110 62 L 92 88 Z" fill="#785A3C" fillOpacity="0.85" />
                <circle cx="86" cy="68" r="2.8" fill="#451A03" />
                <circle cx="96" cy="70" r="3" fill="#B45309" />
                <circle cx="91" cy="62" r="2.4" fill="#3F6212" />

                {/* Filtrate inside Erlenmeyer */}
                <g clipPath="url(#labeling-erlenmeyer-clip)">
                  <rect x="40" y="182" width="106" height="40" fill="#BAE6FD" fillOpacity="0.85" />
                </g>

                {/* Erlenmeyer outline */}
                <path
                  d="M 80 116 L 80 132 L 46 206 Q 42 218 56 218 L 128 218 Q 142 218 138 206 L 104 132 L 104 116"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />

                {/* Leader lines */}
                {slots.map((slot) => (
                  <g key={slot.id}>
                    <line
                      x1={slot.targetX}
                      y1={slot.targetY}
                      x2={slot.lineEndX}
                      y2={slot.lineEndY}
                      stroke="#64748B"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                    />
                    <circle cx={slot.targetX} cy={slot.targetY} r="3" fill="#0284C7" />
                  </g>
                ))}
              </svg>
            )}
          />
        </div>
      </div>
    </section>
  );
}

interface LabelingCardProps {
  title: string;
  subtitle: string;
  words: WordItem[];
  slots: LabelSlot[];
  placed: Record<string, string>;
  selectedWord: string | null;
  checked: boolean;
  onSelectWord: (wordId: string | null) => void;
  onPlaceWord: (slotId: string, wordId: string) => void;
  onClearSlot: (slotId: string) => void;
  onCheck: () => void;
  onReset: () => void;
  renderSvg: (slots: LabelSlot[]) => React.ReactNode;
}

function LabelingCard({
  title,
  subtitle,
  words,
  slots,
  placed,
  selectedWord,
  checked,
  onSelectWord,
  onPlaceWord,
  onClearSlot,
  onCheck,
  onReset,
  renderSvg,
}: LabelingCardProps) {
  const usedWordIds = new Set(Object.values(placed));
  const placedCount = Object.keys(placed).length;
  const correctCount = slots.filter((s) => placed[s.id] === s.correctWordId).length;
  const allCorrect = checked && correctCount === slots.length;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-600 mt-1">{subtitle}</p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
            {placedCount} / {slots.length}
          </span>
        </div>

        {/* Word bank */}
        <div className="mt-4">
          <span className="block text-[11px] font-medium text-slate-600 mb-2">
            Mots clés à placer :
          </span>
          <div className="flex flex-wrap gap-2">
            {words.map((word) => {
              const isUsed = usedWordIds.has(word.id);
              const isSelected = selectedWord === word.id;
              return (
                <button
                  key={word.id}
                  type="button"
                  draggable={!isUsed}
                  disabled={isUsed}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', word.id);
                    onSelectWord(word.id);
                  }}
                  onClick={() => onSelectWord(isSelected ? null : word.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    isUsed
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : isSelected
                        ? 'bg-sky-700 border-sky-700 text-white cursor-pointer'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-sky-50 hover:border-sky-400 cursor-pointer'
                  }`}
                >
                  {word.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Diagram Stage */}
      <div className="relative bg-white border border-slate-200 rounded-lg p-3 aspect-[4/3] w-full">
        {renderSvg(slots)}

        {/* Overlaid Label Slots */}
        {slots.map((slot) => {
          const wordId = placed[slot.id];
          const wordObj = words.find((w) => w.id === wordId);
          const isSlotCorrect = checked && wordId === slot.correctWordId;
          const isSlotWrong = checked && wordId !== undefined && wordId !== slot.correctWordId;
          const isSlotMissing = checked && wordId === undefined;

          return (
            <button
              key={slot.id}
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain') || selectedWord;
                if (droppedId) onPlaceWord(slot.id, droppedId);
              }}
              onClick={() => {
                if (selectedWord) {
                  onPlaceWord(slot.id, selectedWord);
                } else if (wordId) {
                  onClearSlot(slot.id);
                }
              }}
              style={{
                top: `${slot.boxTopPct}%`,
                left: `${slot.boxLeftPct}%`,
              }}
              aria-label={`Emplacement ${slot.numberLabel}${wordObj ? ` : ${wordObj.label}` : ''}`}
              className={`absolute -translate-y-1/2 w-[37.5%] px-2.5 py-1.5 rounded-lg border text-left text-xs font-medium transition-colors flex items-center justify-between gap-1.5 cursor-pointer ${
                isSlotCorrect
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                  : isSlotWrong || isSlotMissing
                    ? 'bg-amber-50 border-amber-600 text-amber-950'
                    : wordObj
                      ? 'bg-sky-50 border-sky-600 text-slate-900 hover:bg-sky-100'
                      : selectedWord
                        ? 'bg-sky-50/70 border-dashed border-sky-600 text-sky-800 hover:bg-sky-100'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-500 hover:border-slate-400'
              }`}
            >
              <span className="truncate">
                {wordObj ? wordObj.label : `${slot.numberLabel}. À légender`}
              </span>
              {isSlotCorrect && (
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
              )}
              {(isSlotWrong || isSlotMissing) && (
                <X className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback & Actions */}
      <div className="space-y-3 pt-1">
        {checked && (
          <div
            role="status"
            className={`px-3.5 py-2.5 rounded-lg border text-xs leading-relaxed ${
              allCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            {allCorrect
              ? 'Bravo ! Toutes les légendes de ce schéma sont exactes.'
              : `${correctCount} / ${slots.length} légendes exactes. Clique sur une case orange pour la corriger.`}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCheck}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            Vérifier mes légendes
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}
