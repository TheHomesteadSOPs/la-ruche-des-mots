import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BANQUE } from '../data/banque';
import { classement, type BeeState } from '../engine/bee';
import { nouvelId } from '../engine/id';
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
  };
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
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(CLE)
      .then((txt) => {
        if (txt) setDonnees(migrer(JSON.parse(txt)));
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

  const maj = useCallback((f: (d: Donnees) => Donnees) => setDonnees((d) => f(d)), []);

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
      modifierTournoi: (id, t) => maj((d) => ({ ...d, tournois: d.tournois.map((x) => (x.id === id ? { ...x, ...t } : x)) })),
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
        setDonnees({ ...DONNEES_VIDES, reglages: { ...REGLAGES_DEFAUT, avisVu: true } });
      },
      importer: (d) => setDonnees(migrer(d)),
    }),
    [pret, donnees, mots, index, indexP, maj],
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
