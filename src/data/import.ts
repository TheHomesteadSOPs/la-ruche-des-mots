import { normaliser } from '../engine/orthographe';
import type { Mot } from '../engine/types';
import { nouvelId } from '../engine/id';
import { BANQUE } from './banque';

/**
 * Importe des mots collés, un par ligne : « mot ; définition ; phrase ; origine ; classe ».
 * Seul le mot est obligatoire. Si le mot existe déjà dans la banque, ses renseignements sont repris.
 */
export function analyserImport(texte: string, listeId: string): Mot[] {
  return texte
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((ligne) => {
      const [mot, definition, phrase, origine, classe] = ligne.split(/\s*[;\t]\s*/);
      const connu = BANQUE.find((m) => normaliser(m.mot) === normaliser(mot));
      return {
        id: nouvelId('m'),
        listeId,
        niveau: 0,
        mot: mot.trim(),
        classe: classe?.trim() || connu?.classe || '',
        definition: definition?.trim() || connu?.definition || '',
        phrase: phrase?.trim() || connu?.phrase || '',
        origine: origine?.trim() || connu?.origine || '',
        ...(connu?.api ? { api: connu.api } : {}),
        ...(connu?.variantes ? { variantes: connu.variantes } : {}),
        ...(connu?.homophones ? { homophones: connu.homophones } : {}),
      } satisfies Mot;
    })
    .filter((m) => m.mot.length > 0);
}


/**
 * Transforme une liste reçue par code de partage en mots de liste personnalisée.
 * Les mots connus de la banque reprennent leur fiche complète ; les renseignements
 * envoyés avec la liste ont priorité pour les mots personnalisés.
 */
export function motsDepuisPartage(mots: { mot: string; definition?: string; phrase?: string; origine?: string; classe?: string }[], listeId: string): Mot[] {
  return mots.map((p) => {
    const connu = BANQUE.find((m) => normaliser(m.mot) === normaliser(p.mot));
    return {
      id: nouvelId('m'),
      listeId,
      niveau: 0,
      mot: p.mot,
      classe: p.classe || connu?.classe || '',
      definition: p.definition || connu?.definition || '',
      phrase: p.phrase || connu?.phrase || '',
      origine: p.origine || connu?.origine || '',
      ...(connu?.api ? { api: connu.api } : {}),
      ...(connu?.altPron ? { altPron: connu.altPron } : {}),
      ...(connu?.variantes ? { variantes: connu.variantes } : {}),
      ...(connu?.homophones ? { homophones: connu.homophones } : {}),
      ...(connu?.note ? { note: connu.note } : {}),
      ...(connu?.quebecisme ? { quebecisme: true } : {}),
    } satisfies Mot;
  });
}

/** Vrai si la graphie existe dans la banque intégrée. */
export function estDansBanque(mot: string): boolean {
  const cle = normaliser(mot);
  return BANQUE.some((m) => normaliser(m.mot) === cle);
}
