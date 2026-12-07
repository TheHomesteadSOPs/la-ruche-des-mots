/**
 * Système de récompenses (facultatif) : étoiles, expérience, rangs, séries de jours et badges.
 * Moteur pur : aucune dépendance à React ni au stockage, pour être testé facilement.
 */

export interface ProfilJeu {
  /** Étoiles gagnées depuis le début (cumul, jamais diminué). */
  etoiles: number;
  /** Étoiles échangées contre des récompenses. */
  depensees: number;
  /** Points d'expérience : déterminent le rang. */
  xp: number;
  /** Jours consécutifs d'activité. */
  serie: number;
  meilleureSerie: number;
  /** Dernier jour d'activité, au format AAAA-MM-JJ (heure locale). */
  dernierJour?: string;
  meilleurCombo: number;
  motsReussis: number;
  motsTentes: number;
  motsAccents: number;
  sessionsParfaites: number;
  victoires: number;
  tournoisGagnes: number;
  echanges: number;
  /** Niveaux de la banque où au moins un mot a été réussi. */
  niveauxReussis: number[];
  /** Badges obtenus : identifiant → date d'obtention. */
  badges: Record<string, number>;
}

export const PROFIL_VIDE: ProfilJeu = {
  etoiles: 0,
  depensees: 0,
  xp: 0,
  serie: 0,
  meilleureSerie: 0,
  meilleurCombo: 0,
  motsReussis: 0,
  motsTentes: 0,
  motsAccents: 0,
  sessionsParfaites: 0,
  victoires: 0,
  tournoisGagnes: 0,
  echanges: 0,
  niveauxReussis: [],
  badges: {},
};

export type Evenement =
  | { type: 'mot'; correct: boolean; niveau: number; mot: string; combo: number; date: number }
  | { type: 'session'; reussis: number; total: number; date: number }
  | { type: 'concours'; reussis: number; tentes: number; gagnant: boolean; date: number }
  | { type: 'tournoi'; date: number }
  | { type: 'echange'; cout: number; date: number };

export interface Rang {
  min: number;
  nom: string;
  emoji: string;
}

export const RANGS: Rang[] = [
  { min: 0, nom: 'Œuf de la ruche', emoji: '🥚' },
  { min: 100, nom: 'Petite larve', emoji: '🐛' },
  { min: 300, nom: 'Jeune abeille', emoji: '🐝' },
  { min: 700, nom: 'Butineuse', emoji: '🌼' },
  { min: 1500, nom: 'Faiseuse de miel', emoji: '🍯' },
  { min: 3000, nom: 'Gardienne de la ruche', emoji: '🛡️' },
  { min: 6000, nom: 'Reine des mots', emoji: '👑' },
];

export interface Badge {
  id: string;
  emoji: string;
  nom: string;
  description: string;
  obtenu: (p: ProfilJeu) => boolean;
}

