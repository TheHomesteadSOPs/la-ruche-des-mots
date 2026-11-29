import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { C } from '../../components/theme';
import { Avatar, Bouton, Carte, Champ, Ecran, Rangee, Texte, Vide } from '../../components/ui';
import { NIVEAUX } from '../../engine/types';
import { useStore } from '../../store/store';

export default function Participants() {
  const { donnees, ajouterParticipant } = useStore();
  const [nom, setNom] = useState('');

  const ajouter = () => {
    if (!nom.trim()) return;
    ajouterParticipant({ nom });
    setNom('');
  };

  const statsDe = (id: string) => {
    const concours = donnees.concours.filter((c) => c.resultats.some((r) => r.id === id));
    const victoires = concours.filter((c) => c.resultats.find((r) => r.id === id)?.gagnant).length;
    return { concours: concours.length, victoires };
  };

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Participants' }} />
      <Carte>
        <Champ
          etiquette="Prénom ou pseudonyme"
          value={nom}
          onChangeText={setNom}
          placeholder="Ex. : Léa"
          maxLength={30}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={ajouter}
        />
        <Bouton titre="Ajouter le participant" icone="➕" onPress={ajouter} desactive={!nom.trim()} />
        <Texte doux style={{ fontSize: 13 }}>Pour protéger la vie privée des enfants, n’inscrivez pas de nom de famille.</Texte>
      </Carte>

      {donnees.participants.length === 0 ? (
        <Vide emoji="👥" titre="Aucun participant" texte="Ajoutez les joueurs une fois, puis retrouvez-les à chaque concours." />
      ) : (
        donnees.participants.map((p) => {
          const s = statsDe(p.id);
          const niveau = NIVEAUX.find((n) => n.id === p.niveau);
          return (
            <Carte key={p.id} onPress={() => router.push(`/participants/${p.id}`)} label={`Modifier ${p.nom}`}>
              <Rangee gap={14}>
                <Avatar emoji={p.emoji} couleur={p.couleur} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: C.nuit }}>{p.nom}</Text>
                  <Texte doux style={{ fontSize: 14 }}>
                    {niveau?.cycle}
                    {p.groupe ? ` · ${p.groupe}` : ''} · {s.concours} concours · {s.victoires} 🏆
                  </Texte>
                </View>
                <Text style={{ fontSize: 20, color: C.texteDoux }}>›</Text>
              </Rangee>
            </Carte>
          );
        })
      )}
    </Ecran>
  );
}
