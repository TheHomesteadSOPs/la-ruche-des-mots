import { describe, expect, test } from '@jest/globals';
import {
  appliquerEvenement,
  BADGES,
  jourLocal,
  PROFIL_VIDE,
  progressionRang,
  questionParent,
  rangPour,
  RANGS,
  serieActuelle,
  solde,
  type Evenement,
  type ProfilJeu,
} from '../src/engine/recompenses';

const JOUR = 86400000;
const t0 = new Date(2026, 11, 7, 15, 0, 0).getTime();
const mot = (correct: boolean, combo = 0, extra: Partial<Extract<Evenement, { type: 'mot' }>> = {}): Evenement => ({
  type: 'mot',
  correct,
  niveau: 1,
  mot: 'maison',
  combo,
  date: t0,
  ...extra,
});

function suite(evts: Evenement[], depart: ProfilJeu = PROFIL_VIDE) {
  let p = depart;
  const badges: string[] = [];
  for (const e of evts) {
    const r = appliquerEvenement(p, e);
    p = r.profil;
    badges.push(...r.gains.badges.map((b) => b.id));
  }
  return { p, badges };
}

describe('système de récompenses', () => {
  test('un mot réussi donne une étoile, de l’XP et le badge Premier pas', () => {
    const { profil, gains } = appliquerEvenement(PROFIL_VIDE, mot(true, 1));
    expect(gains.etoiles).toBe(1);
    expect(gains.xp).toBe(12);
    expect(gains.badges.map((b) => b.id)).toEqual(['premier-mot']);
    expect(profil.motsReussis).toBe(1);
    expect(profil.serie).toBe(1);
  });

  test('une erreur ne donne pas d’étoile mais un peu d’XP', () => {
    const { profil, gains } = appliquerEvenement(PROFIL_VIDE, mot(false));
    expect(gains.etoiles).toBe(0);
    expect(gains.xp).toBe(2);
    expect(profil.motsTentes).toBe(1);
    expect(profil.motsReussis).toBe(0);
  });

  test('bonus de combo toutes les 5 bonnes réponses et badge En feu', () => {
    const { p, badges } = suite([1, 2, 3, 4, 5].map((c) => mot(true, c)));
    expect(p.etoiles).toBe(5 + 2);
    expect(p.meilleurCombo).toBe(5);
    expect(badges).toContain('combo-5');
  });

  test('l’ancien profil sans champs récents est complété', () => {
    const vieux = { etoiles: 3 } as unknown as ProfilJeu;
    const { profil } = appliquerEvenement(vieux, mot(true, 1));
    expect(profil.etoiles).toBe(4);
    expect(profil.niveauxReussis).toEqual([1]);
  });

  test('mots avec accents et niveaux réussis', () => {
    const { p } = suite([mot(true, 1, { mot: 'élève', niveau: 6 }), mot(true, 2, { mot: 'chat', niveau: 2 })]);
    expect(p.motsAccents).toBe(1);
    expect(p.niveauxReussis.sort()).toEqual([2, 6]);
    expect(p.badges['championnat']).toBeDefined();
  });

  test('série de jours : consécutifs, même jour, puis interruption', () => {
    const jours = [0, 0, 1, 2].map((d) => mot(true, 1, { date: t0 + d * JOUR }));
    const { p, badges } = suite(jours);
    expect(p.serie).toBe(3);
    expect(p.meilleureSerie).toBe(3);
    expect(badges).toContain('serie-3');
    expect(serieActuelle(p, t0 + 3 * JOUR)).toBe(3);
    expect(serieActuelle(p, t0 + 4 * JOUR)).toBe(0);
    const apres = appliquerEvenement(p, mot(true, 1, { date: t0 + 5 * JOUR })).profil;
    expect(apres.serie).toBe(1);
    expect(apres.meilleureSerie).toBe(3);
  });

  test('séance parfaite : bonus et badge, seulement à partir de 5 mots', () => {
    const court = appliquerEvenement(PROFIL_VIDE, { type: 'session', reussis: 3, total: 3, date: t0 });
    expect(court.gains.etoiles).toBe(2);
    expect(court.profil.sessionsParfaites).toBe(0);
    const parfait = appliquerEvenement(PROFIL_VIDE, { type: 'session', reussis: 5, total: 5, date: t0 });
    expect(parfait.gains.etoiles).toBe(7);
    expect(parfait.gains.badges.map((b) => b.id)).toContain('parfait');
  });

  test('concours gagné puis tournoi', () => {
    const { p, badges } = suite([
      { type: 'concours', reussis: 4, tentes: 5, gagnant: true, date: t0 },
      { type: 'tournoi', date: t0 },
    ]);
    expect(p.etoiles).toBe(2 + 4 + 10 + 20);
    expect(p.victoires).toBe(1);
    expect(badges).toEqual(expect.arrayContaining(['premier-mot', 'victoire', 'tournoi']));
  });

  test('échange : le solde baisse, le cumul reste', () => {
    const avant: ProfilJeu = { ...PROFIL_VIDE, etoiles: 50 };
    const { profil, gains } = appliquerEvenement(avant, { type: 'echange', cout: 30, date: t0 });
    expect(solde(profil)).toBe(20);
    expect(profil.etoiles).toBe(50);
    expect(gains.badges.map((b) => b.id)).toContain('echange');
  });

  test('rangs et progression', () => {
    expect(rangPour(0).nom).toBe(RANGS[0].nom);
    expect(rangPour(299).emoji).toBe('🐛');
    expect(rangPour(300).emoji).toBe('🐝');
    expect(rangPour(999999).emoji).toBe('👑');
    expect(progressionRang(200)).toBeCloseTo(0.5);
    expect(progressionRang(999999)).toBe(1);
    const { gains } = appliquerEvenement({ ...PROFIL_VIDE, xp: 95 }, mot(true, 1));
    expect(gains.rang?.emoji).toBe('🐛');
  });

  test('un badge n’est donné qu’une fois', () => {
    const { badges } = suite([mot(true, 1), mot(true, 2), mot(true, 3)]);
    expect(badges.filter((b) => b === 'premier-mot')).toHaveLength(1);
  });

  test('identifiants de badges uniques et textes en français', () => {
    const ids = BADGES.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of BADGES) expect(b.description.endsWith('.')).toBe(true);
  });

  test('question parentale', () => {
    const q = questionParent(() => 0.5);
    expect(q.question).toBe('Combien font 8 × 8 ?');
    expect(q.reponse).toBe(64);
  });

  test('jour local au format AAAA-MM-JJ', () => {
    expect(jourLocal(t0)).toBe('2026-12-07');
  });
});
