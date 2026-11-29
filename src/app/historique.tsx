import { router, Stack } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { dateFr } from '../components/outils';
import { C } from '../components/theme';
import { Carte, Ecran, Rangee, Texte, Vide } from '../components/ui';
import { useStore } from '../store/store';

export default function Historique() {
  const { donnees } = useStore();
  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Historique' }} />
      {donnees.concours.length === 0 ? (
        <Vide emoji="🗂️" titre="Aucun concours" texte="Les résultats de vos concours apparaîtront ici." />
      ) : (
        donnees.concours.map((c) => {
          const g = c.resultats.filter((r) => r.gagnant).map((r) => r.nom);
          const t = c.tournoiId ? donnees.tournois.find((x) => x.id === c.tournoiId) : undefined;
          return (
            <Carte key={c.id} onPress={() => router.push(`/concours/${c.id}`)} label={`Voir ${c.titre}`}>
              <Rangee style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: C.nuit, flex: 1 }}>{c.titre}</Text>
                <Text style={{ color: C.texteDoux, fontSize: 13 }}>{dateFr(c.date)}</Text>
              </Rangee>
              <Texte doux style={{ fontSize: 14 }}>
                {g.length ? `🏆 ${g.join(', ')}` : 'Aucun gagnant'} · {c.resultats.length} participants · {c.rondes} rondes
                {t ? ` · ${t.nom}` : ''}
              </Texte>
            </Carte>
          );
        })
      )}
    </Ecran>
  );
}
