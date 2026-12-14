/**
 * Dictée de sélection : une ronde écrite pour toute la classe, avant le concours oral.
 * Comme dans les concours scolaires américains, elle permet de choisir les finalistes.
 */

export interface LigneDictee {
  id: string;
  score: number;
  rang: number;
  qualifie: boolean;
}

/**
 * Classe les participants selon leur score. Les égalités à la limite sont toutes qualifiées
 * (on ne départage pas une dictée au hasard). Un score de zéro ne qualifie jamais.
 */
export function classementDictee(scores: Record<string, number>, places: number): LigneDictee[] {
  const tries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const res: LigneDictee[] = [];
  tries.forEach(([id, score], i) => {
    const rang = i > 0 && tries[i - 1][1] === score ? res[i - 1].rang : i + 1;
    res.push({ id, score, rang, qualifie: score > 0 && rang <= places });
  });
  return res;
}

/** Texte lu par l'app pour un mot : le mot, la phrase, puis le mot de nouveau (façon dictée). */
export function texteDictee(mot: string, phrase: string, numero: number): string {
  return `Mot numéro ${numero}. ${mot}. ${phrase} ${mot}.`;
}
