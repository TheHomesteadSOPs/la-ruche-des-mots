/**
 * Analyse des erreurs d'orthographe.
 *
 * Classe chaque réponse ratée dans une catégorie travaillée à l'école québécoise
 * (accents, consonnes doubles, lettres muettes, homophones, sons…) et propose une
 * stratégie simple à essayer avec l'enfant.
 */
import { normaliser } from './orthographe';
import type { Mot } from './types';

export type TypeErreur = 'passe' | 'homophone' | 'accents' | 'doubles' | 'finale' | 'sons' | 'lettre' | 'autre';

export interface CategorieErreur {
  id: TypeErreur;
  emoji: string;
  nom: string;
  description: string;
  conseil: string;
}

export const CATEGORIES: Record<TypeErreur, CategorieErreur> = {
  accents: {
    id: 'accents',
    emoji: '✏️',
    nom: 'Accents et signes',
    description: 'Accent oublié, en trop ou mal choisi, cédille ou tréma.',
    conseil: 'Épeler le mot à voix haute en nommant chaque accent : « e accent aigu », « c cédille ». Écouter le son : é est fermé, è est ouvert.',
  },
  doubles: {
    id: 'doubles',
    emoji: '👯',
    nom: 'Consonnes doubles',
    description: 'Une lettre doublée oubliée ou ajoutée (ex. : apeler pour appeler).',
    conseil: 'Chercher un mot de la même famille qui garde la double (terre, terrain, atterrir) et souligner les doubles en couleur.',
  },
  finale: {
    id: 'finale',
    emoji: '🤫',
    nom: 'Lettres muettes à la fin',
    description: 'La lettre finale ne s’entend pas (ex. : gran pour grand).',
    conseil: 'Mettre le mot au féminin ou trouver un mot de la même famille pour entendre la lettre : grand → grande, chant → chanter.',
  },
  homophone: {
    id: 'homophone',
    emoji: '👂',
    nom: 'Homophones',
    description: 'Un mot qui se prononce pareil mais qui a un autre sens.',
    conseil: 'Relire la phrase et se demander quel sens on veut. Faire une phrase repère pour chaque homophone.',
  },
  sons: {
    id: 'sons',
    emoji: '🔤',
    nom: 'Même son, autre graphie',
    description: 'Le bon son, mais écrit autrement (ex. : an/en, o/au/eau, f/ph).',
    conseil: 'Mémoriser le mot avec un mot repère qui a la même graphie (eau comme dans bateau) et le classer dans un tableau des sons.',
  },
  lettre: {
    id: 'lettre',
    emoji: '🔍',
    nom: 'Lettre oubliée ou inversée',
    description: 'Une seule lettre manque, est en trop, est changée ou inversée.',
    conseil: 'Relire lentement, une syllabe à la fois, en pointant chaque lettre du doigt.',
  },
  autre: {
    id: 'autre',
    emoji: '🧩',
    nom: 'Mot à mémoriser',
    description: 'L’orthographe est assez différente : le mot n’est pas encore connu.',
    conseil: 'Regarder le mot, le cacher, l’écrire, puis vérifier. Recommencer le lendemain.',
  },
  passe: {
    id: 'passe',
    emoji: '🤷',
    nom: 'Mot passé',
    description: 'Le mot a été passé sans réponse.',
    conseil: 'Faire d’abord le jeu « Le bon mot » ou « Mot à trous » pour se familiariser avec le mot.',
  },
};

/** Retire les accents, la cédille et le tréma (les ligatures sont dépliées). */
export function sansAccents(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
}

/** Réduit les lettres doublées à une seule. */
function sansDoubles(t: string): string {
  return t.replace(/(.)\1+/g, '$1');
}

const FINALES_MUETTES = /(es|ent|s|t|d|x|e|p|g|c|z)$/;

