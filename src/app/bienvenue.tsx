import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { C, E } from '../components/theme';
import { Bouton, Carte, Ecran, Texte, Titre } from '../components/ui';
import { MARQUE } from '../config/marque';
import { useStore } from '../store/store';

export default function Bienvenue() {
  const { modifierReglages } = useStore();
  const accepter = () => {
    modifierReglages({ avisVu: true });
    router.back();
  };
  return (
    <Ecran>
      <Text style={{ fontSize: 56, textAlign: 'center' }}>🐝</Text>
      <Titre style={{ textAlign: 'center' }}>Bienvenue dans {MARQUE.nom}</Titre>
      <Texte centre doux>
        L’application pour animer des concours d’épellation en français : soirées de jeux, fêtes d’enfants et salle de classe.
      </Texte>

      <Carte>
        <Point icone="🎤" titre="Vous êtes l’animateur" texte="Une seule personne tient l’appareil, donne les mots et note les réponses." />
        <Point icone="🎧" titre="Mode pratique" texte="Un joueur s’entraîne seul : l’app dicte le mot et corrige la réponse." />
        <Point icone="🏆" titre="Tournois" texte="Enchaînez plusieurs manches et suivez le classement cumulatif." />
      </Carte>

      <Carte style={{ backgroundColor: C.mielClair, borderColor: C.miel }}>
        <Text style={{ fontWeight: '800', fontSize: 16, color: C.nuit }}>Avis aux parents et au personnel enseignant</Text>
        <Texte>
          Cette application ne crée aucun compte, n’affiche aucune publicité et ne transmet aucune donnée. Les prénoms et les résultats
          que vous saisissez restent uniquement sur cet appareil. Pour les enfants, utilisez un prénom ou un pseudonyme.
        </Texte>
        <Texte>Vous pouvez exporter ou effacer toutes les données à tout moment dans les Réglages.</Texte>
      </Carte>

      <Bouton grand titre="J’ai compris, commencer" onPress={accepter} />
      <Bouton variante="fantome" titre="Lire la politique de confidentialité" onPress={() => router.push('/legal/confidentialite')} />
    </Ecran>
  );
}

function Point({ icone, titre, texte }: { icone: string; titre: string; texte: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: E.m, paddingVertical: 6 }}>
      <Text style={{ fontSize: 26 }}>{icone}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', fontSize: 16, color: C.nuit }}>{titre}</Text>
        <Texte doux>{texte}</Texte>
      </View>
    </View>
  );
}
