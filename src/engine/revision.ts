/**
 * Révision espacée (méthode des boîtes de Leitner).
 *
 * Un mot entre dans la révision dès qu'il est raté. Il revient ensuite après
 * 1, 3, 7 puis 14 jours. Chaque bonne réponse le fait monter d'une boîte ;
 * une erreur le ramène à la première. Après la quatrième boîte, le mot est maîtrisé.
 *
 * Le calcul se fait à partir de l'historique de pratique : aucune donnée de plus
 * n'est enregistrée, et l'état se reconstruit toujours de la même façon.
 */

/** Jours d'attente avant de revoir un mot, selon sa boîte (index 1 à 4). */
export const INTERVALLES = [0, 1, 3, 7, 14];
/** Boîte des mots maîtrisés. */
export const MAITRISE = 5;

const JOUR = 86400000;

export interface Essai {
  participantId: string;
  motId: string;
  correct: boolean;
  date: number;
  /** Jeu utilisé. Une bonne réponse à un jeu à choix ne fait pas monter le mot : il faut l'écrire. */
  mode?: ModePratique;
}

export type ModePratique = 'ecrire' | 'choix' | 'trous';

export interface EtatMot {
  motId: string;
  /** 1 à 4 : en révision ; 5 : maîtrisé. */
  boite: number;
  /** Moment (début de journée locale) où le mot doit revenir. */
  prochaine: number;
  erreurs: number;
  essais: number;
  derniere: number;
}

/** Minuit (heure locale) du jour d'un moment donné. */
export function debutJour(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Ajoute n jours à un début de journée, en restant à minuit malgré l'heure avancée. */
function plusJours(debut: number, n: number): number {
  const d = new Date(debut + n * JOUR + JOUR / 2);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Reconstruit l'état de révision de chaque mot raté au moins une fois par un participant. */
export function etatsRevision(essais: Essai[], participantId: string): Map<string, EtatMot> {
  const etats = new Map<string, EtatMot>();
  const siens = essais.filter((e) => e.participantId === participantId).sort((a, b) => a.date - b.date);
  for (const e of siens) {
    const avant = etats.get(e.motId);
    if (!avant) {
      // Un mot réussi du premier coup n'a pas besoin de révision.
      if (!e.correct) etats.set(e.motId, { motId: e.motId, boite: 1, prochaine: plusJours(debutJour(e.date), INTERVALLES[1]), erreurs: 1, essais: 1, derniere: e.date });
      continue;
    }
    const s: EtatMot = { ...avant, essais: avant.essais + 1, derniere: e.date };
    if (!e.correct) {
      s.boite = 1;
      s.erreurs += 1;
      s.prochaine = plusJours(debutJour(e.date), INTERVALLES[1]);
    } else if (avant.boite < MAITRISE && e.date >= avant.prochaine && (e.mode ?? 'ecrire') === 'ecrire') {
      // Une bonne réponse ne compte que si le mot était dû : réussir juste après l'avoir vu ne prouve pas qu'on le retient.
      s.boite = avant.boite + 1;
      s.prochaine = s.boite >= MAITRISE ? Number.POSITIVE_INFINITY : plusJours(debutJour(e.date), INTERVALLES[s.boite]);
    }
    etats.set(e.motId, s);
  }
  return etats;
}

/** Mots à réviser aujourd'hui, les plus en retard d'abord. */
export function motsDus(essais: Essai[], participantId: string, maintenant = Date.now()): string[] {
  return [...etatsRevision(essais, participantId).values()]
    .filter((s) => s.boite < MAITRISE && s.prochaine <= maintenant)
    .sort((a, b) => a.prochaine - b.prochaine || a.boite - b.boite || b.erreurs - a.erreurs)
    .map((s) => s.motId);
}

export interface ResumeRevision {
  dus: number;
  enCours: number;
  maitrises: number;
  /** Prochaine date de révision s'il n'y a rien à faire aujourd'hui. */
  prochaine?: number;
}

export function resumeRevision(essais: Essai[], participantId: string, maintenant = Date.now()): ResumeRevision {
  const etats = [...etatsRevision(essais, participantId).values()];
  const actifs = etats.filter((s) => s.boite < MAITRISE);
  const dus = actifs.filter((s) => s.prochaine <= maintenant).length;
  const futurs = actifs.filter((s) => s.prochaine > maintenant).map((s) => s.prochaine);
  return {
    dus,
    enCours: actifs.length,
    maitrises: etats.length - actifs.length,
    prochaine: dus === 0 && futurs.length ? Math.min(...futurs) : undefined,
  };
}
