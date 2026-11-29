import type { Mot } from './types';

/** Normalise une réponse : forme NFC, minuscules, apostrophes et tirets uniformisés. */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFC')
    .trim()
    .toLocaleLowerCase('fr-CA')
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/[‐‑‒–—]/g, '-')
    .replace(/\s+/g, ' ');
}

/** Graphies acceptées pour un mot (graphie principale et variantes reconnues). */
export function graphiesAcceptees(mot: Pick<Mot, 'mot' | 'variantes'>): string[] {
  return [mot.mot, ...(mot.variantes ?? [])];
}

/** Vérifie une réponse. Les accents, la cédille, le tréma et les ligatures comptent. */
export function estCorrect(reponse: string, mot: Pick<Mot, 'mot' | 'variantes'>): boolean {
  const r = normaliser(reponse);
  if (!r) return false;
  return graphiesAcceptees(mot).some((g) => normaliser(g) === r);
}

const NOMS_LETTRES: Record<string, string> = {
  a: 'a', b: 'bé', c: 'cé', d: 'dé', e: 'e', f: 'effe', g: 'gé', h: 'ache', i: 'i', j: 'ji',
  k: 'ka', l: 'elle', m: 'emme', n: 'enne', o: 'o', p: 'pé', q: 'ku', r: 'erre', s: 'esse',
  t: 'té', u: 'u', v: 'vé', w: 'double vé', x: 'ixe', y: 'i grec', z: 'zède',
};

const SIGNES: Record<string, [string, string]> = {
  'é': ['e', 'accent aigu'],
  'è': ['e', 'accent grave'],
  'à': ['a', 'accent grave'],
  'ù': ['u', 'accent grave'],
  'â': ['a', 'accent circonflexe'],
  'ê': ['e', 'accent circonflexe'],
  'î': ['i', 'accent circonflexe'],
  'ô': ['o', 'accent circonflexe'],
  'û': ['u', 'accent circonflexe'],
  'ë': ['e', 'tréma'],
  'ï': ['i', 'tréma'],
  'ü': ['u', 'tréma'],
  'ÿ': ['y', 'tréma'],
  'ç': ['c', 'cédille'],
};

export interface Lettre {
  /** Le caractère tel qu'écrit. */
  car: string;
  /** Comment le dire à voix haute. */
  dire: string;
}

/** Décompose un mot pour l'épeler à voix haute, à la manière d'un concours. */
export function epeler(mot: string): Lettre[] {
  const res: Lettre[] = [];
  for (const brut of mot.normalize('NFC')) {
    const c = brut.toLocaleLowerCase('fr-CA');
    if (NOMS_LETTRES[c]) res.push({ car: brut, dire: NOMS_LETTRES[c] });
    else if (SIGNES[c]) res.push({ car: brut, dire: `${NOMS_LETTRES[SIGNES[c][0]]} ${SIGNES[c][1]}` });
    else if (c === 'œ') res.push({ car: brut, dire: 'o e entrelacés (e dans l’o)' });
    else if (c === 'æ') res.push({ car: brut, dire: 'a e entrelacés (e dans l’a)' });
    else if (c === '-') res.push({ car: brut, dire: 'trait d’union' });
    else if (c === "'" || c === '’') res.push({ car: '’', dire: 'apostrophe' });
    else if (c === ' ') res.push({ car: '␣', dire: 'espace' });
    else res.push({ car: brut, dire: brut });
  }
  return res;
}

/** Texte lisible par la synthèse vocale pour épeler un mot. */
export function epellationParlee(mot: string): string {
  return epeler(mot).map((l) => l.dire).join(', ');
}

/** Compare une réponse à la bonne graphie, caractère par caractère, pour la rétroaction. */
export function comparer(reponse: string, attendu: string): { car: string; ok: boolean }[] {
  const r = [...normaliser(reponse)];
  const a = [...normaliser(attendu)];
  const n = Math.max(r.length, a.length);
  const res: { car: string; ok: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const car = r[i] ?? '·';
    res.push({ car, ok: r[i] === a[i] });
  }
  return res;
}
