import { describe, expect, test } from '@jest/globals';
import { BANQUE } from '../src/data/banque';
import { estDansBanque, motsDepuisPartage } from '../src/data/import';
import { normaliser } from '../src/engine/orthographe';
import { decoderListe, encoderListe, extraireCode, LIMITE_QR, lienPartage, PREFIXE_CODE } from '../src/engine/partage';
import type { Mot } from '../src/engine/types';

const perso = (mot: string, definition = '', phrase = ''): Mot => ({ id: `m-${mot}`, niveau: 0, mot, classe: 'n.m.', definition, phrase, origine: '' });
const banque = (mot: string): Mot => BANQUE.find((m) => m.mot === mot)!;

describe('banque élargie (v3.1)', () => {
  test('environ 1 500 mots, au moins 200 par niveau', () => {
    expect(BANQUE.length).toBeGreaterThanOrEqual(1500);
    for (let n = 1; n <= 6; n++) expect(BANQUE.filter((m) => m.niveau === n).length).toBeGreaterThanOrEqual(200);
  });

  test('aucun mot en double, tous niveaux confondus', () => {
    const vus = new Map<string, number>();
    for (const m of BANQUE) {
      const cle = normaliser(m.mot);
      expect(vus.get(cle)).toBeUndefined();
      vus.set(cle, m.niveau);
    }
  });

  test('les 182 mots d’origine sont révisés, les ajouts sont marqués « à vérifier »', () => {
    expect(BANQUE.filter((m) => !m.aVerifier)).toHaveLength(182);
    expect(BANQUE.filter((m) => m.aVerifier).length).toBeGreaterThanOrEqual(1300);
  });

  test('la phrase d’exemple contient le mot et l’API est sans barres doublées', () => {
    for (const m of BANQUE.filter((x) => x.aVerifier)) {
      expect(m.phrase.toLocaleLowerCase('fr-CA')).toContain(m.mot.toLocaleLowerCase('fr-CA'));
      expect(m.api).toMatch(/^\/[^/]+\/$/);
      expect(m.phrase).not.toMatch(/'/);
      expect(m.definition).not.toMatch(/'/);
    }
  });
});

describe('partage de listes', () => {
  test('aller-retour avec accents, ligatures et mots personnalisés', () => {
    const mots = [banque('sœur'), banque('château'), perso('Kuujjuaq', 'Village du Nunavik.', 'Nous avons survolé Kuujjuaq.')];
    const { code, complet, qr } = encoderListe('Mots de la semaine 12 — Ève', mots, estDansBanque);
    expect(code.startsWith(PREFIXE_CODE)).toBe(true);
    expect(code).toMatch(/^RUCHE1\.[A-Za-z0-9_-]+$/);
    expect(complet).toBe(true);
    expect(qr).toBe(true);
    const recue = decoderListe(code)!;
    expect(recue.nom).toBe('Mots de la semaine 12 — Ève');
    expect(recue.mots.map((m) => m.mot)).toEqual(['sœur', 'château', 'Kuujjuaq']);
    // Les mots de la banque voyagent seuls ; les mots personnalisés gardent leur fiche.
    expect(recue.mots[0].definition).toBeUndefined();
    expect(recue.mots[2].definition).toBe('Village du Nunavik.');
  });

  test('à la réception, les mots de la banque retrouvent leur fiche complète', () => {
    const recue = decoderListe(encoderListe('Test', [banque('château')], estDansBanque).code)!;
    const [m] = motsDepuisPartage(recue.mots, 'l1');
    expect(m.listeId).toBe('l1');
    expect(m.definition).toBe(banque('château').definition);
    expect(m.api).toBe(banque('château').api);
  });

  test('le code se retrouve dans un lien ou un message collé', () => {
    const { code } = encoderListe('Test', [banque('château')], estDansBanque);
    const lien = lienPartage('https://exemple.ca/app', code);
    expect(lien).toBe(`https://exemple.ca/app/#liste=${code}`);
    expect(extraireCode(`Voici la liste : ${lien}\nBonne pratique !`)).toBe(code);
    expect(decoderListe(lien)?.mots).toHaveLength(1);
  });

  test('une longue liste personnalisée garde un code QR lisible', () => {
    const mots = Array.from({ length: 40 }, (_, i) => perso(`motperso${i}`, 'Une définition assez longue pour remplir le code de partage.', 'Une phrase.'));
    const { code, complet, qr } = encoderListe('Longue', mots, () => false);
    expect(qr).toBe(true);
    expect(code.length).toBeLessThanOrEqual(LIMITE_QR);
    expect(complet).toBe(false);
    expect(decoderListe(code)?.mots).toHaveLength(40);
  });

  test('une liste trop longue pour un code QR garde tout dans le code texte', () => {
    const mots = Array.from({ length: 200 }, (_, i) => perso(`motpersonnalise${i}`, 'Définition.'));
    const { code, qr } = encoderListe('Très longue', mots, () => false);
    expect(qr).toBe(false);
    expect(decoderListe(code)?.mots[199].definition).toBe('Définition.');
  });

  test('un code abîmé ou vide est refusé sans planter', () => {
    const { code } = encoderListe('Test', [banque('château'), banque('sœur')], estDansBanque);
    expect(decoderListe('bonjour')).toBeNull();
    expect(decoderListe(`${PREFIXE_CODE}!!!`)).toBeNull();
    expect(decoderListe(code.slice(0, code.length - 6))).toBeNull();
    expect(decoderListe(PREFIXE_CODE + 'e30')).toBeNull(); // {} : aucun mot
  });

  test('les doublons et les entrées invalides sont écartés à la réception', () => {
    // base64url de {"n":"X","m":[["chat"],["Chat"],[42],"texte",["chien"]]}
    const b64 = 'eyJuIjoiWCIsIm0iOltbImNoYXQiXSxbIkNoYXQiXSxbNDJdLCJ0ZXh0ZSIsWyJjaGllbiJdXX0';
    expect(decoderListe(PREFIXE_CODE + b64)?.mots.map((m) => m.mot)).toEqual(['chat', 'chien']);
  });
});
