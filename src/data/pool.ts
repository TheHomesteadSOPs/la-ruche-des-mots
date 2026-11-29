import type { Mot } from '../engine/types';
import { BANQUE } from './banque';

/** Prépare les paliers de mots d'un concours à partir des niveaux et des listes choisis. */
export function construirePool(niveaux: number[], listes: { mots: Mot[] }[]) {
  const tries = [...niveaux].sort((a, b) => a - b);
  const paliers = [
    ...tries.map((n) => BANQUE.filter((m) => m.niveau === n).map((m) => m.id)),
    ...listes.map((l) => l.mots.map((m) => m.id)),
  ].filter((p) => p.length > 0);
  const max = tries.length ? tries[tries.length - 1] : 0;
  const niveauChamp = Math.min(6, max + 1);
  const champ = max > 0 ? BANQUE.filter((m) => m.niveau === niveauChamp || m.niveau === max).map((m) => m.id) : [];
  const valeurs: Record<string, number> = {};
  BANQUE.forEach((m) => (valeurs[m.id] = m.niveau));
  listes.forEach((l) => l.mots.forEach((m) => (valeurs[m.id] = 2)));
  return { paliers, champ, valeurs };
}

