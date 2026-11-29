/**
 * Moteur de concours d'épellation.
 *
 * Règles inspirées des concours américains (type Scripps), adaptées au français :
 *  - Chaque participant encore en jeu reçoit un mot par ronde, dans l'ordre.
 *  - Une erreur élimine le participant à la fin de la ronde.
 *  - Si tous les participants d'une ronde se trompent, ils restent tous en jeu.
 *  - S'il ne reste qu'un seul participant ayant réussi dans une ronde, il doit
 *    réussir un « mot du championnat » pour gagner. S'il échoue, les participants
 *    éliminés dans cette ronde reviennent en jeu.
 *  - En duel (2 participants), le mot raté par le premier passe au second.
 *
 * Le module est pur : aucune dépendance à React ou au stockage.
 */

export type Format = 'elimination' | 'points';

export interface BeeConfig {
  format: Format;
  /** Le niveau de difficulté augmente à chaque ronde. */
  progressif: boolean;
  /** Durée de la minuterie par mot, en secondes (0 = désactivée). */
  minuterie: number;
  /** Le dernier participant doit réussir un mot du championnat. */
  motDuChampionnat: boolean;
  /** En duel, le mot raté par le premier passe au second. */
  motRateAuSuivant: boolean;
  /** Nombre de rondes pour le format « points ». */
  nbRondes: number;
}

export const CONFIG_DEFAUT: BeeConfig = {
  format: 'elimination',
  progressif: true,
  minuterie: 60,
  motDuChampionnat: true,
  motRateAuSuivant: true,
  nbRondes: 5,
};

export interface Speller {
  id: string;
  actif: boolean;
  elimineRonde?: number;
  reussis: number;
  tentes: number;
  points: number;
}

export interface Tentative {
  ronde: number;
  spellerId: string;
  motId: string;
  correct: boolean;
  championnat?: boolean;
}

export type Phase = 'tour' | 'championnat' | 'termine';

export interface BeeState {
  config: BeeConfig;
  spellers: Speller[];
  ronde: number;
  /** Ordre de passage de la ronde courante (ids). */
  ordre: string[];
  index: number;
  /** Participant qui doit épeler le mot du championnat. */
  candidat?: string;
  motCourant: string | null;
  utilises: string[];
  tentatives: Tentative[];
  ratesRonde: string[];
  reussisRonde: string[];
  /** Mot raté qui passe au participant suivant (duel). */
  motRate?: string;
  phase: Phase;
  gagnants: string[];
  /** Mots regroupés par palier de difficulté. */
  paliers: string[][];
  /** Mots réservés au championnat. */
  champ: string[];
  /** Points accordés par mot (selon sa difficulté). */
  valeurs: Record<string, number>;
  seed: number;
  message?: string;
}

export type BeeAction =
  | { type: 'reponse'; correct: boolean }
  | { type: 'remplacer' }
  | { type: 'terminer' };

// ---------------------------------------------------------------------------
// Hasard reproductible (mulberry32)

