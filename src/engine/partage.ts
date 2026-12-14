/**
 * Partage d'une liste de mots sans serveur ni compte.
 *
 * La liste est mise dans un code texte (« RUCHE1. » suivi de base64url) que l'on
 * transmet par code QR, par lien ou par copier-coller. Les mots déjà dans la
 * banque ne voyagent que par leur graphie : l'appareil qui reçoit la liste
 * retrouve lui-même la définition, la phrase et la prononciation. Pour les mots
 * personnalisés, la définition, la phrase, l'origine et la classe voyagent aussi
 * quand il y a de la place.
 *
 * Rien n'est envoyé à un serveur : dans un lien, le code est placé après « # »,
 * partie de l'adresse que le navigateur ne transmet jamais au site.
 */
import type { Mot } from './types';
import { normaliser } from './orthographe';

export const PREFIXE_CODE = 'RUCHE1.';
/** Au-delà, le code QR devient trop dense pour être lu facilement par un téléphone. */
export const LIMITE_QR = 1200;
export const MAX_MOTS = 300;

type MotPartage = [string, string?, string?, string?, string?]; // mot, définition, phrase, origine, classe

export interface ListePartagee {
  nom: string;
  mots: { mot: string; definition?: string; phrase?: string; origine?: string; classe?: string }[];
}

// --- UTF-8 et base64url, écrits à la main pour fonctionner partout (Hermes, web, tests) ---

function versUtf8(texte: string): number[] {
  const octets: number[] = [];
  for (const car of texte) {
    const c = car.codePointAt(0)!;
    if (c < 0x80) octets.push(c);
    else if (c < 0x800) octets.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) octets.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else octets.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return octets;
}

function depuisUtf8(o: number[]): string {
  let s = '';
  let i = 0;
  while (i < o.length) {
    const a = o[i];
    const n = a < 0x80 ? 1 : a < 0xe0 ? 2 : a < 0xf0 ? 3 : 4;
    if (i + n > o.length) throw new Error('utf8');
    let c = n === 1 ? a : a & (0xff >> (n + 1));
    for (let k = 1; k < n; k++) c = (c << 6) | (o[i + k] & 63);
    s += String.fromCodePoint(c);
    i += n;
  }
  return s;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function versBase64url(o: number[]): string {
  let s = '';
  for (let i = 0; i < o.length; i += 3) {
    const n = (o[i] << 16) | ((o[i + 1] ?? 0) << 8) | (o[i + 2] ?? 0);
    s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    if (i + 1 < o.length) s += B64[(n >> 6) & 63];
    if (i + 2 < o.length) s += B64[n & 63];
  }
  return s;
}

function depuisBase64url(s: string): number[] {
  const o: number[] = [];
  let tampon = 0;
  let bits = 0;
  for (const car of s) {
    const v = B64.indexOf(car);
    if (v < 0) throw new Error('base64');
    tampon = (tampon << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      o.push((tampon >> bits) & 0xff);
    }
  }
  return o;
}

// --- Code de partage ---

function emballer(nom: string, mots: MotPartage[]): string {
  return PREFIXE_CODE + versBase64url(versUtf8(JSON.stringify({ n: nom, m: mots })));
}

/**
 * Crée le code de partage d'une liste. Les renseignements des mots personnalisés
 * sont gardés tant que le code reste assez court pour un code QR ; sinon seuls les
 * mots voyagent dans le code QR. Si même les mots seuls sont trop longs, il n'y a
 * pas de code QR (`qr` faux) et le code texte garde tout.
 * `complet` indique si tout (renseignements compris) a pu être inclus.
 */
export function encoderListe(nom: string, mots: Mot[], connus: (mot: string) => boolean): { code: string; complet: boolean; qr: boolean } {
  const choisis = mots.slice(0, MAX_MOTS);
  const detailles: MotPartage[] = choisis.map((m) => {
    if (connus(m.mot)) return [m.mot];
    const t: MotPartage = [m.mot, m.definition || '', m.phrase || '', m.origine || '', m.classe || ''];
    while (t.length > 1 && !t[t.length - 1]) t.pop();
    return t;
  });
  const avecDetails = emballer(nom, detailles);
  const toutInclus = mots.length <= MAX_MOTS;
  if (avecDetails.length <= LIMITE_QR) return { code: avecDetails, complet: toutInclus, qr: true };
  const motsSeuls = emballer(nom, choisis.map((m): MotPartage => [m.mot]));
  // Trop long pour un code QR lisible : le code texte et le lien gardent tout.
  if (motsSeuls.length > LIMITE_QR) return { code: avecDetails, complet: toutInclus, qr: false };
  return { code: motsSeuls, complet: toutInclus && detailles.every((d) => d.length === 1), qr: true };
}

/** Retrouve un code dans un texte collé : le code seul, un lien qui le contient ou un message entier. */
export function extraireCode(texte: string): string | null {
  const m = texte.match(/RUCHE1\.[A-Za-z0-9_-]+/);
  return m ? m[0] : null;
}

/** Lit un code de partage. Retourne null si le code est illisible ou abîmé. */
export function decoderListe(texte: string): ListePartagee | null {
  const code = extraireCode(texte);
  if (!code) return null;
  try {
    const brut = JSON.parse(depuisUtf8(depuisBase64url(code.slice(PREFIXE_CODE.length))));
    if (!brut || typeof brut !== 'object' || !Array.isArray(brut.m)) return null;
    const nom = typeof brut.n === 'string' ? brut.n.slice(0, 50) : '';
    const vus = new Set<string>();
    const mots: ListePartagee['mots'] = [];
    for (const e of brut.m.slice(0, MAX_MOTS)) {
      if (!Array.isArray(e) || typeof e[0] !== 'string') continue;
      const mot = e[0].trim().slice(0, 60);
      const cle = normaliser(mot);
      if (!mot || vus.has(cle)) continue;
      vus.add(cle);
      const champ = (i: number, max: number) => (typeof e[i] === 'string' && e[i].trim() ? e[i].trim().slice(0, max) : undefined);
      mots.push({ mot, definition: champ(1, 300), phrase: champ(2, 300), origine: champ(3, 200), classe: champ(4, 12) });
    }
    if (mots.length === 0) return null;
    return { nom, mots };
  } catch {
    return null;
  }
}

/** Lien qui ouvre la version web de l'app et propose d'ajouter la liste. */
export function lienPartage(baseWeb: string, code: string): string {
  return `${baseWeb.replace(/\/?$/, '/')}#liste=${code}`;
}
