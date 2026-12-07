"""Génère tous les effets sonores de La Ruche des mots par synthèse.

Aucun échantillon externe n'est utilisé : chaque son est calculé à partir de
formes d'onde (sinus, bruit, harmoniques). Les fichiers produits appartiennent
donc entièrement au projet (voir assets/sons/LICENCE-SONS.md).

Utilisation : python3 outils/sons/generer_sons.py  (nécessite numpy et ffmpeg)
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100
RNG = np.random.default_rng(2026)
SORTIE = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'sons')


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.1, sustain=1.0):
    """Enveloppe attaque / maintien / relâchement (en secondes)."""
    e = np.ones(n) * sustain
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, sustain, na)
    if nr < n:
        e[-nr:] = np.linspace(sustain, 0, nr)
    return e


def note(f):
    return 440.0 * 2 ** ((f - 69) / 12)


def mix(piste, son, debut):
    i = int(debut * SR)
    fin = i + len(son)
    if fin > len(piste):
        piste = np.concatenate([piste, np.zeros(fin - len(piste))])
    piste[i:fin] += son
    return piste


def cloche(f, d=0.9, amp=0.5):
    x = t(d)
    s = sum(a * np.sin(2 * np.pi * f * m * x) * np.exp(-x * k) for m, a, k in [(1, 1, 4), (2.01, 0.45, 6), (3.0, 0.25, 9), (4.2, 0.12, 12)])
    return amp * s * env(len(x), 0.002, 0.05)


def cuivre(f, d, amp=0.35, vibrato=True):
    """Trompette de synthèse : harmoniques riches, attaque cuivrée, léger vibrato."""
    x = t(d)
    vib = 1 + (0.006 * np.sin(2 * np.pi * 5.5 * x) * np.clip((x - 0.12) * 4, 0, 1) if vibrato else 0)
    phase = 2 * np.pi * f * np.cumsum(vib) / SR
    # Brillance qui s'ouvre à l'attaque.
    brill = np.clip(x / 0.05, 0, 1)
    s = np.zeros_like(x)
    for h in range(1, 12):
        s += (1 / h ** (1.1 - 0.5 * brill)) * np.sin(h * phase)
    s = np.tanh(1.6 * s) * 0.6
    return amp * s * env(len(x), 0.025, min(0.08, d / 3))


def claquement():
    """Un battement de mains : bruit filtré, très court."""
    d = 0.09
    x = t(d)
    b = RNG.standard_normal(len(x))
    # Filtre passe-bande grossier (différence de moyennes mobiles).
    k1, k2 = 3, 18
    b = np.convolve(b, np.ones(k1) / k1, 'same') - np.convolve(b, np.ones(k2) / k2, 'same')
    return b * np.exp(-x * 55) * RNG.uniform(0.5, 1.0)


def applaudissements(duree=2.2, densite=22):
    piste = np.zeros(int(SR * (duree + 0.2)))
    n = int(duree * densite)
    for _ in range(n):
        u = RNG.uniform(0, 1)
        piste = mix(piste, claquement() * (1 - 0.6 * u ** 2), u * duree)
    return piste * env(len(piste), 0.05, 0.6)


def fanfare():
    G4, C5, E5, G5 = note(67), note(72), note(76), note(79)
    piste = np.zeros(1)
    seq = [(G4, 0.0, 0.13), (C5, 0.15, 0.13), (E5, 0.30, 0.13), (G5, 0.45, 0.3), (E5, 0.78, 0.14), (G5, 0.95, 0.9)]
    for f, deb, d in seq:
        piste = mix(piste, cuivre(f, d), deb)
        piste = mix(piste, cuivre(f / 2, d, 0.15, False), deb)  # 2e trompette à l'octave
    # Accord final
    for f in (C5, E5):
        piste = mix(piste, cuivre(f, 0.9, 0.18), 0.95)
    return piste


def tambour():
    """Roulement de tambour qui monte, puis coup final."""
    piste = np.zeros(1)
    deb, i = 0.0, 0
    while deb < 1.4:
        x = t(0.06)
        coup = RNG.standard_normal(len(x)) * np.exp(-x * 60) * (0.25 + 0.5 * deb / 1.4)
        coup += 0.3 * np.sin(2 * np.pi * 180 * x) * np.exp(-x * 40)
        piste = mix(piste, coup * 0.5, deb)
        deb += 0.045 - 0.012 * (deb / 1.4)
        i += 1
    x = t(0.6)
    final = (RNG.standard_normal(len(x)) * 0.5 + np.sin(2 * np.pi * 90 * x)) * np.exp(-x * 7)
    return mix(piste, final * 0.6, deb)


def arpege(notes, ecart, d=0.6, amp=0.4):
    piste = np.zeros(1)
    for i, n in enumerate(notes):
        piste = mix(piste, cloche(note(n), d, amp), i * ecart)
    return piste


def bonne_reponse():
    return arpege([84, 88], 0.09, 0.7, 0.45)


def erreur():
    """« Boing » doux qui descend : pas de son agressif pour les enfants."""
    x = t(0.45)
    f = 330 * np.exp(-x * 2.2)
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(phase) + 0.3 * np.sin(2 * phase)
    return 0.4 * s * env(len(x), 0.01, 0.2)


def etoile():
    piste = arpege([91, 95, 98, 103], 0.045, 0.45, 0.25)
    x = np.arange(len(piste)) / SR
    return piste * (0.7 + 0.3 * np.sin(2 * np.pi * 14 * x))


def niveau():
    piste = arpege([72, 76, 79, 84, 88, 91], 0.07, 0.8, 0.3)
    for n in (72, 76, 79, 84):
        piste = mix(piste, cuivre(note(n), 0.8, 0.09, False), 0.45)
    return piste


def badge():
    piste = arpege([79, 84, 88], 0.12, 1.2, 0.35)
    return mix(piste, cloche(note(96), 1.0, 0.2), 0.36)


def combo():
    x = t(0.35)
    f = 500 * np.exp(x * 4)
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = 0.25 * np.sin(phase) * env(len(x), 0.01, 0.1)
    return mix(s, cloche(note(96), 0.5, 0.25), 0.3)


def elimine():
    """« Oh non ! » en deux notes de trombone descendantes, douces."""
    piste = np.zeros(1)
    for i, n in enumerate([62, 61, 60]):
        piste = mix(piste, cuivre(note(n) / 2, 0.32 if i < 2 else 0.7, 0.3), i * 0.34)
    return piste


def tic():
    x = t(0.05)
    return 0.4 * np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 120)


def victoire():
    piste = fanfare()
    return mix(piste, applaudissements(2.6, 30) * 0.8, 0.9)


SONS = {
    'applaudissements': applaudissements,
    'fanfare': fanfare,
    'tambour': tambour,
    'bonne-reponse': bonne_reponse,
    'erreur': erreur,
    'etoile': etoile,
    'niveau': niveau,
    'badge': badge,
    'combo': combo,
    'elimine': elimine,
    'tic': tic,
    'victoire': victoire,
}


def ecrire(nom, s):
    s = s / max(1e-9, np.max(np.abs(s))) * 0.89  # normalisation (-1 dBFS)
    os.makedirs(SORTIE, exist_ok=True)
    tmp = os.path.join(SORTIE, f'{nom}.wav')
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((s * 32767).astype('<i2').tobytes())
    mp3 = os.path.join(SORTIE, f'{nom}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '96k', mp3], check=True)
    os.remove(tmp)
    print(mp3)


if __name__ == '__main__':
    noms = sys.argv[1:] or list(SONS)
    for n in noms:
        ecrire(n, SONS[n]())
