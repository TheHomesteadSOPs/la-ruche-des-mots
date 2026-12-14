import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { BarreAnimee, Confettis, Rebond } from '../../components/anim';
import { melanger, medaille } from '../../components/outils';
import { jouer } from '../../components/sons';
import { C, E, R } from '../../components/theme';
import { Avatar, Bouton, Carte, Ecran, SousTitre, Texte, Titre, Vide } from '../../components/ui';
import { dire, silence, vibrer } from '../../components/voix';
import { BANQUE } from '../../data/banque';
import { classementDictee, texteDictee } from '../../engine/dictee';
import { nomClasse, type Mot } from '../../engine/types';
import { useStore } from '../../store/store';

type Phase = 'dicter' | 'corriger' | 'classement';

export default function SeanceDictee() {
  const params = useLocalSearchParams<{ participants: string; niveaux: string; listes: string; nombre: string; places: string }>();
  const { donnees, participantParId } = useStore();
  const r = donnees.reglages;
  const ids = useMemo(() => (params.participants ?? '').split(',').filter(Boolean), [params.participants]);
  const places = Number(params.places) || 4;

  const mots = useMemo<Mot[]>(() => {
    const niveaux = (params.niveaux ?? '').split(',').filter(Boolean).map(Number);
    const listes = (params.listes ?? '').split(',').filter(Boolean);
    const tous = [...BANQUE.filter((m) => niveaux.includes(m.niveau)), ...donnees.listes.filter((l) => listes.includes(l.id)).flatMap((l) => l.mots)];
    return melanger(tous).slice(0, Number(params.nombre) || 10);
    // La dictée est figée au début.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [phase, setPhase] = useState<Phase>('dicter');
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const mot = mots[i];

  useEffect(() => {
    if (phase === 'dicter' && mot && r.lireAuto) {
      const t = setTimeout(() => dire(texteDictee(mot.mot, mot.phrase, i + 1), r), 400);
      return () => clearTimeout(t);
    }
  }, [phase, mot, i, r]);
  useEffect(() => () => silence(), []);

  const tableau = useMemo(() => classementDictee(Object.fromEntries(ids.map((id) => [id, scores[id] ?? 0])), places), [ids, scores, places]);
  const finalistes = tableau.filter((l) => l.qualifie).map((l) => l.id);

  useEffect(() => {
    if (phase === 'classement') jouer('fanfare', r);
  }, [phase, r]);

  if (!mots.length || ids.length === 0) {
    return <Vide emoji="📭" titre="Dictée impossible" texte="Aucun mot ou aucun participant choisi." action={<Bouton titre="Retour" onPress={() => router.back()} />} />;
  }

  if (phase === 'dicter' && mot) {
    return (
      <Ecran>
        <Stack.Screen options={{ title: `Dictée · mot ${i + 1} sur ${mots.length}`, gestureEnabled: false }} />
        <BarreAnimee ratio={i / mots.length} hauteur={10} />
        <Carte style={{ borderColor: C.nuit, borderWidth: 2, alignItems: 'center', gap: E.s }}>
          <Text style={styles.numero}>Mot n° {i + 1}</Text>
          <Text style={styles.mot} accessibilityLabel={`Mot à dicter : ${mot.mot}`}>{mot.mot}</Text>
          <Text style={styles.classe}>{nomClasse(mot.classe)}{mot.api ? `  ·  ${mot.api}` : ''}</Text>
          <Texte centre>« {mot.phrase} »</Texte>
          {mot.homophones?.length ? <Texte doux centre style={{ fontSize: 14 }}>⚠️ Homophones : {mot.homophones.join(', ')}. Lisez bien la phrase.</Texte> : null}
          {mot.note ? <Texte doux centre style={{ fontSize: 14 }}>📝 {mot.note}</Texte> : null}
        </Carte>
        <Texte doux centre style={{ fontSize: 14 }}>Cachez l’écran : seul l’animateur voit le mot. Les participants l’écrivent sur leur feuille.</Texte>
        <Bouton titre="Lire : mot, phrase, mot" icone="🔊" variante="secondaire" onPress={() => dire(texteDictee(mot.mot, mot.phrase, i + 1), r)} />
        <Bouton titre="Répéter le mot seulement" icone="🔁" variante="fantome" onPress={() => dire(mot.mot, r)} />
        <Bouton
          grand
          titre={i + 1 < mots.length ? 'Mot suivant' : 'Terminer la dictée'}
          onPress={() => {
            vibrer(r);
            silence();
            if (i + 1 < mots.length) setI(i + 1);
            else {
              jouer('tambour', r);
              setPhase('corriger');
            }
          }}
        />
      </Ecran>
    );
  }

  if (phase === 'corriger') {
    return (
      <Ecran>
        <Stack.Screen options={{ title: 'Correction', gestureEnabled: false }} />
        <SousTitre>📋 Corrigé</SousTitre>
        <Carte style={{ gap: 6 }}>
          {mots.map((m, k) => (
            <View key={m.id} style={styles.corrige}>
              <Text style={styles.corrigeNo}>{k + 1}.</Text>
              <Text style={styles.corrigeMot}>{m.mot}</Text>
              {m.variantes?.length && r.accepteRectifiee ? <Text style={styles.corrigeVar}>aussi : {m.variantes.join(', ')}</Text> : null}
            </View>
          ))}
        </Carte>
        <Texte doux style={{ fontSize: 14 }}>Les accents, la cédille et le trait d’union comptent. Échangez les feuilles ou corrigez vous-même, puis entrez le nombre de mots réussis.</Texte>

        <SousTitre>Scores (sur {mots.length})</SousTitre>
        {ids.map((id) => {
          const p = participantParId(id);
          if (!p) return null;
          const n = scores[id] ?? 0;
          const changer = (d: number) => setScores((s) => ({ ...s, [id]: Math.max(0, Math.min(mots.length, (s[id] ?? 0) + d)) }));
          return (
            <View key={id} style={styles.score}>
              <Avatar emoji={p.emoji} couleur={p.couleur} taille={36} />
              <Text style={styles.scoreNom} numberOfLines={1}>{p.nom}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Retirer un point à ${p.nom}`} onPress={() => changer(-1)} style={styles.pas}>
                <Text style={styles.pasTexte}>−</Text>
              </Pressable>
              <Text style={styles.scoreValeur} accessibilityLabel={`${n} sur ${mots.length}`}>{n}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Ajouter un point à ${p.nom}`} onPress={() => changer(1)} style={styles.pas}>
                <Text style={styles.pasTexte}>+</Text>
              </Pressable>
            </View>
          );
        })}
        <Bouton grand titre="Voir le classement" icone="🏅" onPress={() => setPhase('classement')} />
        <Bouton titre="Revenir à la dictée" variante="fantome" onPress={() => setPhase('dicter')} />
      </Ecran>
    );
  }

  const nom = (id: string) => participantParId(id)?.nom ?? '?';
  const partager = () => {
    const lignes = tableau.map((l) => `${l.rang}. ${nom(l.id)} : ${l.score}/${mots.length}${l.qualifie ? ' ✓ finaliste' : ''}`);
    Share.share({ message: `Dictée de sélection (${mots.length} mots)\n\n${lignes.join('\n')}\n\nMots : ${mots.map((m) => m.mot).join(', ')}` }).catch(() => {});
  };

  return (
    <View style={{ flex: 1 }}>
      <Ecran>
        <Stack.Screen options={{ title: 'Classement', gestureEnabled: true }} />
        <Rebond>
          <Text style={{ fontSize: 64, textAlign: 'center' }}>🏅</Text>
        </Rebond>
        <Titre style={{ textAlign: 'center' }}>{finalistes.length} finaliste{finalistes.length > 1 ? 's' : ''}</Titre>
        {finalistes.length > places ? <Texte centre doux>Égalité à la dernière place : tous les ex æquo passent.</Texte> : null}
        {tableau.map((l) => {
          const p = participantParId(l.id);
          return (
            <View key={l.id} style={[styles.rang, l.qualifie && styles.rangQualifie]}>
              <Text style={styles.rangNo}>{medaille(l.rang)}</Text>
              {p ? <Avatar emoji={p.emoji} couleur={p.couleur} taille={32} /> : null}
              <Text style={styles.scoreNom} numberOfLines={1}>{nom(l.id)}</Text>
              <Text style={styles.rangScore}>{l.score}/{mots.length}</Text>
              {l.qualifie ? <Text style={styles.badge}>Finale</Text> : null}
            </View>
          );
        })}
        <Bouton
          grand
          titre="Lancer le concours oral"
          icone="🎤"
          desactive={finalistes.length === 0}
          onPress={() =>
            router.replace({
              pathname: '/concours/nouveau',
              params: { participants: finalistes.join(','), titre: `Finale du ${new Date().toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })}` },
            })
          }
        />
        <Bouton titre="Partager les résultats" icone="📤" variante="secondaire" onPress={partager} />
        <Bouton titre="Modifier les scores" variante="fantome" onPress={() => setPhase('corriger')} />
      </Ecran>
      <Confettis nombre={50} />
    </View>
  );
}

const styles = StyleSheet.create({
  numero: { fontSize: 14, fontWeight: '800', color: C.mielFonce, textTransform: 'uppercase', letterSpacing: 0.5 },
  mot: { fontSize: 40, fontWeight: '900', color: C.nuit, textAlign: 'center' },
  classe: { fontSize: 15, color: C.texteDoux, fontStyle: 'italic' },
  corrige: { flexDirection: 'row', alignItems: 'baseline', gap: E.s, flexWrap: 'wrap' },
  corrigeNo: { width: 28, fontWeight: '800', color: C.texteDoux },
  corrigeMot: { fontSize: 20, fontWeight: '800', color: C.nuit },
  corrigeVar: { fontSize: 13, color: C.texteDoux },
  score: { flexDirection: 'row', alignItems: 'center', gap: E.s, backgroundColor: C.carte, borderRadius: R.m, borderWidth: 1, borderColor: C.bord, padding: E.s },
  scoreNom: { flex: 1, fontSize: 17, fontWeight: '800', color: C.nuit },
  scoreValeur: { minWidth: 36, textAlign: 'center', fontSize: 22, fontWeight: '900', color: C.nuit },
  pas: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.mielClair, borderWidth: 1, borderColor: C.miel, alignItems: 'center', justifyContent: 'center' },
  pasTexte: { fontSize: 26, fontWeight: '900', color: C.nuit },
  rang: { flexDirection: 'row', alignItems: 'center', gap: E.s, backgroundColor: C.carte, borderRadius: R.m, borderWidth: 1, borderColor: C.bord, padding: E.m },
  rangQualifie: { borderColor: C.succes, borderWidth: 2, backgroundColor: C.succesClair },
  rangNo: { width: 36, fontSize: 18, fontWeight: '900', color: C.nuit, textAlign: 'center' },
  rangScore: { fontSize: 18, fontWeight: '900', color: C.nuit },
  badge: { backgroundColor: C.succes, color: C.blanc, fontWeight: '800', fontSize: 12, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
});
