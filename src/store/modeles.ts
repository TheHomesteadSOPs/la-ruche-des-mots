import type { BeeConfig, BeeState } from '../engine/bee';
import type { Echange, ProfilJeu, Recompense } from '../engine/recompenses';
import type { ModePratique } from '../engine/revision';
import type { Mot } from '../engine/types';

export interface Participant {
  id: string;
  /** Prénom ou pseudonyme seulement : aucune autre donnée personnelle n'est demandée. */
  nom: string;
  couleur: string;
  emoji: string;
  niveau: number;
  groupe?: string;
  creeLe: number;
}

export interface Liste {
  id: string;
  nom: string;
  description?: string;
  mots: Mot[];
  creeLe: number;
}

export interface ResultatParticipant {
  id: string;
  nom: string;
  rang: number;
  reussis: number;
  tentes: number;
  points: number;
  gagnant: boolean;
}

export interface Concours {
  id: string;
  titre: string;
  date: number;
  tournoiId?: string;
  format: BeeConfig['format'];
  rondes: number;
  resultats: ResultatParticipant[];
  tentatives: { ronde: number; spellerId: string; motId: string; mot: string; correct: boolean; championnat?: boolean }[];
}

export interface Tournoi {
  id: string;
  nom: string;
  participantIds: string[];
  /** Points accordés selon le rang (index 0 = 1re place). */
  bareme: number[];
  concoursIds: string[];
  statut: 'actif' | 'termine';
  creeLe: number;
  /** Participant à qui la couronne du tournoi a déjà été remise (pour ne pas la donner deux fois). */
  couronne?: string;
  config?: Partial<BeeConfig> & { niveaux?: number[]; listeIds?: string[] };
}

export interface EssaiPratique {
  participantId: string;
  motId: string;
  correct: boolean;
  date: number;
  /** Ce qui a été écrit ou choisi (pour l'analyse des erreurs). */
  reponse?: string;
  /** Jeu utilisé (écrire par défaut). */
  mode?: ModePratique;
}

export interface Reglages {
  voix: 'fr-CA' | 'fr-FR';
  debit: number;
  haptique: boolean;
  lireAuto: boolean;
  minuterieDefaut: number;
  accepteRectifiee: boolean;
  avisVu: boolean;
  /** Effets sonores (applaudissements, trompettes…). */
  sons: boolean;
  /** Confettis et animations. */
  animations: boolean;
  /** Étoiles, badges, rangs et récompenses. Facultatif. */
  recompenses: boolean;
}

export interface ConcoursEnCours {
  titre: string;
  tournoiId?: string;
  etat: BeeState;
  historique: BeeState[];
  noms: Record<string, string>;
  /** Graphie des mots utilisés, pour l'historique. */
  mots?: Record<string, string>;
}

export interface Donnees {
  version: 1;
  participants: Participant[];
  listes: Liste[];
  concours: Concours[];
  tournois: Tournoi[];
  pratique: EssaiPratique[];
  reglages: Reglages;
  enCours?: ConcoursEnCours;
  /** Progression de chaque participant dans le système de récompenses. */
  profils: Record<string, ProfilJeu>;
  recompenses: Recompense[];
  echanges: Echange[];
}

export const REGLAGES_DEFAUT: Reglages = {
  voix: 'fr-CA',
  debit: 0.9,
  haptique: true,
  lireAuto: true,
  minuterieDefaut: 60,
  accepteRectifiee: true,
  avisVu: false,
  sons: true,
  animations: true,
  recompenses: true,
};

export const DONNEES_VIDES: Donnees = {
  version: 1,
  participants: [],
  listes: [],
  concours: [],
  tournois: [],
  pratique: [],
  reglages: REGLAGES_DEFAUT,
  profils: {},
  recompenses: [],
  echanges: [],
};

export const BAREME_DEFAUT = [10, 8, 6, 5, 4, 3, 2, 1];

export const COULEURS = ['#F2A900', '#E4572E', '#29335C', '#17BEBB', '#76B041', '#8E44AD', '#D81E5B', '#3A86FF'];
export const EMOJIS = ['🐝', '🦊', '🦉', '🐻', '🐸', '🦌', '🐢', '🦋', '🐳', '🦄', '🐧', '🐱'];
