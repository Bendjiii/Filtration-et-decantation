export type MixtureType = 'homogene' | 'heterogene';

export interface MixtureSample {
  id: string;
  name: string;
  subtitle: string;
  correctType: MixtureType;
  liquidColor: string;
  liquidOpacity: number;
  hasTopLayer?: boolean;
  topLayerColor?: string;
  particleType: 'dissolved' | 'mud' | 'oil' | 'wastewater' | 'sand' | 'bubbles';
  macroObservation: string;
  microObservation: string;
  explanation: string;
  canSeparateByDecantOrFilter: boolean;
}

export const MIXTURE_SAMPLES: MixtureSample[] = [
  {
    id: 'eau-boueuse',
    name: 'Eau boueuse',
    subtitle: 'Eau + grains de terre et argile',
    correctType: 'heterogene',
    liquidColor: '#926239',
    liquidOpacity: 0.78,
    particleType: 'mud',
    macroObservation:
      'Le liquide est trouble et marron. On distingue de petites particules solides en suspension à l’œil nu.',
    microObservation:
      'Les grains de terre restent séparés de l’eau : ils ne sont pas dissous.',
    explanation:
      'C’est un mélange hétérogène car on peut distinguer au moins deux constituants (l’eau et la terre) à l’œil nu.',
    canSeparateByDecantOrFilter: true,
  },
  {
    id: 'eau-sirop',
    name: 'Eau + sirop de menthe',
    subtitle: 'Eau + sucre et arôme coloré dissous',
    correctType: 'homogene',
    liquidColor: '#10B981',
    liquidOpacity: 0.55,
    particleType: 'dissolved',
    macroObservation:
      'Le liquide est vert uniforme et parfaitement transparent. Aucun grain solide n’est visible.',
    microObservation:
      'Les molécules de sucre et de colorant sont réparties uniformément partout dans l’eau.',
    explanation:
      'C’est un mélange homogène : même si l’eau est colorée, on ne distingue qu’une seule phase uniforme à l’œil nu.',
    canSeparateByDecantOrFilter: false,
  },
  {
    id: 'eau-huile',
    name: 'Eau + huile végétale',
    subtitle: 'Deux liquides non miscibles',
    correctType: 'heterogene',
    liquidColor: '#0284C7',
    liquidOpacity: 0.45,
    hasTopLayer: true,
    topLayerColor: '#EAB308',
    particleType: 'oil',
    macroObservation:
      'On observe deux couches bien distinctes : l’huile jaune flotte au-dessus de l’eau transparente.',
    microObservation:
      'L’huile et l’eau ne se mélangent pas : elles sont non miscibles et forment deux zones séparées.',
    explanation:
      'C’est un mélange hétérogène car on voit nettement les deux liquides superposés à l’œil nu.',
    canSeparateByDecantOrFilter: true,
  },
  {
    id: 'eau-salee',
    name: 'Eau salée',
    subtitle: 'Eau + sel de cuisine entièrement dissous',
    correctType: 'homogene',
    liquidColor: '#38BDF8',
    liquidOpacity: 0.35,
    particleType: 'dissolved',
    macroObservation:
      'Le liquide est totalement limpide et incolore : impossible de voir les grains de sel après agitation.',
    microObservation:
      'Le sel s’est dissous en minuscules ions invisibles répartis de façon identique dans toute l’eau.',
    explanation:
      'C’est un mélange homogène : on ne distingue aucun constituant à l’œil nu. Attention : la filtration ne peut pas retenir le sel dissous !',
    canSeparateByDecantOrFilter: false,
  },
  {
    id: 'eau-usee',
    name: 'Eau usée brute',
    subtitle: 'Eau + débris, sable, graisses et boues',
    correctType: 'heterogene',
    liquidColor: '#78716C',
    liquidOpacity: 0.8,
    hasTopLayer: true,
    topLayerColor: '#A8A29E',
    particleType: 'wastewater',
    macroObservation:
      'On voit des brindilles flottantes, des grains de sable au fond et de la boue trouble dans l’eau.',
    microObservation:
      'De nombreux déchets solides et gouttelettes de graisse cohabitent sans se dissoudre dans l’eau.',
    explanation:
      'Les eaux usées forment un mélange hétérogène complexe. En station d’épuration, on va d’abord utiliser la décantation et la filtration pour les nettoyer.',
    canSeparateByDecantOrFilter: true,
  },
  {
    id: 'eau-sable',
    name: 'Eau + sable',
    subtitle: 'Eau + grains de sable minéraux',
    correctType: 'heterogene',
    liquidColor: '#0EA5E9',
    liquidOpacity: 0.35,
    particleType: 'sand',
    macroObservation:
      'Les grains de sable sont bien visibles et tombent rapidement au fond du bécher.',
    microObservation:
      'Le sable est insoluble dans l’eau : ses grains gardent leur forme solide.',
    explanation:
      'C’est un mélange hétérogène car on voit clairement les grains de sable séparés de l’eau.',
    canSeparateByDecantOrFilter: true,
  },
];

