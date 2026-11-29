import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { epeler } from '../engine/orthographe';
import { NIVEAUX, nomClasse, type Mot } from '../engine/types';
import { useStore } from '../store/store';
import { C, E, R } from './theme';
import { dire } from './voix';

type Info = 'definition' | 'phrase' | 'origine' | 'classe' | 'prononciation';

const INFOS: { cle: Info; titre: string; icone: string }[] = [
  { cle: 'definition', titre: 'Définition', icone: '📖' },
  { cle: 'phrase', titre: 'Phrase', icone: '💬' },
  { cle: 'origine', titre: 'Origine', icone: '🌍' },
  { cle: 'classe', titre: 'Classe', icone: '🏷️' },
  { cle: 'prononciation', titre: 'Prononciations', icone: '🗣️' },
];

/** Masque le mot (et ses formes fléchies) dans un texte, pour le mode pratique. */
export function masquer(texte: string, mot: string): string {
  const base = mot.normalize('NFC').toLocaleLowerCase('fr-CA');
  const n = [...base].length;
  const prefixe = [...base].slice(0, n <= 4 ? n : Math.max(4, n - 3)).join('');
  return texte.replace(/[\p{L}’'-]+/gu, (m) => (m.toLocaleLowerCase('fr-CA').startsWith(prefixe) ? '＿＿＿' : m));
}

export function texteInfo(mot: Mot, info: Info): string {
  switch (info) {
    case 'definition':
      return mot.definition;
    case 'phrase':
      return mot.phrase;
    case 'origine':
      return mot.origine;
    case 'classe':
      return nomClasse(mot.classe);
    case 'prononciation':
      return [mot.api, ...(mot.altPron ?? [])].filter(Boolean).join('   ·   ') || 'Aucune autre prononciation répertoriée.';
  }
}

function texteParle(mot: Mot, info: Info): string {
  switch (info) {
    case 'phrase':
      return mot.phrase;
    case 'definition':
      return mot.definition;
    case 'origine':
      return mot.origine.replace(/[«»]/g, '');
    case 'classe':
      return nomClasse(mot.classe);
    case 'prononciation':
      return mot.mot;
  }
}

export function FicheMot({ mot, cacherMot = false, animateur = true }: { mot: Mot; cacherMot?: boolean; animateur?: boolean }) {
  const { donnees } = useStore();
  const r = donnees.reglages;
  const [ouvert, setOuvert] = useState<Info[]>([]);
  const [voirEpellation, setVoirEpellation] = useState(false);
  const niveau = NIVEAUX.find((n) => n.id === mot.niveau);

  const basculer = (i: Info) => {
    setOuvert((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
    if (r.lireAuto && !ouvert.includes(i)) dire(texteParle(mot, i), r);
  };

  return (
    <View style={{ gap: E.m }}>
      <View style={styles.entete}>
        {cacherMot ? (
          <Text style={styles.motCache} accessibilityLabel="Mot caché">
            {'•'.repeat(Math.min([...mot.mot].length, 14))}
          </Text>
        ) : (
          <Text style={styles.mot} selectable accessibilityLabel={`Mot : ${mot.mot}`}>
            {mot.mot}
          </Text>
        )}
        {!cacherMot && mot.api ? <Text style={styles.api}>{mot.api}</Text> : null}
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {niveau ? <Etiquette texte={`${niveau.nom} · ${niveau.cycle}`} /> : <Etiquette texte="Liste personnalisée" />}
          {mot.quebecisme ? <Etiquette texte="⚜️ Québécisme" couleur={C.infoClair} /> : null}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Prononcer le mot"
        onPress={() => dire(mot.mot, r)}
        style={({ pressed }) => [styles.prononcer, pressed && { opacity: 0.85 }]}
      >
        <Text style={styles.prononcerTexte}>🔊  Prononcer le mot</Text>
      </Pressable>

      {animateur && !cacherMot && (mot.homophones?.length || mot.variantes?.length || mot.note) ? (
        <View style={styles.alerte}>
          {mot.homophones?.length ? <Text style={styles.alerteTexte}>⚠️ Homophone de : {mot.homophones.join(', ')}. Donnez la phrase.</Text> : null}
          {mot.variantes?.length ? (
            <Text style={styles.alerteTexte}>✅ Aussi accepté : {mot.variantes.filter((v) => v.replace('\'', '’') !== mot.mot).join(', ') || '—'}</Text>
          ) : null}
          {mot.note ? <Text style={styles.alerteTexte}>💡 {mot.note}</Text> : null}
        </View>
      ) : null}

      <View style={styles.grille}>
        {INFOS.map((i) => {
          const actif = ouvert.includes(i.cle);
          return (
            <Pressable
              key={i.cle}
              accessibilityRole="button"
              accessibilityState={{ expanded: actif }}
              accessibilityLabel={i.titre}
              onPress={() => basculer(i.cle)}
              style={[styles.info, actif && styles.infoActive]}
            >
              <Text style={[styles.infoTitre, actif && { color: C.blanc }]}>
                {i.icone} {i.titre}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {ouvert.map((i) => {
        const brut = texteInfo(mot, i);
        const t = cacherMot && i !== 'classe' ? masquer(brut, mot.mot) : brut;
        if (cacherMot && i === 'prononciation') return null;
        return (
          <Pressable key={i} onPress={() => dire(texteParle(mot, i), r)} accessibilityHint="Touchez pour réentendre" style={styles.bloc}>
            <Text style={styles.blocTitre}>{INFOS.find((x) => x.cle === i)?.titre}  🔊</Text>
            <Text style={styles.blocTexte}>{t}</Text>
          </Pressable>
        );
      })}

      {animateur && !cacherMot ? (
        <View>
          <Pressable accessibilityRole="button" onPress={() => setVoirEpellation((v) => !v)} style={{ paddingVertical: 8 }}>
            <Text style={{ color: C.info, fontWeight: '700', fontSize: 15 }}>
              {voirEpellation ? '▾' : '▸'} Épellation lettre par lettre
            </Text>
          </Pressable>
          {voirEpellation ? <Epellation mot={mot.mot} /> : null}
        </View>
      ) : null}
    </View>
  );
}

export function Epellation({ mot }: { mot: string }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {epeler(mot).map((l, i) => (
        <View key={i} style={styles.lettre}>
          <Text style={styles.lettreCar}>{l.car}</Text>
          <Text style={styles.lettreDire}>{l.dire}</Text>
        </View>
      ))}
    </View>
  );
}

function Etiquette({ texte, couleur }: { texte: string; couleur?: string }) {
  return (
    <View style={{ backgroundColor: couleur ?? C.mielClair, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
      <Text style={{ fontSize: 13, color: C.nuit, fontWeight: '600' }}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  entete: { alignItems: 'center', gap: 6, paddingVertical: E.s },
  mot: { fontSize: 40, fontWeight: '800', color: C.nuit, textAlign: 'center' },
  motCache: { fontSize: 36, letterSpacing: 6, color: C.nuitDoux, textAlign: 'center' },
  api: { fontSize: 18, color: C.texteDoux },
  prononcer: { backgroundColor: C.nuit, borderRadius: R.m, paddingVertical: 14, alignItems: 'center', minHeight: 52 },
  prononcerTexte: { color: C.blanc, fontWeight: '800', fontSize: 18 },
  alerte: { backgroundColor: '#FFF8E6', borderColor: C.miel, borderWidth: 1, borderRadius: R.s, padding: E.m, gap: 4 },
  alerteTexte: { fontSize: 14, color: C.nuit },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  info: { borderWidth: 1.5, borderColor: C.bord, backgroundColor: C.carte, borderRadius: R.s, paddingVertical: 10, paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' },
  infoActive: { backgroundColor: C.nuitDoux, borderColor: C.nuitDoux },
  infoTitre: { fontSize: 15, fontWeight: '700', color: C.nuit },
  bloc: { backgroundColor: C.infoClair, borderRadius: R.s, padding: E.m, gap: 4 },
  blocTitre: { fontSize: 13, fontWeight: '800', color: C.info, textTransform: 'uppercase' },
  blocTexte: { fontSize: 17, color: C.nuit, lineHeight: 24 },
  lettre: { backgroundColor: C.carte, borderWidth: 1, borderColor: C.bord, borderRadius: R.s, paddingVertical: 6, paddingHorizontal: 10, alignItems: 'center', minWidth: 48 },
  lettreCar: { fontSize: 22, fontWeight: '800', color: C.nuit },
  lettreDire: { fontSize: 11, color: C.texteDoux, textAlign: 'center', maxWidth: 90 },
});
