import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { confirmer, dateFr, medaille } from '../../components/outils';
import { C, E, R } from '../../components/theme';
import { Bouton, Carte, Ecran, Rangee, SousTitre, Stat, Texte, Titre, Vide } from '../../components/ui';
import { useStore } from '../../store/store';

export default function Resultats() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees, supprimerConcours, participantParId } = useStore();
  const c = donnees.concours.find((x) => x.id === id);
  if (!c) return <Vide emoji="🗂️" titre="Concours introuvable" texte="Il a peut-être été supprimé." />;

  const gagnants = c.resultats.filter((r) => r.gagnant);
  const tournoi = c.tournoiId ? donnees.tournois.find((t) => t.id === c.tournoiId) : undefined;
  const reussis = c.tentatives.filter((t) => t.correct).length;
  const nom = (pid: string) => participantParId(pid)?.nom ?? c.resultats.find((r) => r.id === pid)?.nom ?? '?';

  const partager = () => {
    const lignes = [
      `🐝 ${c.titre} — ${dateFr(c.date)}`,
      '',
      ...c.resultats.map((r) => `${medaille(r.rang)} ${r.nom} · ${r.reussis}/${r.tentes} mots${c.format === 'points' ? ` · ${r.points} pts` : ''}`),
    ];
    Share.share({ message: lignes.join('\n') }).catch(() => {});
  };

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Résultats' }} />
      <View style={styles.podium}>
        <Text style={{ fontSize: 56 }}>{gagnants.length ? '🏆' : '🐝'}</Text>
        <Text style={styles.champion}>
          {gagnants.length ? gagnants.map((g) => g.nom).join(' et ') : 'Partie terminée'}
        </Text>
        <Text style={styles.sous}>
          {gagnants.length ? (gagnants.length > 1 ? 'Victoire partagée' : 'Victoire') : 'Aucun gagnant déclaré'} · {c.titre}
        </Text>
      </View>

      <Rangee>
        <Stat valeur={c.rondes} libelle="rondes" />
        <Stat valeur={c.tentatives.length} libelle="mots épelés" />
        <Stat valeur={c.tentatives.length ? `${Math.round((100 * reussis) / c.tentatives.length)} %` : '—'} libelle="réussite" />
      </Rangee>

      <SousTitre>Classement</SousTitre>
      {c.resultats.map((r) => (
        <Carte key={r.id} style={[{ flexDirection: 'row', alignItems: 'center', gap: E.m }, r.gagnant && { borderColor: C.miel, borderWidth: 2 }]}>
          <Text style={{ fontSize: 24, width: 44, textAlign: 'center', fontWeight: '800', color: C.nuit }}>{medaille(r.rang)}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: C.nuit }}>{r.nom}</Text>
            <Texte doux style={{ fontSize: 14 }}>
              {r.reussis} réussi{r.reussis > 1 ? 's' : ''} sur {r.tentes}
              {c.format === 'points' ? ` · ${r.points} points` : ''}
            </Texte>
          </View>
        </Carte>
      ))}

      <SousTitre>Mots de la partie</SousTitre>
      <Carte>
        {c.tentatives.map((t, i) => (
          <View key={i} style={styles.tentative}>
            <Text style={{ width: 28, color: C.texteDoux }}>R{t.ronde}</Text>
            <Text style={{ flex: 1, fontWeight: '700', color: C.nuit }}>
              {t.mot}
              {t.championnat ? ' 🏆' : ''}
            </Text>
            <Text style={{ color: C.texteDoux, maxWidth: 120 }} numberOfLines={1}>
              {nom(t.spellerId)}
            </Text>
            <Text style={{ width: 22, textAlign: 'center', fontWeight: '900', color: t.correct ? C.succes : C.erreur }}>{t.correct ? '✓' : '✗'}</Text>
          </View>
        ))}
      </Carte>

      <Bouton titre="Partager les résultats" icone="📤" variante="secondaire" onPress={partager} />
      {tournoi ? <Bouton titre={`Voir le tournoi « ${tournoi.nom} »`} icone="🏆" onPress={() => router.replace(`/tournois/${tournoi.id}`)} /> : null}
      <Bouton titre="Retour à l’accueil" variante="nuit" onPress={() => router.dismissTo('/')} />
      <Bouton
        titre="Supprimer ce concours"
        variante="fantome"
        onPress={() =>
          confirmer('Supprimer ce concours ?', 'Il sera retiré de l’historique et des tournois.', () => {
            supprimerConcours(c.id);
            router.back();
          })
        }
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  podium: { backgroundColor: C.nuit, borderRadius: R.l, padding: E.xl, alignItems: 'center', gap: 4 },
  champion: { color: C.miel, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  sous: { color: '#DCE2F0', fontSize: 15, textAlign: 'center' },
  tentative: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.bord },
});