export interface FilterMedium {
  id: 'grille' | 'sable' | 'papier';
  name: string;
  poreLabel: string;
  poreSizeMm: number;
  description: string;
  blocksLargeDebris: boolean;
  blocksSand: boolean;
  blocksFineMud: boolean;
  canClogWithRawWater: boolean;
}

export const FILTER_MEDIA: FilterMedium[] = [
  {
    id: 'grille',
    name: 'Grille de dégrillage',
    poreLabel: 'Mailles de 5 mm',
    poreSizeMm: 5,
    description:
      'Retient uniquement les gros déchets (feuilles, plastiques, brindilles). Le sable et la boue traversent facilement.',
    blocksLargeDebris: true,
    blocksSand: false,
    blocksFineMud: false,
    canClogWithRawWater: false,
  },
  {
    id: 'sable',
    name: 'Lit de graviers et sable',
    poreLabel: 'Pores de 0,5 mm',
    poreSizeMm: 0.5,
    description:
      'Retient les gros déchets, le sable et une partie de la boue. Les particules les plus fines passent encore un peu.',
    blocksLargeDebris: true,
    blocksSand: true,
    blocksFineMud: false,
    canClogWithRawWater: false,
  },
  {
    id: 'papier',
    name: 'Papier filtre fin',
    poreLabel: 'Pores de 0,01 mm',
    poreSizeMm: 0.01,
    description:
      'Retient même les très fines particules de terre pour obtenir un filtrat limpide (en station, on décante d’abord pour éviter qu’il ne s’encrasse trop vite).',
    blocksLargeDebris: true,
    blocksSand: true,
    blocksFineMud: true,
    canClogWithRawWater: false,
  },
];

export interface WastewaterStage {
  stepNumber: string;
  id: string;
  title: string;
  technique: string;
  removedConstituents: string;
  summary: string;
  waterClarityPercent: number;
}

export const WASTEWATER_STAGES: WastewaterStage[] = [
  {
    stepNumber: '01',
    id: 'degrillage',
    title: 'Le dégrillage',
    technique: 'Filtration grossière',
    removedConstituents: 'Feuilles, plastiques, branches, lingettes',
    summary:
      'L’eau usée passe à travers une grille métallique qui arrête les plus gros déchets solides pour protéger les machines suivantes.',
    waterClarityPercent: 25,
  },
  {
    stepNumber: '02',
    id: 'decantation',
    title: 'Dessablage, déshuilage et décantation',
    technique: 'Décantation par gravité',
    removedConstituents: 'Sable lourd au fond, graisses en surface, boues primaires',
    summary:
      'Dans de grands bassins calmes, l’eau ralentit. Les éléments plus denses que l’eau coulent au fond (dépôt), tandis que les huiles et graisses légères remontent à la surface.',
    waterClarityPercent: 62,
  },
  {
    stepNumber: '03',
    id: 'filtration',
    title: 'La filtration sur lit de sable',
    technique: 'Filtration fine',
    removedConstituents: 'Fines particules encore en suspension',
    summary:
      'L’eau surnageante déjà débarrassée du gros des boues traverse des couches de sable ou des membranes fines qui retiennent les derniers résidus solides sans boucher le filtre.',
    waterClarityPercent: 90,
  },
  {
    stepNumber: '04',
    id: 'biologique',
    title: 'Traitement biologique et rejet',
    technique: 'Action des micro-organismes (matières dissoutes)',
    removedConstituents: 'Substances dissoutes invisibles',
    summary:
      'La décantation et la filtration ne retiennent pas les substances dissoutes. Des bactéries utiles digèrent ces matières invisibles avant que l’eau propre soit rendue à la rivière.',
    waterClarityPercent: 99,
  },
];