export function aleatoire(seed: number): [number, number] {
  let t = (seed + 0x6d2b79f5) | 0;
  const next = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

// ---------------------------------------------------------------------------

export interface DemarrerOptions {
  config: BeeConfig;
  participants: string[];
  paliers: string[][];
  champ?: string[];
  valeurs?: Record<string, number>;
  seed?: number;
}

export function demarrer(opts: DemarrerOptions): BeeState {
  if (opts.participants.length === 0) throw new Error('Au moins un participant est requis.');
  const paliers = opts.config.progressif
    ? opts.paliers.filter((p) => p.length > 0)
    : [opts.paliers.flat()];
  if (paliers.length === 0 || paliers.every((p) => p.length === 0)) {
    throw new Error('Aucun mot disponible pour ce concours.');
  }
  const etat: BeeState = {
    config: opts.config,
    spellers: opts.participants.map((id) => ({ id, actif: true, reussis: 0, tentes: 0, points: 0 })),
    ronde: 1,
    ordre: [...opts.participants],
    index: 0,
    motCourant: null,
    utilises: [],
    tentatives: [],
    ratesRonde: [],
    reussisRonde: [],
    phase: 'tour',
    gagnants: [],
    paliers,
    champ: opts.champ ?? [],
    valeurs: opts.valeurs ?? {},
    seed: opts.seed ?? Math.floor(Math.random() * 2 ** 31),
  };
  return tirer(etat);
}

export function participantCourant(s: BeeState): string | null {
  if (s.phase === 'termine') return null;
  if (s.phase === 'championnat') return s.candidat ?? null;
  return s.ordre[s.index] ?? null;
}

export function actifs(s: BeeState): Speller[] {
  return s.spellers.filter((p) => p.actif);
}

function choisir(s: BeeState, candidats: string[]): BeeState {
  const [r, seed] = aleatoire(s.seed);
  const motId = candidats[Math.floor(r * candidats.length)];
  return { ...s, seed, motCourant: motId, utilises: [...s.utilises, motId] };
}

/** Tire un mot pour le participant courant. */
export function tirer(s: BeeState, depuisChamp = false): BeeState {
  const utilises = new Set(s.utilises);
  if (depuisChamp) {
    const libres = s.champ.filter((id) => !utilises.has(id));
    if (libres.length > 0) return choisir(s, libres);
  }
  const pi = s.config.progressif ? Math.min(s.ronde - 1, s.paliers.length - 1) : 0;
  // Palier visé, puis paliers plus difficiles, puis plus faciles.
  const ordrePaliers = [pi, ...s.paliers.map((_, i) => i).filter((i) => i > pi), ...s.paliers.map((_, i) => i).filter((i) => i < pi).reverse()];
  for (const i of ordrePaliers) {
    const libres = s.paliers[i].filter((id) => !utilises.has(id));
    if (libres.length > 0) return choisir(s, libres);
  }
  // Banque épuisée : on recommence avec les mêmes mots.
  const tous = s.paliers.flat().filter((id) => id !== s.motCourant);
  const repli = tous.length > 0 ? tous : s.paliers.flat();
  return choisir({ ...s, utilises: [], message: 'Tous les mots ont été utilisés : la liste recommence.' }, repli);
}

function valeur(s: BeeState, motId: string): number {
  return s.valeurs[motId] ?? 1;
}

function nouvelleRonde(s: BeeState, message?: string): BeeState {
  const ordre = s.spellers.filter((p) => p.actif).map((p) => p.id);
  return tirer({
    ...s,
    ronde: s.ronde + 1,
    ordre,
    index: 0,
    ratesRonde: [],
    reussisRonde: [],
    motRate: undefined,
    candidat: undefined,
    phase: 'tour',
    message,
  });
}

function terminer(s: BeeState, gagnants: string[], message?: string): BeeState {
  return { ...s, phase: 'termine', gagnants, motCourant: null, candidat: undefined, message };
}

function finDeRonde(s: BeeState): BeeState {
  if (s.config.format === 'points') {
    if (s.ronde >= s.config.nbRondes) {
      const max = Math.max(...s.spellers.map((p) => p.points));
      return terminer(s, s.spellers.filter((p) => p.points === max).map((p) => p.id), 'Dernière ronde terminée.');
    }
    return nouvelleRonde(s);
  }

  const { reussisRonde, ratesRonde, ordre } = s;

  if (ordre.length === 1) {
    // Concours avec un seul participant : une erreur met fin à la partie.
    if (ratesRonde.length > 0) return terminer(s, [], `Partie terminée à la ronde ${s.ronde}.`);
    return nouvelleRonde(s);
  }

  if (reussisRonde.length === 0) {
    return nouvelleRonde(s, 'Tous les participants de la ronde se sont trompés : ils restent tous en jeu.');
  }

  if (reussisRonde.length === 1 && ratesRonde.length > 0) {
    const seul = reussisRonde[0];
    if (!s.config.motDuChampionnat) {
      return terminer(eliminer(s, ratesRonde), [seul]);
    }
    return tirer(
      {
        ...s,
        phase: 'championnat',
        candidat: seul,
        message: 'Mot du championnat ! Une bonne réponse et c’est la victoire.',
      },
      true,
    );
  }

  return nouvelleRonde(eliminer(s, ratesRonde));
}

function eliminer(s: BeeState, ids: string[]): BeeState {
  const set = new Set(ids);
  return {
    ...s,
    spellers: s.spellers.map((p) => (set.has(p.id) ? { ...p, actif: false, elimineRonde: s.ronde } : p)),
  };
}

export function appliquer(s: BeeState, action: BeeAction): BeeState {
  if (s.phase === 'termine') return s;
  const qui = participantCourant(s);

  switch (action.type) {
    case 'terminer': {
      if (s.config.format === 'points') {
        const max = Math.max(...s.spellers.map((p) => p.points));
        return terminer(s, s.spellers.filter((p) => p.points === max).map((p) => p.id), 'Partie terminée par l’animateur.');
      }
      const restants = actifs(s).map((p) => p.id);
      return terminer(s, restants.length === 1 ? restants : [], 'Partie terminée par l’animateur.');
    }

    case 'remplacer': {
      // Le mot courant est retiré sans pénalité.
      if (s.phase === 'championnat') return tirer({ ...s, message: undefined }, true);
      return tirer({ ...s, message: undefined });
    }

    case 'reponse': {
      if (!qui || !s.motCourant) return s;
      const motId = s.motCourant;
      const correct = action.correct;
      const tentative: Tentative = {
        ronde: s.ronde,
        spellerId: qui,
        motId,
        correct,
        ...(s.phase === 'championnat' ? { championnat: true } : {}),
      };
      const spellers = s.spellers.map((p) =>
        p.id === qui
          ? { ...p, tentes: p.tentes + 1, reussis: p.reussis + (correct ? 1 : 0), points: p.points + (correct ? valeur(s, motId) : 0) }
          : p,
      );
      let suite: BeeState = { ...s, spellers, tentatives: [...s.tentatives, tentative], message: undefined };

      if (s.phase === 'championnat') {
        if (correct) {
          return terminer(eliminer(suite, s.ratesRonde), [qui], 'Victoire !');
        }
        return nouvelleRonde(suite, 'Mot du championnat raté : les participants de la ronde reviennent en jeu.');
      }

      if (correct) suite.reussisRonde = [...s.reussisRonde, qui];
      else suite.ratesRonde = [...s.ratesRonde, qui];

      const estDuel = s.config.format === 'elimination' && s.config.motRateAuSuivant && s.ordre.length === 2;
      const index = s.index + 1;
      if (index >= s.ordre.length) return finDeRonde({ ...suite, index });

      suite = { ...suite, index };
      if (estDuel && !correct && s.index === 0) {
        return { ...suite, motCourant: motId, message: 'Le mot raté passe au participant suivant.' };
      }
      return tirer(suite);
    }
  }
}

// ---------------------------------------------------------------------------
// Classement

export interface Rang {
  id: string;
  rang: number;
  reussis: number;
  tentes: number;
  points: number;
  elimineRonde?: number;
  gagnant: boolean;
}

export function classement(s: BeeState): Rang[] {
  const gagnants = new Set(s.gagnants);
  const cle = (p: Speller): number[] => {
    if (s.config.format === 'points') return [gagnants.has(p.id) ? 1 : 0, p.points, p.reussis];
    return [gagnants.has(p.id) ? 1 : 0, p.actif ? Number.MAX_SAFE_INTEGER : p.elimineRonde ?? 0, p.reussis];
  };
  const comparer = (a: number[], b: number[]) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];
    return 0;
  };
  // Seul le critère principal départage le rang ; le nombre de mots réussis sert d'ordre d'affichage.
  const principal = (p: Speller) => cle(p).slice(0, 2);
  const tries = [...s.spellers].sort((a, b) => comparer(cle(a), cle(b)));
  const res: Rang[] = [];
  tries.forEach((p, i) => {
    const prec = tries[i - 1];
    const rang = prec && comparer(principal(prec), principal(p)) === 0 ? res[i - 1].rang : i + 1;
    res.push({
      id: p.id,
      rang,
      reussis: p.reussis,
      tentes: p.tentes,
      points: p.points,
      elimineRonde: p.elimineRonde,
      gagnant: gagnants.has(p.id),
    });
  });
  return res;
}
