import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { FicheMot } from '../../components/FicheMot';
import { Carte, Ecran, Texte, Vide } from '../../components/ui';
import { useStore } from '../../store/store';

export default function DetailMot() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { motParId } = useStore();
  const mot = motParId(String(id));
  if (!mot) return <Vide emoji="🔎" titre="Mot introuvable" texte="Il a peut-être été supprimé." />;
  return (
    <Ecran>
      <Stack.Screen options={{ title: mot.mot }} />
      <Carte>
        <FicheMot mot={mot} />
      </Carte>
      {mot.aVerifier ? (
        <Texte doux style={{ fontSize: 13 }}>
          Nouveau mot : sa fiche (définition, phrase, origine et prononciation) n’a pas encore été révisée par une enseignante ou un enseignant.
        </Texte>
      ) : null}
    </Ecran>
  );
}
