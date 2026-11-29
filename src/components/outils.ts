import { Alert, Platform } from 'react-native';

export function confirmer(titre: string, message: string, ok: () => void, libelle = 'Supprimer') {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (globalThis.confirm?.(`${titre}\n\n${message}`)) ok();
    return;
  }
  Alert.alert(titre, message, [
    { text: 'Annuler', style: 'cancel' },
    { text: libelle, style: 'destructive', onPress: ok },
  ]);
}


/** Mots dont la dernière tentative en pratique était ratée. */
export function motsARevoir(pratique: { participantId: string; motId: string; correct: boolean; date: number }[], participantId: string): string[] {
  const dernier = new Map<string, boolean>();
  for (const e of pratique.filter((x) => x.participantId === participantId).sort((a, b) => a.date - b.date)) dernier.set(e.motId, e.correct);
  return [...dernier.entries()].filter(([, ok]) => !ok).map(([id]) => id);
}


export function melanger<T>(t: T[]): T[] {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function dateFr(ts: number): string {
  return new Date(ts).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function rangTexte(n: number): string {
  return n === 1 ? '1er' : `${n}e`;
}

export function medaille(n: number): string {
  return n === 1 ? '🥇' : n === 2 ? '🥈' : n === 3 ? '🥉' : rangTexte(n);
}
