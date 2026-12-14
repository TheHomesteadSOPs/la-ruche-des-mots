import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Share, Text } from 'react-native';
import { CodeQR } from '../../components/CodeQR';
import { C } from '../../components/theme';
import { Bouton, Carte, Ecran, SousTitre, Texte, Vide } from '../../components/ui';
import { MARQUE } from '../../config/marque';
import { estDansBanque } from '../../data/import';
import { encoderListe, lienPartage } from '../../engine/partage';
import { useStore } from '../../store/store';

export default function PartagerListe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees } = useStore();
  const liste = donnees.listes.find((l) => l.id === id);

  const partage = useMemo(() => {
    if (!liste || liste.mots.length === 0) return null;
    const { code, complet, qr } = encoderListe(liste.nom, liste.mots, estDansBanque);
    return { code, complet, qr, lien: lienPartage(MARQUE.web, code) };
  }, [liste]);

  if (!liste) return <Vide emoji="🔎" titre="Liste introuvable" texte="Elle a peut-être été supprimée." />;
  if (!partage) return <Vide emoji="📝" titre="Liste vide" texte="Ajoutez des mots avant de partager la liste." />;

  const partagerLien = () =>
    Share.share({
      title: liste.nom,
      message: `Liste « ${liste.nom} » pour ${MARQUE.nom} (${liste.mots.length} mots) : ${partage.lien}\n\nCode à coller dans l’app : ${partage.code}`,
    }).catch(() => {});

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Partager la liste' }} />
      <Texte>
        Les élèves ou les parents ouvrent l’appareil photo de leur téléphone et visent ce code : la liste « {liste.nom} » s’ouvre dans {MARQUE.nom}, prête pour la
        pratique à la maison.
      </Texte>
      {partage.qr ? (
        <Carte style={{ alignItems: 'center' }}>
          <CodeQR valeur={partage.lien} />
          <Texte doux centre style={{ fontSize: 13 }}>
            {liste.mots.length} mot{liste.mots.length > 1 ? 's' : ''}
          </Texte>
        </Carte>
      ) : (
        <Texte doux style={{ fontSize: 14 }}>
          Cette liste est trop longue pour un code QR. Partagez plutôt le lien ou le code ci-dessous.
        </Texte>
      )}
      {!partage.complet ? (
        <Texte doux style={{ fontSize: 13 }}>
          Pour que le code QR reste lisible, il ne contient que les mots. Les mots de la banque retrouvent leur fiche complète ; pour vos définitions personnelles, partagez le
          lien.
        </Texte>
      ) : null}

      <Bouton titre="Envoyer le lien" icone="📤" onPress={partagerLien} />

      <SousTitre>Code de partage</SousTitre>
      <Texte doux style={{ fontSize: 13 }}>
        À coller dans {MARQUE.nom} → Banque de mots → Mes listes → Recevoir une liste.
      </Texte>
      <Text
        selectable
        accessibilityLabel="Code de partage"
        style={{ backgroundColor: C.carte, borderColor: C.bord, borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 12, color: C.nuit }}
      >
        {partage.code}
      </Text>
      <Texte doux style={{ fontSize: 12 }}>
        Aucun compte ni serveur : la liste voyage dans le code lui-même. Elle ne contient que des mots, jamais de prénoms ni de résultats.
      </Texte>
    </Ecran>
  );
}