/** Forme « phonétique » approximative : deux graphies d'un même son donnent la même forme. */
export function formeSonore(t: string): string {
  let s = sansAccents(normaliser(t).replace(/ç/g, 's')).replace(/[-' ]/g, '');
  s = s
    .replace(/ph/g, 'f')
    .replace(/qu/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/g(?=[eiy])/g, 'j')
    .replace(/eau|au/g, 'o')
    .replace(/(ai|ei)(?![nm])/g, 'e')
    .replace(/(ain|ein|in|im|un|um|yn|ym)(?![aeiouy])/g, '1')
    .replace(/(an|am|en|em)(?![aeiouy])/g, '2')
    .replace(/(on|om)(?![aeiouy])/g, '3')
    .replace(/et$/g, 'e')
    .replace(/er$/g, 'e')
    .replace(/ez$/g, 'e')
    .replace(/h/g, '')
    .replace(/y/g, 'i')
    .replace(/z/g, 's')
    .replace(/([aeiou])s(?=[aeiou])/g, '$1z');
  s = sansDoubles(s);
  s = s.replace(FINALES_MUETTES, '');
  return s;
}

/** Distance d'édition (avec inversion de deux lettres voisines). */
export function distance(a: string, b: string): number {
  const x = [...a];
  const y = [...b];
  const d: number[][] = Array.from({ length: x.length + 1 }, (_, i) => Array.from({ length: y.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      const cout = x[i - 1] === y[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cout);
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[x.length][y.length];
}

/** Classe une réponse ratée. */
export function classerErreur(reponse: string, mot: Pick<Mot, 'mot' | 'homophones'>): TypeErreur {
  const r = normaliser(reponse);
  const a = normaliser(mot.mot);
  if (!r) return 'passe';
  if (r === a) return 'autre';
  if ((mot.homophones ?? []).some((h) => normaliser(h) === r)) return 'homophone';
  if (sansAccents(r) === sansAccents(a)) return 'accents';
  if (sansDoubles(r) === sansDoubles(a) || sansDoubles(sansAccents(r)) === sansDoubles(sansAccents(a))) return 'doubles';
  const [court, long] = r.length < a.length ? [r, a] : [a, r];
  if (long.startsWith(court) && FINALES_MUETTES.test(long.slice(court.length)) && long.slice(court.length).length <= 3 && long.slice(court.length).replace(FINALES_MUETTES, '') === '') return 'finale';
  if (formeSonore(r) === formeSonore(a)) return 'sons';
  if (distance(r, a) === 1) return 'lettre';
  return 'autre';
}

export interface Bilan {
  categorie: CategorieErreur;
  nombre: number;
  exemples: { mot: string; reponse: string }[];
}

/** Regroupe les erreurs d'un participant par catégorie, de la plus fréquente à la moins fréquente. */
export function analyserErreurs(
  essais: { participantId: string; motId: string; correct: boolean; reponse?: string; date: number }[],
  participantId: string,
  motParId: (id: string) => Pick<Mot, 'mot' | 'homophones'> | undefined,
): Bilan[] {
  const groupes = new Map<TypeErreur, Bilan>();
  const ratees = essais.filter((e) => e.participantId === participantId && !e.correct && e.reponse !== undefined).sort((a, b) => b.date - a.date);
  for (const e of ratees) {
    const m = motParId(e.motId);
    if (!m) continue;
    const type = classerErreur(e.reponse ?? '', m);
    const g = groupes.get(type) ?? { categorie: CATEGORIES[type], nombre: 0, exemples: [] };
    g.nombre += 1;
    if (g.exemples.length < 3 && e.reponse && !g.exemples.some((x) => x.mot === m.mot)) g.exemples.push({ mot: m.mot, reponse: e.reponse });
    groupes.set(type, g);
  }
  return [...groupes.values()].sort((a, b) => b.nombre - a.nombre || (a.categorie.id === 'passe' ? 1 : 0) - (b.categorie.id === 'passe' ? 1 : 0));
}