export const BADGES: Badge[] = [
  { id: 'premier-mot', emoji: '🌱', nom: 'Premier pas', description: 'Réussir son premier mot.', obtenu: (p) => p.motsReussis >= 1 },
  { id: 'mots-50', emoji: '📚', nom: 'Bibliothèque', description: 'Réussir 50 mots.', obtenu: (p) => p.motsReussis >= 50 },
  { id: 'mots-200', emoji: '🧠', nom: 'Grosse tête', description: 'Réussir 200 mots.', obtenu: (p) => p.motsReussis >= 200 },
  { id: 'mots-500', emoji: '🏛️', nom: 'Dictionnaire vivant', description: 'Réussir 500 mots.', obtenu: (p) => p.motsReussis >= 500 },
  { id: 'combo-5', emoji: '🔥', nom: 'En feu !', description: 'Réussir 5 mots de suite.', obtenu: (p) => p.meilleurCombo >= 5 },
  { id: 'combo-10', emoji: '☄️', nom: 'Inarrêtable', description: 'Réussir 10 mots de suite.', obtenu: (p) => p.meilleurCombo >= 10 },
  { id: 'parfait', emoji: '💯', nom: 'Sans faute', description: 'Finir une pratique d’au moins 5 mots sans erreur.', obtenu: (p) => p.sessionsParfaites >= 1 },
  { id: 'parfait-5', emoji: '✨', nom: 'Perfection', description: 'Finir 5 pratiques sans erreur.', obtenu: (p) => p.sessionsParfaites >= 5 },
  { id: 'serie-3', emoji: '✅', nom: 'Fidèle au poste', description: 'Pratiquer 3 jours de suite.', obtenu: (p) => p.meilleureSerie >= 3 },
  { id: 'serie-7', emoji: '🗓️', nom: 'Semaine complète', description: 'Pratiquer 7 jours de suite.', obtenu: (p) => p.meilleureSerie >= 7 },
  { id: 'serie-30', emoji: '🌟', nom: 'Abeille assidue', description: 'Pratiquer 30 jours de suite.', obtenu: (p) => p.meilleureSerie >= 30 },
  { id: 'accents-20', emoji: '🎩', nom: 'As des accents', description: 'Réussir 20 mots qui ont un accent ou une cédille.', obtenu: (p) => p.motsAccents >= 20 },
  { id: 'championnat', emoji: '⚡', nom: 'Mot de champion', description: 'Réussir un mot du niveau Championnat.', obtenu: (p) => p.niveauxReussis.includes(6) },
  { id: 'tous-niveaux', emoji: '🌈', nom: 'Grand voyage', description: 'Réussir un mot dans chacun des 6 niveaux.', obtenu: (p) => [1, 2, 3, 4, 5, 6].every((n) => p.niveauxReussis.includes(n)) },
  { id: 'victoire', emoji: '🏆', nom: 'Première victoire', description: 'Gagner un concours.', obtenu: (p) => p.victoires >= 1 },
  { id: 'victoires-5', emoji: '🥇', nom: 'Collection de trophées', description: 'Gagner 5 concours.', obtenu: (p) => p.victoires >= 5 },
  { id: 'tournoi', emoji: '👑', nom: 'Couronne du tournoi', description: 'Remporter un tournoi.', obtenu: (p) => p.tournoisGagnes >= 1 },
  { id: 'etoiles-100', emoji: '⭐', nom: 'Pluie d’étoiles', description: 'Gagner 100 étoiles.', obtenu: (p) => p.etoiles >= 100 },
  { id: 'echange', emoji: '🎁', nom: 'Bien mérité', description: 'Échanger des étoiles contre une récompense.', obtenu: (p) => p.echanges >= 1 },
];

/** Barème des étoiles et de l'expérience, pour l'écran d'explication. */
export const BAREME = {
  motReussi: 1,
  bonusCombo: 2, // à chaque tranche de 5 mots réussis de suite
  sessionTerminee: 2,
  sessionParfaite: 5,
  participationConcours: 2,
  victoireConcours: 10,
  victoireTournoi: 20,
};

const ACCENTS = /[àâäéèêëîïôöùûüÿçœæ]/i;

