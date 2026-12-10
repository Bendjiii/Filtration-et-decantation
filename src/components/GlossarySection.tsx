import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  example: string;
}

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'homogene',
    term: 'Mélange homogène',
    definition:
      'Mélange dans lequel on ne distingue pas les différents constituants à l’œil nu : on ne voit qu’une seule phase uniforme.',
    example: 'Exemple : l’eau salée ou l’eau avec du sirop.',
  },
  {
    id: 'heterogene',
    term: 'Mélange hétérogène',
    definition:
      'Mélange dans lequel on peut distinguer au moins deux constituants différents à l’œil nu (grains solides ou liquides séparés).',
    example: 'Exemple : l’eau boueuse, les eaux usées ou l’eau avec de l’huile.',
  },
  {
    id: 'decantation',
    term: 'Décantation',
    definition:
      'Technique de séparation qui consiste à laisser reposer un mélange hétérogène : sous l’effet de la gravité, les constituants les plus lourds tombent au fond et les plus légers remontent à la surface.',
    example: 'Exemple : le sable qui se dépose au fond d’un bassin d’eau calme.',
  },
  {
    id: 'filtration',
    term: 'Filtration',
    definition:
      'Technique de séparation qui fait passer un mélange hétérogène à travers un filtre percé de minuscules trous : le filtre retient les particules solides (le résidu) et laisse passer le liquide.',
    example: 'Exemple : le passage de l’eau décantée à travers un lit de sable ou un papier filtre.',
  },
  {
    id: 'filtrat',
    term: 'Filtrat',
    definition:
      'Liquide obtenu après la filtration, c’est-à-dire le liquide qui a réussi à traverser le filtre et qui est recueilli dans le récipient du dessous.',
    example: 'Exemple : l’eau limpide récupérée dans l’erlenmeyer après passage sur papier filtre.',
  },
];

export function GlossarySection() {
  const [studyMode, setStudyMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleStudyMode = () => {
    setStudyMode((prev) => !prev);
    setRevealedIds({});
  };

  const toggleRevealTerm = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="glossaire" className="scroll-mt-20 py-14 border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-700 mb-2">
              Vocabulaire essentiel · 5 mots à maîtriser
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
              Glossaire des termes
            </h2>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">
              Retiens ces cinq mots clés du programme de 6ème pour décrire correctement tes
              expériences de séparation.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleStudyMode}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            {studyMode ? (
              <>
                <Eye className="w-4 h-4" aria-hidden="true" />
                Afficher toutes les définitions
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4" aria-hidden="true" />
                Mode révision (masquer)
              </>
            )}
          </button>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GLOSSARY_TERMS.map((item, idx) => {
            const isHidden = studyMode && !revealedIds[item.id];
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono text-slate-500 mb-1">
                    0{idx + 1}.
                  </div>
                  <dt className="font-display text-lg font-semibold text-slate-900">
                    {item.term}
                  </dt>

                  {isHidden ? (
                    <dd className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleRevealTerm(item.id)}
                        className="w-full px-3 py-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs font-medium text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer"
                      >
                        Essaie de formuler la définition, puis clique pour vérifier
                      </button>
                    </dd>
                  ) : (
                    <dd className="mt-2 text-sm text-slate-700 leading-relaxed">
                      {item.definition}
                    </dd>
                  )}
                </div>

                {!isHidden && (
                  <div className="pt-3 border-t border-slate-200 text-xs text-slate-600">
                    {item.example}
                  </div>
                )}
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
