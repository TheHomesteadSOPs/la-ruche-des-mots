import { describe, expect, test } from '@jest/globals';
import { BANQUE } from '../src/data/banque';
import { analyserImport } from '../src/data/import';
import { construirePool } from '../src/data/pool';
import { epeler, estCorrect, normaliser } from '../src/engine/orthographe';
import { CLASSES } from '../src/engine/types';

describe('orthographe', () => {
  test('les accents comptent', () => {
    expect(estCorrect('ecole', { mot: 'école' })).toBe(false);
    expect(estCorrect('École', { mot: 'école' })).toBe(true);
    expect(estCorrect('  école ', { mot: 'école' })).toBe(true);
  });

  test('apostrophes typographiques et droites équivalentes', () => {
    expect(estCorrect("aujourd'hui", { mot: 'aujourd’hui' })).toBe(true);
  });

  test('orthographe rectifiée acceptée en variante', () => {
    expect(estCorrect('ognon', { mot: 'oignon', variantes: ['ognon'] })).toBe(true);
    expect(estCorrect('onion', { mot: 'oignon', variantes: ['ognon'] })).toBe(false);
  });

  test('forme décomposée Unicode (NFD) normalisée', () => {
    expect(estCorrect('été', { mot: 'été' })).toBe(true);
    expect(normaliser('Œ')).toBe('œ');
  });

  test('épellation parlée', () => {
    expect(epeler('ça').map((l) => l.dire)).toEqual(['cé cédille', 'a']);
    expect(epeler('sœur')[1].dire).toMatch(/entrelacés/);
    expect(epeler('mille-feuille')[5].dire).toBe('trait d’union');
  });
});

describe('banque de mots', () => {
  test('identifiants uniques et champs complets', () => {
    const ids = new Set<string>();
    for (const m of BANQUE) {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.definition.length).toBeGreaterThan(5);
      expect(m.phrase.length).toBeGreaterThan(5);
      expect(m.origine.length).toBeGreaterThan(3);
      expect(CLASSES[m.classe]).toBeDefined();
      expect(m.mot.normalize('NFC')).toBe(m.mot);
    }
  });

  test('chaque niveau compte au moins 30 mots', () => {
    for (let n = 1; n <= 6; n++) expect(BANQUE.filter((m) => m.niveau === n).length).toBeGreaterThanOrEqual(30);
  });

  test('construction du bassin de mots', () => {
    const p = construirePool([2, 1], []);
    expect(p.paliers).toHaveLength(2);
    expect(p.paliers[0].every((id) => id.startsWith('b1-'))).toBe(true);
    expect(p.champ.length).toBeGreaterThan(0);
  });
});

describe('import de liste', () => {
  test('une ligne par mot, champs facultatifs, reprise de la banque', () => {
    const mots = analyserImport('grenouille\nhippopotame ; Gros mammifère ; Il nage.\n\n', 'l1');
    expect(mots).toHaveLength(2);
    expect(mots[0].definition).toMatch(/sauteur/);
    expect(mots[1]).toMatchObject({ mot: 'hippopotame', definition: 'Gros mammifère', phrase: 'Il nage.', listeId: 'l1', niveau: 0 });
  });
});
