import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { AbeilleVolante } from '../components/anim';
import { PastilleEtoiles, PastilleSerie } from '../components/jeu';
import { C, E, R } from '../components/theme';
import { rangPour, serieActuelle, solde } from '../engine/recompenses';
import { Bouton, Carte, Texte } from '../components/ui';
import { MARQUE } from '../config/marque';
import { actifs } from '../engine/bee';
import { extraireCode } from '../engine/partage';
import { useStore } from '../store/store';

const TUILE_RECOMPENSES = { titre: 'Récompenses', detail: 'Étoiles, badges, trésors', icone: '🎁', lien: '/recompenses' };

const TUILES: { titre: string; detail: string; icone: string; lien: string }[] = [
  { titre: 'Pratique', detail: 'Un joueur, l’app dicte', icone: '🎧', lien: '/pratique' },
  { titre: 'Dictée de sélection', detail: 'Ronde écrite pour la classe', icone: '✍️', lien: '/dictee' },
  { titre: 'Participants', detail: 'Joueurs et groupes', icone: '👥', lien: '/participants' },
  { titre: 'Tournois', detail: 'Plusieurs manches', icone: '🏆', lien: '/tournois' },
  { titre: 'Banque de mots', detail: 'Niveaux et listes', icone: '📚', lien: '/mots' },
  { titre: 'Historique', detail: 'Résultats passés', icone: '🗂️', lien: '/historique' },
  { titre: 'Règlement', detail: 'Les règles officielles', icone: '📜', lien: '/regles' },
];

export default function Accueil() {
  const { donnees, profil } = useStore();
  const enCours = donnees.enCours;
  const jeu = donnees.reglages.recompenses;
  const tuiles = jeu ? [TUILES[0], TUILE_RECOMPENSES, ...TUILES.slice(1)] : TUILES;

  // Version web : un lien de partage (…/#liste=RUCHE1.…) ouvre l'écran « Recevoir une liste ».
  // Le code est dans la partie « # » de l'adresse, que le navigateur n'envoie jamais au site.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const code = extraireCode(window.location.hash);
    if (!code) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    router.push({ pathname: '/listes/recevoir', params: { code } });
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!donnees.reglages.avisVu) {
        const t = setTimeout(() => router.push('/bienvenue'), 50);
        return () => clearTimeout(t);
      }
    }, [donnees.reglages.avisVu]),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ padding: E.l, gap: E.l, paddingBottom: 48 }}>
        <View style={styles.hero}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <AbeilleVolante />
            <Pressable accessibilityRole="button" accessibilityLabel="Réglages" onPress={() => router.push('/reglages')} hitSlop={12} style={styles.reglages}>
              <Text style={{ fontSize: 22 }}>⚙️</Text>
            </Pressable>
          </View>
          <Text style={styles.nom}>{MARQUE.nom}</Text>
          <Text style={styles.slogan}>{MARQUE.slogan}</Text>
        </View>

        {enCours ? (
          <Carte style={{ borderColor: C.miel, borderWidth: 2 }}>
            <Text style={{ fontWeight: '800', fontSize: 17, color: C.nuit }}>⏸️ Concours en cours</Text>
            <Texte doux>
              {enCours.titre} · ronde {enCours.etat.ronde} · {actifs(enCours.etat).length} en jeu
            </Texte>
            <Bouton titre="Reprendre le concours" onPress={() => router.push('/concours/direct')} />
          </Carte>
        ) : null}

        <Bouton grand titre="Nouveau concours" icone="🎤" onPress={() => router.push('/concours/nouveau')} />

        {jeu && donnees.participants.length ? (
          <View style={{ gap: E.s }}>
            <Text style={styles.section}>La ruche</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: E.s }}>
              {donnees.participants.map((p) => {
                const pr = profil(p.id);
                const rang = rangPour(pr.xp);
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${p.nom}, ${rang.nom}, ${solde(pr)} étoiles`}
                    onPress={() => router.push(`/participants/${p.id}`)}
                    style={({ pressed }) => [styles.abeille, { borderColor: p.couleur }, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={{ fontSize: 30 }}>{p.emoji}</Text>
                    <Text style={styles.abeilleNom} numberOfLines={1}>
                      {p.nom}
                    </Text>
                    <Text style={styles.abeilleRang} numberOfLines={1}>
                      {rang.emoji} {rang.nom}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      <PastilleEtoiles n={solde(pr)} petite />
                      <PastilleSerie n={serieActuelle(pr)} petite />
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.grille}>
          {tuiles.map((t) => (
            <Pressable
              key={t.lien}
              accessibilityRole="button"
              accessibilityLabel={`${t.titre}. ${t.detail}`}
              onPress={() => router.push(t.lien as never)}
              style={({ pressed }) => [styles.tuile, pressed && { opacity: 0.85 }]}
            >
              <Text style={{ fontSize: 30 }}>{t.icone}</Text>
              <Text style={styles.tuileTitre}>{t.titre}</Text>
              <Text style={styles.tuileDetail}>{t.detail}</Text>
            </Pressable>
          ))}
        </View>

        <Texte doux centre style={{ fontSize: 13 }}>
          Aucune publicité · Aucun compte · Vos données restent sur cet appareil
        </Texte>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: C.nuit, borderRadius: R.l, padding: E.xl, gap: 4 },
  nom: { color: C.miel, fontSize: 32, fontWeight: '900' },
  slogan: { color: '#DCE2F0', fontSize: 16 },
  reglages: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  section: { fontSize: 14, fontWeight: '800', color: C.texteDoux, textTransform: 'uppercase', letterSpacing: 0.5 },
  abeille: { width: 150, backgroundColor: C.carte, borderRadius: R.m, borderWidth: 2, padding: E.m, gap: 4, alignItems: 'flex-start' },
  abeilleNom: { fontSize: 16, fontWeight: '900', color: C.nuit, maxWidth: 126 },
  abeilleRang: { fontSize: 12, fontWeight: '700', color: C.mielFonce, maxWidth: 126 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: E.m },
  tuile: { flexBasis: '47%', flexGrow: 1, backgroundColor: C.carte, borderRadius: R.m, borderWidth: 1, borderColor: C.bord, padding: E.l, gap: 4, minHeight: 120 },
  tuileTitre: { fontSize: 17, fontWeight: '800', color: C.nuit },
  tuileDetail: { fontSize: 14, color: C.texteDoux },
});
