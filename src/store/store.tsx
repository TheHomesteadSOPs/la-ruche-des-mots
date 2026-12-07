import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BANQUE } from '../data/banque';
import { classement, type BeeState } from '../engine/bee';
import { nouvelId } from '../engine/id';
import { appliquerEvenement, PROFIL_VIDE, solde, type Evenement, type Gains, type ProfilJeu, type Recompense } from '../engine/recompenses';
import type { Mot } from '../engine/types';
import {
  BAREME_DEFAUT,
  COULEURS,
  DONNEES_VIDES,
  EMOJIS,
  REGLAGES_DEFAUT,
  type Concours,
  type ConcoursEnCours,
  type Donnees,
  type EssaiPratique,
  type Liste,
  type Participant,
  type Reglages,
  type Tournoi,
} from './modeles';

const CLE = 'ruche-des-mots:donnees:v1';

export { nouvelId };

/** Moment à fêter à l'écran (badge, nouveau rang, série, récompense). */
export interface Celebration {
  id: string;
  emoji: string;
  titre: string;
  texte: string;
  son: 'badge' | 'niveau' | 'fanfare' | 'etoile';
  participant?: { nom: string; emoji: string; couleur: string };
}

interface Api {
  pret: boolean;
  donnees: Donnees;
  mots: Mot[];
  motParId: (id: string) => Mot | undefined;
  participantParId: (id: string) => Participant | undefined;
  ajouterParticipant: (p: Partial<Participant> & { nom: string }) => Participant;
  modifierParticipant: (id: string, p: Partial<Participant>) => void;
  supprimerParticipant: (id: string) => void;
  enregistrerListe: (l: Liste) => void;
  supprimerListe: (id: string) => void;
  creerTournoi: (t: Omit<Tournoi, 'id' | 'creeLe' | 'concoursIds' | 'statut'>) => Tournoi;
  modifierTournoi: (id: string, t: Partial<Tournoi>) => void;
  supprimerTournoi: (id: string) => void;
  sauverEnCours: (c: ConcoursEnCours | undefined) => void;
  terminerConcours: (c: ConcoursEnCours) => Concours;
  supprimerConcours: (id: string) => void;
  ajouterEssai: (e: EssaiPratique) => void;
  modifierReglages: (r: Partial<Reglages>) => void;
  effacerTout: () => Promise<void>;
  importer: (d: Donnees) => void;
  profil: (participantId: string) => ProfilJeu;
  /** Enregistre un événement de jeu et retourne ce qui a été gagné. */
  gagner: (participantId: string, e: Evenement) => Gains | undefined;
  enregistrerRecompense: (r: Recompense) => void;
  supprimerRecompense: (id: string) => void;
  /** Échange des étoiles contre une récompense. Retourne faux si le solde est insuffisant. */
  echanger: (recompenseId: string, participantId: string) => boolean;
  celebrations: Celebration[];
  retirerCelebration: (id: string) => void;
}

const Ctx = createContext<Api | null>(null);

export function migrer(brut: unknown): Donnees {
  const d = (brut && typeof brut === 'object' ? brut : {}) as Partial<Donnees>;
  return {
    ...DONNEES_VIDES,
    ...d,
    version: 1,
    participants: Array.isArray(d.participants) ? d.participants : [],
    listes: Array.isArray(d.listes) ? d.listes : [],
    concours: Array.isArray(d.concours) ? d.concours : [],
    tournois: Array.isArray(d.tournois) ? d.tournois : [],
    pratique: Array.isArray(d.pratique) ? d.pratique : [],
    reglages: { ...REGLAGES_DEFAUT, ...(d.reglages ?? {}) },
    profils: d.profils && typeof d.profils === 'object' ? d.profils : {},
    recompenses: Array.isArray(d.recompenses) ? d.recompenses : [],
    echanges: Array.isArray(d.echanges) ? d.echanges : [],
  };
}