export function jourLocal(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function joursEntre(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/** Série en cours à une date donnée : elle tombe à 0 si une journée complète a été manquée. */
export function serieActuelle(p: ProfilJeu, maintenant = Date.now()): number {
  if (!p.dernierJour) return 0;
  return joursEntre(p.dernierJour, jourLocal(maintenant)) <= 1 ? p.serie : 0;
}

export function rangPour(xp: number): Rang {
  let r = RANGS[0];
  for (const x of RANGS) if (xp >= x.min) r = x;
  return r;
}

export function rangSuivant(xp: number): Rang | undefined {
  return RANGS.find((r) => r.min > xp);
}

/** Progression (0 à 1) vers le rang suivant. */
export function progressionRang(xp: number): number {
  const r = rangPour(xp);
  const s = rangSuivant(xp);
  if (!s) return 1;
  return (xp - r.min) / (s.min - r.min);
}

export function solde(p: ProfilJeu): number {
  return p.etoiles - p.depensees;
}

export interface Gains {
  etoiles: number;
  xp: number;
  badges: Badge[];
  rang?: Rang;
  serie?: number;
}

function majSerie(p: ProfilJeu, date: number): ProfilJeu {
  const jour = jourLocal(date);
  if (p.dernierJour === jour) return p;
  const ecart = p.dernierJour ? joursEntre(p.dernierJour, jour) : Infinity;
  const serie = ecart === 1 ? p.serie + 1 : 1;
  return { ...p, dernierJour: jour, serie, meilleureSerie: Math.max(p.meilleureSerie, serie) };
}

/** Applique un événement au profil et retourne le nouveau profil avec ce qui a été gagné. */
export function appliquerEvenement(avant: ProfilJeu, e: Evenement): { profil: ProfilJeu; gains: Gains } {
  let p: ProfilJeu = { ...PROFIL_VIDE, ...avant, niveauxReussis: [...(avant.niveauxReussis ?? [])], badges: { ...(avant.badges ?? {}) } };
  let etoiles = 0;
  let xp = 0;
  const serieAvant = p.serie;

  switch (e.type) {
    case 'mot':
      p = majSerie(p, e.date);
      p.motsTentes += 1;
      if (e.correct) {
        p.motsReussis += 1;
        etoiles += BAREME.motReussi;
        if (e.combo > 0 && e.combo % 5 === 0) etoiles += BAREME.bonusCombo;
        xp += 10 + 2 * Math.max(0, e.niveau);
        if (ACCENTS.test(e.mot)) p.motsAccents += 1;
        if (e.niveau >= 1 && !p.niveauxReussis.includes(e.niveau)) p.niveauxReussis.push(e.niveau);
        p.meilleurCombo = Math.max(p.meilleurCombo, e.combo);
      } else {
        xp += 2; // l'effort compte aussi
      }
      break;
    case 'session':
      if (e.total > 0) {
        etoiles += BAREME.sessionTerminee;
        xp += 10;
        if (e.total >= 5 && e.reussis === e.total) {
          etoiles += BAREME.sessionParfaite;
          xp += 30;
          p.sessionsParfaites += 1;
        }
      }
      break;
    case 'concours':
      p = majSerie(p, e.date);
      p.motsReussis += e.reussis;
      p.motsTentes += e.tentes;
      etoiles += BAREME.participationConcours + e.reussis * BAREME.motReussi;
      xp += 20 + 10 * e.reussis;
      if (e.gagnant) {
        p.victoires += 1;
        etoiles += BAREME.victoireConcours;
        xp += 50;
      }
      break;
    case 'tournoi':
      p.tournoisGagnes += 1;
      etoiles += BAREME.victoireTournoi;
      xp += 150;
      break;
    case 'echange':
      p.depensees += e.cout;
      p.echanges += 1;
      break;
  }

  const rangAvant = rangPour(p.xp);
  p.etoiles += etoiles;
  p.xp += xp;
  const rangApres = rangPour(p.xp);

  const nouveaux: Badge[] = [];
  for (const b of BADGES) {
    if (!p.badges[b.id] && b.obtenu(p)) {
      p.badges[b.id] = e.date;
      nouveaux.push(b);
    }
  }

  return {
    profil: p,
    gains: {
      etoiles,
      xp,
      badges: nouveaux,
      rang: rangApres.min > rangAvant.min ? rangApres : undefined,
      serie: p.serie > serieAvant && p.serie > 1 ? p.serie : undefined,
    },
  };
}

/** Récompense définie par un parent ou un enseignant. */
export interface Recompense {
  id: string;
  nom: string;
  emoji: string;
  cout: number;
  /** Participants visés ; vide = tout le monde. */
  participantIds: string[];
  creeLe: number;
}

export interface Echange {
  id: string;
  recompenseId: string;
  participantId: string;
  nom: string;
  emoji: string;
  cout: number;
  date: number;
}

export const SUGGESTIONS: Omit<Recompense, 'id' | 'creeLe' | 'participantIds'>[] = [
  { nom: 'Choisir le dessert', emoji: '🍦', cout: 20 },
  { nom: '30 minutes d’écran de plus', emoji: '📱', cout: 30 },
  { nom: 'Choisir le film de la soirée', emoji: '🎬', cout: 40 },
  { nom: 'Jeu de société avec un parent', emoji: '🎲', cout: 35 },
  { nom: 'Se coucher 15 minutes plus tard', emoji: '🌙', cout: 25 },
  { nom: 'Sortie au parc', emoji: '🛝', cout: 60 },
  { nom: 'Petite surprise', emoji: '🎁', cout: 100 },
];

/** Question simple pour s'assurer qu'un adulte confirme (barrière parentale). */
export function questionParent(alea: () => number = Math.random): { question: string; reponse: number } {
  const a = 6 + Math.floor(alea() * 4); // 6 à 9
  const b = 6 + Math.floor(alea() * 4);
  return { question: `Combien font ${a} × ${b} ?`, reponse: a * b };
}
