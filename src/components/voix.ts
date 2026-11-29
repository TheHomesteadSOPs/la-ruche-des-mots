import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import type { Reglages } from '../store/modeles';

/** Lit un texte à voix haute avec la synthèse vocale de l'appareil (aucune donnée n'est transmise). */
export function dire(texte: string, r: Pick<Reglages, 'voix' | 'debit'>) {
  Speech.stop();
  Speech.speak(texte, { language: r.voix, rate: r.debit, pitch: 1.0 });
}

export function silence() {
  Speech.stop();
}

export function vibrer(r: Pick<Reglages, 'haptique'>, type: 'succes' | 'erreur' | 'leger' = 'leger') {
  if (!r.haptique || Platform.OS === 'web') return;
  if (type === 'succes') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else if (type === 'erreur') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
