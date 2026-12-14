/**
 * Jeux d'étude : fausses graphies plausibles (« Le bon mot ») et lettres à trouver (« Mot à trous »).
 * Les pièges reprennent les erreurs les plus fréquentes en français : accents, consonnes doubles,
 * lettres muettes, graphies d'un même son et homophones.
 */
import { estCorrect, normaliser } from './orthographe';
import type { Mot } from './types';

type Alea = () => number;

function choisir<T>(t: T[], alea: Alea): T {
  return t[Math.floor(alea() * t.length)];
}

export function melangerAvec<T>(t: T[], alea: Alea): T[] {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Remplace la n-ième occurrence d'un motif. */
function remplacerA(mot: string, index: number, longueur: number, par: string): string {
  return mot.slice(0, index) + par + mot.slice(index + longueur);
}

/** Toutes les variantes fautives obtenues en appliquant une seule transformation. */
export function variantesFautives(mot: string): string[] {
  const res = new Set<string>();
  const ajout = (v: string) => v && res.add(v);
  const accents: Record<string, string[]> = {
    é: ['e', 'è', 'ê'], è: ['e', 'é', 'ê'], ê: ['e', 'è', 'é'], ë: ['e', 'é'],
    à: ['a', 'â'], â: ['a', 'à'], î: ['i', 'ï'], ï: ['i', 'î'], ô: ['o'], û: ['u', 'ù'], ù: ['u', 'û'], ü: ['u'], ç: ['c', 'ss'],
  };
  const lettres = [...mot];
  lettres.forEach((c, i) => {
    for (const r of accents[c] ?? []) ajout(remplacerA(mot, i, 1, r));
    if (c === 'e' && i > 0 && i < lettres.length - 1 && !'aeiou'.includes(lettres[i + 1] ?? '')) ajout(remplacerA(mot, i, 1, 'é'));
  });
  // Consonnes doubles : retirer ou ajouter.
  for (const m of mot.matchAll(/([bcdfglmnprst])\1/g)) ajout(remplacerA(mot, m.index!, 2, m[1]));
  for (const m of mot.matchAll(/(?:[aeiouéèê])([bcdfglmnprst])(?=[aeiouéèê])/g)) {
    const i = m.index! + 1;
    if (mot[i - 1] !== mot[i] && mot[i + 1] !== mot[i]) ajout(remplacerA(mot, i, 1, m[1] + m[1]));
  }
  // Graphies d'un même son.
  const sons: [RegExp, string[]][] = [
    [/eau/g, ['o', 'au']],
    [/au/g, ['o', 'eau']],
    [/ph/g, ['f']],
    [/qu/g, ['k', 'c']],
    [/ai(?![lnm])/g, ['è', 'é', 'ei']],
    [/ei(?![lnm])/g, ['ai', 'è']],
    [/an(?![aeiouyn])/g, ['en']],
    [/en(?![aeiouyn])/g, ['an']],
    [/am(?=[bp])/g, ['an', 'em']],
    [/em(?=[bp])/g, ['en', 'am']],
    [/ain|ein/g, ['in']],
    [/in(?![aeiouyn])/g, ['ain', 'ein']],
    [/gu(?=[eéèi])/g, ['g']],
    [/ge(?=[aou])/g, ['g', 'j']],
    [/ill/g, ['il']],
    [/œ/g, ['oe', 'e']],
    [/x(?=[aeiou])/g, ['cs', 'gz']],
    [/th/g, ['t']],
    [/^h/g, ['']],
    [/y/g, ['i']],
    [/(?<=[aeiou])c$/g, ['k', 'que']],
  ];
  for (const [re, pars] of sons) {
    for (const m of mot.matchAll(re)) {
      // Un son nasal en début de mot (« in », « en ») ne s'écrit pas autrement.
      if (m.index === 0 && /^[aei][nm]/.test(m[0])) continue;
      for (const p of pars) ajout(remplacerA(mot, m.index!, m[0].length, p));
    }
  }
  // Lettres muettes à la fin.
  const fin = mot.match(/[stdx]$/);
  // Dès trois lettres (« dos », « lit », « six ») : la dernière lettre ne s'entend pas.
  if (fin && mot.length > 2) {
    ajout(mot.slice(0, -1));
    for (const autre of ['s', 't', 'x', 'd']) if (autre !== fin[0]) ajout(mot.slice(0, -1) + autre);
  } else if (/[aiouéè]$/.test(mot)) {
    ajout(mot + 'e');
    ajout(mot + 't');
    ajout(mot + 's');
  }
  return [...res].filter((v) => normaliser(v) !== normaliser(mot));
}

/**
 * Trois fausses graphies plausibles pour « Le bon mot ».
 * Les homophones du mot sont proposés en premier : la phrase permet de trancher.
 */
export function fausses(mot: Pick<Mot, 'mot' | 'variantes' | 'homophones'>, nombre = 3, alea: Alea = Math.random): string[] {
  const ok = (v: string) => !estCorrect(v, mot);
  const homos = melangerAvec((mot.homophones ?? []).filter(ok), alea).slice(0, 1);
  const candidates = melangerAvec(variantesFautives(mot.mot).filter(ok), alea);
  const res: string[] = [...homos];
  for (const c of candidates) {
    if (res.length >= nombre) break;
    if (!res.some((x) => normaliser(x) === normaliser(c))) res.push(c);
  }
  // Mot sans piège évident : inverser deux lettres voisines ou en retirer une.
  let essais = 0;
  while (res.length < nombre && essais++ < 40 && mot.mot.length > 2) {
    const i = 1 + Math.floor(alea() * (mot.mot.length - 2));
    const v = alea() < 0.5 ? mot.mot.slice(0, i) + mot.mot[i + 1] + mot.mot[i] + mot.mot.slice(i + 2) : mot.mot.slice(0, i) + mot.mot.slice(i + 1);
    if (ok(v) && !res.some((x) => normaliser(x) === normaliser(v))) res.push(v);
  }
  return res.slice(0, nombre);
}

/** Les choix de « Le bon mot » : la bonne graphie et les pièges, mélangés. */
export function choixMultiples(mot: Pick<Mot, 'mot' | 'variantes' | 'homophones'>, alea: Alea = Math.random): string[] {
  return melangerAvec([mot.mot, ...fausses(mot, 3, alea)], alea);
}

export interface Trou {
  avant: string;
  apres: string;
  bonne: string;
  choix: string[];
}

const FAMILLES: [RegExp, string[]][] = [
  [/eau|au/g, ['o', 'au', 'eau']],
  [/([bcdfglmnprst])\1/g, []],
  [/[éèêë]/g, ['e', 'é', 'è', 'ê']],
  [/[àâ]/g, ['a', 'à', 'â']],
  [/[îï]/g, ['i', 'î', 'ï']],
  [/ô/g, ['o', 'ô']],
  [/[ûù]/g, ['u', 'û', 'ù']],
  [/ç/g, ['c', 'ç', 'ss']],
  [/ph/g, ['f', 'ph']],
  [/qu/g, ['qu', 'k', 'c']],
  [/ain|ein/g, ['in', 'ain', 'ein']],
  [/(an|en)(?![aeiouyn])/g, ['an', 'en']],
  [/(am|em)(?=[bp])/g, ['am', 'em', 'an', 'en']],
  [/ai(?![lnm])/g, ['ai', 'è', 'ei']],
  [/œ/g, ['œ', 'oe', 'e']],
];

/** Choisit la partie la plus piégeuse du mot et propose 2 à 4 graphies pour la compléter. */
export function trou(mot: Pick<Mot, 'mot' | 'variantes'>, alea: Alea = Math.random): Trou {
  const m = mot.mot;
  const candidats: { index: number; longueur: number; choix: string[] }[] = [];
  for (const [re, choix] of FAMILLES) {
    for (const x of m.matchAll(re)) {
      if (candidats.some((c) => x.index! < c.index + c.longueur && c.index < x.index! + x[0].length)) continue;
      const c = choix.length ? choix : [x[0][0], x[0]];
      candidats.push({ index: x.index!, longueur: x[0].length, choix: c.includes(x[0]) ? c : [x[0], ...c] });
    }
  }
  const fin = m.match(/(s|t|d|x)$/);
  if (fin && m.length > 3 && !candidats.some((c) => c.index + c.longueur === m.length)) candidats.push({ index: m.length - 1, longueur: 1, choix: ['', 's', 't', 'd', 'x'] });
  const voyelles = [...m.matchAll(/[aeiou]/g)]
    .filter((v) => !candidats.some((c) => v.index! >= c.index && v.index! < c.index + c.longueur))
    .map((v) => ({ index: v.index!, longueur: 1, choix: [v[0], ...['a', 'e', 'i', 'o', 'u'].filter((l) => l !== v[0]).slice(0, 2)] }));
  // On retire les choix qui donneraient aussi une graphie acceptée (ex. : orthographe rectifiée).
  const preparer = (liste: typeof candidats) =>
    liste
      .map((c) => {
        const avant = m.slice(0, c.index);
        const apres = m.slice(c.index + c.longueur);
        const bonne = m.slice(c.index, c.index + c.longueur);
        const choix = [bonne, ...new Set(c.choix.filter((x) => x !== bonne && !estCorrect(avant + x + apres, mot)))].slice(0, 4);
        return { avant, apres, bonne, choix };
      })
      .filter((o) => o.choix.length >= 2);
  let options = preparer(candidats);
  if (!options.length) options = preparer(voyelles);
  const { avant, apres, bonne, choix } = options.length ? choisir(options, alea) : { avant: '', apres: '', bonne: m, choix: [m, ...fausses(mot, 2, alea)] };
  return { avant, apres, bonne, choix: melangerAvec(choix, alea) };
}
