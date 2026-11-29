import { describe, expect, test } from '@jest/globals';
import { appliquer, classement, CONFIG_DEFAUT, demarrer, participantCourant, type BeeConfig, type BeeState } from '../src/engine/bee';

const mots = (n: number, p = 'm') => Array.from({ length: n }, (_, i) => `${p}${i}`);
const base = (c: Partial<BeeConfig> = {}, participants = ['a', 'b', 'c']) =>
  demarrer({ config: { ...CONFIG_DEFAUT, ...c }, participants, paliers: [mots(50, 'x'), mots(50, 'y')], champ: mots(10, 'z'), seed: 42 });

const rep = (s: BeeState, correct: boolean) => appliquer(s, { type: 'reponse', correct });

describe('moteur de concours', () => {
  test('ordre de passage et tirage sans répétition', () => {
    let s = base();
    expect(participantCourant(s)).toBe('a');
    const vus = new Set<string>();
    for (let i = 0; i < 9; i++) {
      expect(vus.has(s.motCourant!)).toBe(false);
      vus.add(s.motCourant!);
      s = rep(s, true);
    }
    expect(s.ronde).toBe(4);
    expect(participantCourant(s)).toBe('a');
  });

  test('difficulté progressive : la ronde 2 tire dans le 2e palier', () => {
    let s = base();
    expect(s.motCourant!.startsWith('x')).toBe(true);
    s = rep(rep(rep(s, true), true), true);
    expect(s.ronde).toBe(2);
    expect(s.motCourant!.startsWith('y')).toBe(true);
  });

  test('une erreur élimine à la fin de la ronde', () => {
    let s = base();
    s = rep(s, false); // a
    expect(s.spellers.find((p) => p.id === 'a')!.actif).toBe(true);
    s = rep(rep(s, true), true); // b, c
    expect(s.spellers.find((p) => p.id === 'a')!.actif).toBe(false);
    expect(s.ordre).toEqual(['b', 'c']);
  });

  test('si tout le monde rate, tout le monde reste', () => {
    let s = base();
    s = rep(rep(rep(s, false), false), false);
    expect(s.ronde).toBe(2);
    expect(s.spellers.every((p) => p.actif)).toBe(true);
    expect(s.message).toMatch(/restent tous en jeu/);
  });

  test('mot du championnat réussi = victoire', () => {
    let s = base();
    s = rep(rep(rep(s, false), true), false); // seul b réussit
    expect(s.phase).toBe('championnat');
    expect(participantCourant(s)).toBe('b');
    expect(s.motCourant!.startsWith('z')).toBe(true);
    s = rep(s, true);
    expect(s.phase).toBe('termine');
    expect(s.gagnants).toEqual(['b']);
    const c = classement(s);
    expect(c[0]).toMatchObject({ id: 'b', rang: 1, gagnant: true });
    expect(c.slice(1).every((r) => r.rang === 2)).toBe(true);
  });

  test('mot du championnat raté : les éliminés de la ronde reviennent', () => {
    let s = base();
    s = rep(rep(rep(s, false), true), false);
    s = rep(s, false);
    expect(s.phase).toBe('tour');
    expect(s.ronde).toBe(2);
    expect(s.spellers.every((p) => p.actif)).toBe(true);
  });

  test('duel : le mot raté passe au suivant', () => {
    let s = base({}, ['a', 'b']);
    const m = s.motCourant;
    s = rep(s, false);
    expect(participantCourant(s)).toBe('b');
    expect(s.motCourant).toBe(m);
    s = rep(s, true);
    expect(s.phase).toBe('championnat');
    s = rep(s, true);
    expect(s.gagnants).toEqual(['b']);
  });

  test('sans mot du championnat, la victoire est immédiate', () => {
    let s = base({ motDuChampionnat: false });
    s = rep(rep(rep(s, false), true), false);
    expect(s.phase).toBe('termine');
    expect(s.gagnants).toEqual(['b']);
  });

  test('format points : personne n’est éliminé et le plus haut score gagne', () => {
    let s = base({ format: 'points', nbRondes: 2, progressif: false });
    // ronde 1 : a ok, b ok, c raté ; ronde 2 : a ok, b raté, c raté
    for (const ok of [true, true, false, true, false, false]) s = rep(s, ok);
    expect(s.phase).toBe('termine');
    expect(s.gagnants).toEqual(['a']);
    expect(s.spellers.every((p) => p.actif)).toBe(true);
  });

  test('remplacer un mot ne pénalise pas', () => {
    let s = base();
    const avant = s.motCourant;
    s = appliquer(s, { type: 'remplacer' });
    expect(s.motCourant).not.toBe(avant);
    expect(participantCourant(s)).toBe('a');
    expect(s.tentatives).toHaveLength(0);
  });

  test('un seul participant : une erreur termine la partie', () => {
    let s = base({}, ['solo']);
    s = rep(rep(s, true), true);
    expect(s.ronde).toBe(3);
    s = rep(s, false);
    expect(s.phase).toBe('termine');
  });

  test('banque épuisée : les mots recommencent', () => {
    let s = demarrer({ config: { ...CONFIG_DEFAUT, progressif: false }, participants: ['a', 'b'], paliers: [['u', 'v', 'w']], seed: 1 });
    for (let i = 0; i < 6; i++) s = rep(s, true);
    expect(s.motCourant).toBeTruthy();
    expect(s.phase).toBe('tour');
  });

  test('terminer : classement par ronde d’élimination', () => {
    let s = base({}, ['a', 'b', 'c', 'd']);
    s = rep(rep(rep(rep(s, false), true), true), true); // a éliminé r1
    s = rep(rep(rep(s, false), true), true); // b éliminé r2
    s = appliquer(s, { type: 'terminer' });
    const c = classement(s);
    expect(c.map((r) => r.id).slice(2)).toEqual(['b', 'a']);
    expect(c[0].rang).toBe(1);
    expect(c[1].rang).toBe(1);
    expect(c[2].rang).toBe(3);
  });
});
