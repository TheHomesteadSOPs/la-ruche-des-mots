/** Un mot de la banque (officielle ou personnalisée). */
export interface Mot {
  id: string;
  mot: string;
  /** 1 à 6 pour la banque intégrée, 0 pour une liste personnalisée. */
  niveau: number;
  /** Classe grammaticale abrégée : n.m., n.f., v., adj., adv., etc. */
  classe: string;
  definition: string;
  phrase: string;
  origine: string;
  /** Transcription dans l'alphabet phonétique international (API). */
  api?: string;
  /** Prononciations alternatives (ex. : prononciation québécoise). */
  altPron?: string[];
  /** Graphies également acceptées (ex. : orthographe rectifiée de 1990). */
  variantes?: string[];
  /** Mots qui se prononcent de la même façon. */
  homophones?: string[];
  /** Remarque pour l'animateur (pluriel, genre, pièges). */
  note?: string;
  /** Mot ou sens propre au français québécois. */
  quebecisme?: boolean;
  /** Fiche ajoutée en v3.1, pas encore révisée par un enseignant du Québec. */
  aVerifier?: boolean;
  /** Identifiant de la liste personnalisée, le cas échéant. */
  listeId?: string;
}

export interface Niveau {
  id: number;
  nom: string;
  cycle: string;
  description: string;
}

export const NIVEAUX: Niveau[] = [
  { id: 1, nom: 'Abeille', cycle: '1re et 2e année', description: 'Mots courants du 1er cycle du primaire' },
  { id: 2, nom: 'Butineuse', cycle: '3e et 4e année', description: 'Mots du 2e cycle du primaire' },
  { id: 3, nom: 'Ouvrière', cycle: '5e et 6e année', description: 'Mots du 3e cycle du primaire' },
  { id: 4, nom: 'Gardienne', cycle: '1re et 2e secondaire', description: 'Mots du 1er cycle du secondaire' },
  { id: 5, nom: 'Reine', cycle: '3e à 5e secondaire', description: 'Mots du 2e cycle du secondaire' },
  { id: 6, nom: 'Championnat', cycle: 'Avancé', description: 'Mots difficiles pour les finales' },
];

export const CLASSES: Record<string, string> = {
  'n.m.': 'nom masculin',
  'n.f.': 'nom féminin',
  'n.m.pl.': 'nom masculin pluriel',
  'n.f.pl.': 'nom féminin pluriel',
  'n.': 'nom',
  'v.': 'verbe',
  'adj.': 'adjectif',
  'adj. num.': 'adjectif numéral',
  'adv.': 'adverbe',
  'prép.': 'préposition',
  'conj.': 'conjonction',
  'interj.': 'interjection',
  'pron.': 'pronom',
};

export function nomClasse(abrev: string): string {
  return CLASSES[abrev] ?? abrev;
}