/** Transforme des gains en moments à fêter. */
export function celebrationsPour(g: Gains, p?: Participant): Celebration[] {
  const qui = p ? { nom: p.nom, emoji: p.emoji, couleur: p.couleur } : undefined;
  const c: Celebration[] = [];
  if (g.rang) c.push({ id: nouvelId('f'), emoji: g.rang.emoji, titre: 'Nouveau rang !', texte: `${p?.nom ?? 'Tu'} devient « ${g.rang.nom} »`, son: 'niveau', participant: qui });
  for (const b of g.badges) c.push({ id: nouvelId('f'), emoji: b.emoji, titre: `Badge « ${b.nom} »`, texte: b.description, son: 'badge', participant: qui });
  if (g.serie && [3, 5, 7, 10, 14, 21, 30, 50, 100].includes(g.serie))
    c.push({ id: nouvelId('f'), emoji: '🔥', titre: `${g.serie} jours de suite !`, texte: 'Quelle belle série ! Reviens demain pour la continuer.', son: 'etoile', participant: qui });
  return c;
}

export function construireConcours(c: ConcoursEnCours, id = nouvelId('c')): Concours {
  const s: BeeState = c.etat;
  return {
    id,
    titre: c.titre,
    date: Date.now(),
    tournoiId: c.tournoiId,
    format: s.config.format,
    rondes: s.ronde,
    resultats: classement(s).map((r) => ({
      id: r.id,
      nom: c.noms[r.id] ?? '?',
      rang: r.rang,
      reussis: r.reussis,
      tentes: r.tentes,
      points: r.points,
      gagnant: r.gagnant,
    })),
    tentatives: s.tentatives.map((t) => ({ ...t, mot: c.mots?.[t.motId] ?? t.motId })),
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [donnees, setDonnees] = useState<Donnees>(DONNEES_VIDES);
  const [pret, setPret] = useState(false);
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  const ref = useRef<Donnees>(DONNEES_VIDES);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(CLE)
      .then((txt) => {
        if (txt) {
          ref.current = migrer(JSON.parse(txt));
          setDonnees(ref.current);
        }
      })
      .catch(() => {})
      .finally(() => setPret(true));
  }, []);

  useEffect(() => {
    if (!pret) return;
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => {
      AsyncStorage.setItem(CLE, JSON.stringify(donnees)).catch(() => {});
    }, 250);
  }, [donnees, pret]);

  // Les mises à jour passent par une référence pour que plusieurs changements dans le même
  // geste (ex. : récompenses de chaque participant à la fin d'un concours) s'additionnent.
  const maj = useCallback((f: (d: Donnees) => Donnees) => {
    ref.current = f(ref.current);
    setDonnees(ref.current);
  }, []);

  const feter = useCallback((c: Celebration[]) => {
    if (c.length && ref.current.reglages.recompenses) setCelebrations((x) => [...x, ...c]);
  }, []);

  const gagner = useCallback(
    (participantId: string, e: Evenement): Gains | undefined => {
      const d = ref.current;
      const p = d.participants.find((x) => x.id === participantId);
      // Récompenses désactivées : la progression est en pause (sauf un échange déjà confirmé).
      if (!p || (!d.reglages.recompenses && e.type !== 'echange')) return undefined;
      const { profil, gains } = appliquerEvenement(d.profils[participantId] ?? PROFIL_VIDE, e);
      maj((x) => ({ ...x, profils: { ...x.profils, [participantId]: profil } }));
      feter(celebrationsPour(gains, p));
      return gains;
    },
    [maj, feter],
  );

  const mots = useMemo(() => [...BANQUE, ...donnees.listes.flatMap((l) => l.mots)], [donnees.listes]);
  const index = useMemo(() => new Map(mots.map((m) => [m.id, m])), [mots]);
  const indexP = useMemo(() => new Map(donnees.participants.map((p) => [p.id, p])), [donnees.participants]);

  const api: Api = useMemo(
    () => ({
      pret,
      donnees,
      mots,
      motParId: (id) => index.get(id),
      participantParId: (id) => indexP.get(id),
      ajouterParticipant: (p) => {
        const n = donnees.participants.length;
        const nouveau: Participant = {
          id: nouvelId('p'),
          couleur: COULEURS[n % COULEURS.length],
          emoji: EMOJIS[n % EMOJIS.length],
          niveau: 1,
          creeLe: Date.now(),
          ...p,
          nom: p.nom.trim(),
        };
        maj((d) => ({ ...d, participants: [...d.participants, nouveau] }));
        return nouveau;
      },
      modifierParticipant: (id, p) =>
        maj((d) => ({ ...d, participants: d.participants.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      supprimerParticipant: (id) =>
        maj((d) => ({
          ...d,
          participants: d.participants.filter((x) => x.id !== id),
          pratique: d.pratique.filter((e) => e.participantId !== id),
          profils: Object.fromEntries(Object.entries(d.profils).filter(([k]) => k !== id)),
          echanges: d.echanges.filter((e) => e.participantId !== id),
          tournois: d.tournois.map((t) => ({ ...t, participantIds: t.participantIds.filter((x) => x !== id) })),
        })),
      enregistrerListe: (l) =>
        maj((d) => ({
          ...d,
          listes: d.listes.some((x) => x.id === l.id) ? d.listes.map((x) => (x.id === l.id ? l : x)) : [...d.listes, l],
        })),
      supprimerListe: (id) => maj((d) => ({ ...d, listes: d.listes.filter((x) => x.id !== id) })),
      creerTournoi: (t) => {
        const nouveau: Tournoi = { ...t, id: nouvelId('t'), creeLe: Date.now(), concoursIds: [], statut: 'actif', bareme: t.bareme?.length ? t.bareme : BAREME_DEFAUT };
        maj((d) => ({ ...d, tournois: [nouveau, ...d.tournois] }));
        return nouveau;
      },
      modifierTournoi: (id, t) => {
        maj((d) => ({ ...d, tournois: d.tournois.map((x) => (x.id === id ? { ...x, ...t } : x)) }));
        const tournoi = ref.current.tournois.find((x) => x.id === id);
        if (tournoi && t.statut === 'termine' && !tournoi.couronne) {
          const d = ref.current;
          const tableau = classementTournoi(tournoi, d.concours, (pid) => d.participants.find((p) => p.id === pid)?.nom ?? '?');
          const premiers = tableau.filter((e) => e.rang === 1 && e.points > 0);
          if (premiers.length === 1) {
            maj((x) => ({ ...x, tournois: x.tournois.map((y) => (y.id === id ? { ...y, couronne: premiers[0].id } : y)) }));
            gagner(premiers[0].id, { type: 'tournoi', date: Date.now() });
          }
        }
      },
      supprimerTournoi: (id) =>
        maj((d) => ({
          ...d,
          tournois: d.tournois.filter((x) => x.id !== id),
          concours: d.concours.map((c) => (c.tournoiId === id ? { ...c, tournoiId: undefined } : c)),
        })),
      sauverEnCours: (c) => maj((d) => ({ ...d, enCours: c })),
      terminerConcours: (c) => {
        const concours = construireConcours(c);
        maj((d) => ({
          ...d,
          enCours: undefined,
          concours: [concours, ...d.concours],
          tournois: c.tournoiId
            ? d.tournois.map((t) => (t.id === c.tournoiId ? { ...t, concoursIds: [...t.concoursIds, concours.id] } : t))
            : d.tournois,
        }));
        for (const r of concours.resultats) {
          gagner(r.id, { type: 'concours', reussis: r.reussis, tentes: r.tentes, gagnant: r.gagnant, date: concours.date });
        }
        return concours;
      },
      supprimerConcours: (id) =>
        maj((d) => ({
          ...d,
          concours: d.concours.filter((c) => c.id !== id),
          tournois: d.tournois.map((t) => ({ ...t, concoursIds: t.concoursIds.filter((x) => x !== id) })),
        })),
      ajouterEssai: (e) => maj((d) => ({ ...d, pratique: [...d.pratique, e].slice(-5000) })),
      modifierReglages: (r) => maj((d) => ({ ...d, reglages: { ...d.reglages, ...r } })),
      effacerTout: async () => {
        await AsyncStorage.removeItem(CLE).catch(() => {});
        maj(() => ({ ...DONNEES_VIDES, reglages: { ...REGLAGES_DEFAUT, avisVu: true } }));
      },
      importer: (d) => maj(() => migrer(d)),
      profil: (pid) => donnees.profils[pid] ?? PROFIL_VIDE,
      gagner,
      enregistrerRecompense: (r) =>
        maj((d) => ({
          ...d,
          recompenses: d.recompenses.some((x) => x.id === r.id) ? d.recompenses.map((x) => (x.id === r.id ? r : x)) : [...d.recompenses, r],
        })),
      supprimerRecompense: (id) => maj((d) => ({ ...d, recompenses: d.recompenses.filter((x) => x.id !== id) })),
      echanger: (recompenseId, participantId) => {
        const d = ref.current;
        const r = d.recompenses.find((x) => x.id === recompenseId);
        const p = d.participants.find((x) => x.id === participantId);
        if (!r || !p || solde(d.profils[participantId] ?? PROFIL_VIDE) < r.cout) return false;
        const date = Date.now();
        maj((x) => ({
          ...x,
          echanges: [{ id: nouvelId('e'), recompenseId, participantId, nom: r.nom, emoji: r.emoji, cout: r.cout, date }, ...x.echanges].slice(0, 500),
        }));
        feter([{ id: nouvelId('f'), emoji: r.emoji, titre: 'Récompense débloquée !', texte: `${p.nom} a gagné : ${r.nom}`, son: 'fanfare', participant: { nom: p.nom, emoji: p.emoji, couleur: p.couleur } }]);
        gagner(participantId, { type: 'echange', cout: r.cout, date });
        return true;
      },
      celebrations,
      retirerCelebration: (id) => setCelebrations((x) => x.filter((c) => c.id !== id)),
    }),
    [pret, donnees, mots, index, indexP, maj, gagner, feter, celebrations],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): Api {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore doit être utilisé dans <StoreProvider>.');
  return v;
}

/** Classement cumulatif d'un tournoi. */
export function classementTournoi(t: Tournoi, concours: Concours[], noms: (id: string) => string) {
  const manches = concours.filter((c) => t.concoursIds.includes(c.id));
  const tot = new Map<string, { id: string; nom: string; points: number; victoires: number; reussis: number; tentes: number; manches: number }>();
  for (const id of t.participantIds) tot.set(id, { id, nom: noms(id), points: 0, victoires: 0, reussis: 0, tentes: 0, manches: 0 });
  for (const c of manches) {
    for (const r of c.resultats) {
      const e = tot.get(r.id) ?? { id: r.id, nom: r.nom, points: 0, victoires: 0, reussis: 0, tentes: 0, manches: 0 };
      e.points += t.bareme[r.rang - 1] ?? 0;
      e.victoires += r.gagnant ? 1 : 0;
      e.reussis += r.reussis;
      e.tentes += r.tentes;
      e.manches += 1;
      tot.set(r.id, e);
    }
  }
  const liste = [...tot.values()].sort((a, b) => b.points - a.points || b.victoires - a.victoires || b.reussis - a.reussis);
  const res: (typeof liste[number] & { rang: number })[] = [];
  liste.forEach((e, i) => {
    const p = liste[i - 1];
    const egal = p && p.points === e.points && p.victoires === e.victoires && p.reussis === e.reussis;
    res.push({ ...e, rang: egal ? res[i - 1].rang : i + 1 });
  });
  return res;
}
