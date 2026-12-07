import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Confettis, Pulsation } from '../../components/anim';
import { jouer } from '../../components/sons';
import { Share, Text, View } from 'react-native';
import { confirmer, dateFr, medaille } from '../../components/outils';
import { C, E } from '../../components/theme';
import { Bouton, Carte, Ecran, SousTitre, Texte, Vide } from '../../components/ui';
import { classementTournoi, useStore } from '../../store/store';

export default function Tournoi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees, participantParId, modifierTournoi, supprimerTournoi } = useStore();
  const [fete, setFete] = useState(0);
  const t = donnees.tournois.find((x) => x.id === id);
  if (!t) return <Vide emoji="🏆" titre="Tournoi introuvable" texte="Il a peut-être été supprimé." />;

  const tableau = classementTournoi(t, donnees.concours, (pid) => participantParId(pid)?.nom ?? '?');
  const manches = donnees.concours.filter((c) => t.concoursIds.includes(c.id)).sort((a, b) => a.date - b.date);

  const partager = () => {
    const txt = [`🏆 ${t.nom} — ${manches.length} manche(s)`, '', ...tableau.map((e) => `${medaille(e.rang)} ${e.nom} · ${e.points} pts · ${e.victoires} victoire(s)`)].join('\n');
    Share.share({ message: txt }).catch(() => {});
  };

  const clore = () => {
    modifierTournoi(t.id, { statut: 'termine' });
    jouer('fanfare', donnees.reglages);
    setFete((x) => x + 1);
  };

  return (
    <View style={{ flex: 1 }}>
    <Ecran>
      <Stack.Screen options={{ title: t.nom }} />
      {t.statut === 'actif' ? (
        <Bouton grand titre={`Lancer la manche ${manches.length + 1}`} icone="🎤" onPress={() => router.push({ pathname: '/concours/nouveau', params: { tournoi: t.id } })} />
      ) : (
        <Carte style={{ backgroundColor: C.nuit, borderColor: C.miel, borderWidth: 2, alignItems: 'center' }}>
          <Pulsation amplitude={0.12}>
            <Text style={{ fontSize: 52 }}>👑</Text>
          </Pulsation>
          <Text style={{ fontWeight: '900', color: C.miel, fontSize: 22, textAlign: 'center' }}>{tableau[0]?.nom ?? '—'}</Text>
          <Text style={{ color: '#DCE2F0', fontSize: 15 }}>remporte le tournoi !</Text>
        </Carte>
      )}

      <SousTitre>Classement général</SousTitre>
      <Carte>
        <View style={{ flexDirection: 'row', paddingBottom: 6 }}>
          <Text style={[th, { width: 44 }]}>Rang</Text>
          <Text style={[th, { flex: 1 }]}>Participant</Text>
          <Text style={[th, { width: 50, textAlign: 'right' }]}>Pts</Text>
          <Text style={[th, { width: 40, textAlign: 'right' }]}>🏆</Text>
          <Text style={[th, { width: 64, textAlign: 'right' }]}>Mots</Text>
        </View>
        {tableau.map((e) => (
          <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.bord }}>
            <Text style={{ width: 44, fontSize: 18 }}>{medaille(e.rang)}</Text>
            <Text style={{ flex: 1, fontWeight: '700', color: C.nuit, fontSize: 16 }} numberOfLines={1}>
              {e.nom}
            </Text>
            <Text style={{ width: 50, textAlign: 'right', fontWeight: '900', color: C.nuit, fontSize: 16 }}>{e.points}</Text>
            <Text style={{ width: 40, textAlign: 'right', color: C.texteDoux }}>{e.victoires}</Text>
            <Text style={{ width: 64, textAlign: 'right', color: C.texteDoux }}>
              {e.reussis}/{e.tentes}
            </Text>
          </View>
        ))}
      </Carte>

      <SousTitre>Manches ({manches.length})</SousTitre>
      {manches.length === 0 ? <Texte doux>Aucune manche jouée pour l’instant.</Texte> : null}
      {manches.map((c, i) => (
        <Carte key={c.id} onPress={() => router.push(`/concours/${c.id}`)} label={`Voir la manche ${i + 1}`}>
          <Text style={{ fontWeight: '800', color: C.nuit }}>
            Manche {i + 1} · {dateFr(c.date)}
          </Text>
          <Texte doux style={{ fontSize: 14 }}>
            Gagnant : {c.resultats.filter((r) => r.gagnant).map((r) => r.nom).join(', ') || '—'}
          </Texte>
        </Carte>
      ))}

      <View style={{ gap: E.s, marginTop: E.m }}>
        <Bouton titre="Partager le classement" icone="📤" variante="secondaire" onPress={partager} />
        <Bouton
          titre={t.statut === 'actif' ? 'Clore le tournoi' : 'Rouvrir le tournoi'}
          variante="secondaire"
          onPress={() => (t.statut === 'actif' ? clore() : modifierTournoi(t.id, { statut: 'actif' }))}
        />
        <Bouton
          titre="Supprimer le tournoi"
          variante="fantome"
          onPress={() =>
            confirmer('Supprimer ce tournoi ?', 'Les manches restent dans l’historique.', () => {
              supprimerTournoi(t.id);
              router.back();
            })
          }
        />
      </View>
    </Ecran>
    {fete ? <Confettis declencheur={fete} nombre={80} duree={3200} /> : null}
    </View>
  );
}

const th = { fontSize: 12, fontWeight: '800' as const, color: C.texteDoux, textTransform: 'uppercase' as const };
