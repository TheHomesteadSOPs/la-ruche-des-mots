import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import type { Reglages } from '../store/modeles';

/** Effets sonores générés par synthèse pour l'app (voir assets/sons/LICENCE-SONS.md). */
const SOURCES = {
  applaudissements: require('../../assets/sons/applaudissements.mp3'),
  fanfare: require('../../assets/sons/fanfare.mp3'),
  tambour: require('../../assets/sons/tambour.mp3'),
  'bonne-reponse': require('../../assets/sons/bonne-reponse.mp3'),
  erreur: require('../../assets/sons/erreur.mp3'),
  etoile: require('../../assets/sons/etoile.mp3'),
  niveau: require('../../assets/sons/niveau.mp3'),
  badge: require('../../assets/sons/badge.mp3'),
  combo: require('../../assets/sons/combo.mp3'),
  elimine: require('../../assets/sons/elimine.mp3'),
  tic: require('../../assets/sons/tic.mp3'),
  victoire: require('../../assets/sons/victoire.mp3'),
} as const;

export type Son = keyof typeof SOURCES;

const lecteurs = new Map<Son, AudioPlayer>();
let modePret = false;

function lecteur(son: Son): AudioPlayer {
  let p = lecteurs.get(son);
  if (!p) {
    p = createAudioPlayer(SOURCES[son]);
    p.volume = son === 'tic' ? 0.5 : 0.9;
    lecteurs.set(son, p);
  }
  return p;
}

/** Joue un effet sonore, sauf si les sons sont coupés dans les réglages. */
export function jouer(son: Son, r: Pick<Reglages, 'sons'>, delai = 0) {
  if (!r.sons) return;
  const go = () => {
    try {
      if (!modePret) {
        modePret = true;
        setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
      }
      const p = lecteur(son);
      p.seekTo(0)
        .catch(() => {})
        .finally(() => p.play());
    } catch {
      // Un son raté ne doit jamais bloquer le jeu.
    }
  };
  if (delai > 0) setTimeout(go, delai);
  else go();
}

export function arreterSons() {
  for (const p of lecteurs.values()) {
    try {
      p.pause();
    } catch {
      // ignoré
    }
  }
}
