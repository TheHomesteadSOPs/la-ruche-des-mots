import { router, Stack } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { dateFr } from '../../components/outils';
import { C } from '../../components/theme';
import { Bouton, Carte, Ecran, Rangee, Texte, Vide } from '../../components/ui';
import { classementTournoi, useStore } from '../../store/store';

export default function Tournois() {
  const { donnees, participantParId } = useStore();
  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Tournois' }} />
      <Bouton grand titre="Créer un tournoi" icone="🏆" onPress={() => router.push('/tournois/nouveau')} />
      {donnees.tournois.length === 0 ? (
        <Vide
          emoji="🏆"
          titre="Aucun tournoi"
          texte="Un tournoi regroupe plusieurs manches (concours) et additionne les points de chaque participant selon son rang."
        />
      ) : (
        donnees.tournois.map((t) => {
          const tete = classementTournoi(t, donnees.concours, (id) => participantParId(id)?.nom ?? '?')[0];
          return (
            <Carte key={t.id} onPress={() => router.push(`/tournois/${t.id}`)} label={`Ouvrir ${t.nom}`}>
              <Rangee style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: C.nuit, flex: 1 }}>{t.nom}</Text>
                <Text style={{ color: t.statut === 'actif' ? C.succes : C.texteDoux, fontWeight: '700' }}>
                  {t.statut === 'actif' ? 'En cours' : 'Terminé'}
                </Text>
              </Rangee>
              <Texte doux style={{ fontSize: 14 }}>
                {t.participantIds.length} participants · {t.concoursIds.length} manche{t.concoursIds.length > 1 ? 's' : ''} · créé le {dateFr(t.creeLe)}
              </Texte>
              {tete && t.concoursIds.length ? (
                <View>
                  <Texte style={{ fontSize: 14 }}>
                    {t.statut === 'termine' ? '🏆 Gagnant : ' : '🥇 En tête : '}
                    <Text style={{ fontWeight: '800' }}>{tete.nom}</Text> ({tete.points} pts)
                  </Texte>
                </View>
              ) : null}
            </Carte>
          );
        })
      )}
    </Ecran>
  );
}
