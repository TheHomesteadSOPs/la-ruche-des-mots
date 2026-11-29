import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { motsARevoir } from '../../components/outils';
import { C } from '../../components/theme';
import { Bouton, Carte, Ecran, Puce, Rangee, Segment, SousTitre, Texte } from '../../components/ui';
import { NIVEAUX } from '../../engine/types';
import { useStore } from '../../store/store';

export default function PratiqueAccueil() {
  const { donnees } = useStore();
  const [participant, setParticipant] = useState<string>(donnees.participants[0]?.id ?? 'invite');
  const [source, setSource] = useState<string>(`niveau:${donnees.participants[0]?.niveau ?? 1}`);
  const [nombre, setNombre] = useState(10);

  const aRevoir = participant !== 'invite' ? motsARevoir(donnees.pratique, participant) : [];

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Pratique' }} />
      <Carte style={{ backgroundColor: C.mielClair, borderColor: C.miel }}>
        <Text style={{ fontWeight: '800', color: C.nuit, fontSize: 16 }}>🎧 Comment ça marche</Text>
        <Texte>
          L’app prononce le mot. Demandez la définition, la phrase ou l’origine au besoin, puis écrivez le mot. Attention aux accents : ils comptent !
        </Texte>
      </Carte>

      <SousTitre>Qui s’entraîne ?</SousTitre>
      <Rangee>
        {donnees.participants.map((p) => (
          <Puce
            key={p.id}
            texte={`${p.emoji} ${p.nom}`}
            couleur={p.couleur}
            actif={participant === p.id}
            onPress={() => {
              setParticipant(p.id);
              setSource(`niveau:${p.niveau}`);
            }}
          />
        ))}
        <Puce texte="👤 Invité" actif={participant === 'invite'} onPress={() => setParticipant('invite')} />
      </Rangee>
      {participant === 'invite' ? <Texte doux style={{ fontSize: 14 }}>Les résultats d’un invité ne sont pas enregistrés.</Texte> : null}

      <SousTitre>Quels mots ?</SousTitre>
      <Rangee>
        {NIVEAUX.map((n) => (
          <Puce key={n.id} texte={n.cycle} actif={source === `niveau:${n.id}`} onPress={() => setSource(`niveau:${n.id}`)} />
        ))}
        <Puce texte="🎲 Tous les niveaux" actif={source === 'tous'} onPress={() => setSource('tous')} />
        {donnees.listes.map((l) => (
          <Puce key={l.id} texte={`📝 ${l.nom}`} actif={source === `liste:${l.id}`} onPress={() => setSource(`liste:${l.id}`)} />
        ))}
        {aRevoir.length ? <Puce texte={`🔁 Mots à revoir (${aRevoir.length})`} actif={source === 'revoir'} onPress={() => setSource('revoir')} /> : null}
      </Rangee>

      <SousTitre>Combien de mots ?</SousTitre>
      <Segment
        options={[
          { v: 5, t: '5' },
          { v: 10, t: '10' },
          { v: 20, t: '20' },
          { v: 0, t: 'Tous' },
        ]}
        valeur={nombre}
        onChange={setNombre}
      />

      <Bouton
        grand
        titre="Commencer"
        icone="▶️"
        onPress={() => router.push({ pathname: '/pratique/session', params: { participant, source, nombre: String(nombre) } })}
      />
    </Ecran>
  );
}
