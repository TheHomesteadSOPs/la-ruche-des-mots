import { describe, expect, test } from '@jest/globals';
import { BANQUE } from '../src/data/banque';
import { analyserErreurs, classerErreur } from '../src/engine/erreurs';
import { estCorrect } from '../src/engine/orthographe';
import { choixMultiples, fausses, trou } from '../src/engine/pieges';
import { classementDictee } from '../src/engine/dictee';
import { debutJour, etatsRevision, MAITRISE, motsDus, resumeRevision } from '../src/engine/revision';

const JOUR = 86400000;
const t0 = new Date(2026, 11, 14, 16, 0, 0).getTime();
const essai = (motId: string, correct: boolean, jours: number, heures = 0) => ({ participantId: 'p1', motId, correct, date: t0 + jours * JOUR + heures * 3600000 });

/** Générateur pseudo-aléatoire reproductible. */
function graine(n: number) {
  let s = n;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

describe('révision espacée', () => {
  test('un mot réussi du premier coup n’entre pas en révision', () => {
    expect(etatsRevision([essai('a', true, 0)], 'p1').size).toBe(0);
  });

  test('un mot raté revient le lendemain, puis après 3, 7 et 14 jours', () => {
    const e = [essai('a', false, 0)];
    expect(motsDus(e, 'p1', t0 + 1000)).toEqual([]);
    expect(motsDus(e, 'p1', debutJour(t0 + JOUR))).toEqual(['a']);
    e.push(essai('a', true, 1));
    expect(etatsRevision(e, 'p1').get('a')?.boite).toBe(2);
    expect(motsDus(e, 'p1', t0 + 3 * JOUR)).toEqual([]);
    expect(motsDus(e, 'p1', t0 + 4 * JOUR)).toEqual(['a']);
    e.push(essai('a', true, 4), essai('a', true, 11), essai('a', true, 25));
    expect(etatsRevision(e, 'p1').get('a')?.boite).toBe(MAITRISE);
    expect(resumeRevision(e, 'p1', t0 + 100 * JOUR)).toMatchObject({ dus: 0, enCours: 0, maitrises: 1 });
  });

  test('réussir le mot juste après l’avoir raté ne le fait pas monter', () => {
    const e = [essai('a', false, 0), essai('a', true, 0, 1)];
    expect(etatsRevision(e, 'p1').get('a')?.boite).toBe(1);
  });

  test('une bonne réponse à un jeu à choix ne fait pas monter le mot', () => {
    const e = [essai('a', false, 0), { ...essai('a', true, 1), mode: 'choix' as const }];
    expect(etatsRevision(e, 'p1').get('a')?.boite).toBe(1);
  });

  test('une erreur ramène le mot à la première boîte', () => {
    const e = [essai('a', false, 0), essai('a', true, 1), essai('a', false, 4)];
    const s = etatsRevision(e, 'p1').get('a');
    expect(s?.boite).toBe(1);
    expect(s?.erreurs).toBe(2);
  });

  test('ne mélange pas les participants', () => {
    expect(motsDus([{ ...essai('a', false, 0), participantId: 'p2' }], 'p1', t0 + 5 * JOUR)).toEqual([]);
  });
});

describe('analyse des erreurs', () => {
  const m = (mot: string, homophones?: string[]) => ({ mot, homophones });
  test.each([
    ['ecole', 'école', 'accents'],
    ['frére', 'frère', 'accents'],
    ['garcon', 'garçon', 'accents'],
    ['apeler', 'appeler', 'doubles'],
    ['pome', 'pomme', 'doubles'],
    ['gran', 'grand', 'finale'],
    ['chats', 'chat', 'finale'],
    ['farmacie', 'pharmacie', 'sons'],
    ['chapau', 'chapeau', 'sons'],
    ['températeur', 'température', 'autre'],
    ['lpain', 'lapin', 'lettre'],
    ['', 'lapin', 'passe'],
  ])('%s pour %s → %s', (rep, mot, type) => {
    expect(classerErreur(rep, m(mot))).toBe(type);
  });

  test('les homophones sont reconnus', () => {
    expect(classerErreur('chas', m('chat', ['chas']))).toBe('homophone');
  });

  test('regroupe par catégorie, la plus fréquente d’abord', () => {
    const mots: Record<string, { mot: string }> = { a: { mot: 'école' }, b: { mot: 'pomme' }, c: { mot: 'frère' } };
    const e = [
      { participantId: 'p1', motId: 'a', correct: false, reponse: 'ecole', date: 1 },
      { participantId: 'p1', motId: 'c', correct: false, reponse: 'frere', date: 2 },
      { participantId: 'p1', motId: 'b', correct: false, reponse: 'pome', date: 3 },
      { participantId: 'p1', motId: 'b', correct: true, reponse: 'pomme', date: 4 },
      { participantId: 'p1', motId: 'b', correct: false, date: 5 },
    ];
    const r = analyserErreurs(e, 'p1', (id) => mots[id]);
    expect(r.map((x) => [x.categorie.id, x.nombre])).toEqual([
      ['accents', 2],
      ['doubles', 1],
    ]);
    expect(r[0].exemples[0]).toEqual({ mot: 'frère', reponse: 'frere' });
  });
});

describe('jeux d’étude', () => {
  test('Le bon mot : 4 choix différents, une seule graphie acceptée, pour toute la banque', () => {
    const alea = graine(7);
    for (const mot of BANQUE) {
      const choix = choixMultiples(mot, alea);
      expect(choix).toHaveLength(4);
      expect(new Set(choix).size).toBe(4);
      expect(choix.filter((c) => estCorrect(c, mot))).toHaveLength(1);
    }
  });

  test('les pièges sont plausibles', () => {
    const f = fausses({ mot: 'école' }, 3, graine(1));
    expect(f.some((x) => x === 'ecole' || x === 'écolle' || x === 'èkole' || x === 'ècole' || x === 'êcole')).toBe(true);
    expect(fausses({ mot: 'chat', homophones: ['chas'] }, 3, graine(2))).toContain('chas');
  });

  test('Mot à trous : le mot se reconstruit et un seul choix est accepté, pour toute la banque', () => {
    const alea = graine(3);
    for (const mot of BANQUE) {
      const t = trou(mot, alea);
      expect(t.avant + t.bonne + t.apres).toBe(mot.mot);
      expect(t.choix).toContain(t.bonne);
      expect(t.choix.length).toBeGreaterThanOrEqual(2);
      expect(t.choix.length).toBeLessThanOrEqual(4);
      expect(t.choix.filter((c) => estCorrect(t.avant + c + t.apres, mot))).toHaveLength(1);
    }
  });

  test('Mot à trous vise les pièges : accent ou double', () => {
    const t = trou({ mot: 'école' }, graine(5));
    expect(t.bonne).toBe('é');
    expect(trou({ mot: 'pomme' }, graine(5)).bonne).toBe('mm');
  });
});

describe('dictée de sélection', () => {
  test('classe les scores et inclut les égalités à la limite', () => {
    const r = classementDictee({ a: 8, b: 10, c: 8, d: 5 }, 2);
    expect(r.map((x) => [x.id, x.rang, x.qualifie])).toEqual([
      ['b', 1, true],
      ['a', 2, true],
      ['c', 2, true],
      ['d', 4, false],
    ]);
  });

  test('personne n’est qualifié avec zéro', () => {
    expect(classementDictee({ a: 0, b: 3 }, 2).filter((x) => x.qualifie).map((x) => x.id)).toEqual(['b']);
  });
});
