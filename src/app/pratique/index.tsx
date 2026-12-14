import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { motsARevoir } from '../../components/outils';
import { C } from '../../components/theme';
import { Bouton, Carte, Ecran, Puce, Rangee, Segment, SousTitre, Texte } from '../../components/ui';
import { motsDus, type ModePratique } from '../../engine/revision';
import { NIVEAUX } from '../../engine/types';
import { useStore } from '../../store/store';

export default function PratiqueAccueil() {
  const { donnees } = useStore();
  const [participant, setParticipant] = useState<string>(donnees.participants[0]?.id ?? 'invite');
  const [source, setSource] = useState<string>(`niveau:${donnees.participants[0]?.niveau ?? 1}`);
  const [nombre, setNombre] = useState(10);
  const [mode, setMode] = useState<ModePratique>('ecrire');

  const aRevoir = participant !== 'invite' ? motsARevoir(donnees.pratique, participant) : [];
  const dus = participant !== 'invite' ? motsDus(donnees.pratique, participant) : [];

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

      {dus.length ? (
        <Carte style={{ borderColor: C.info, backgroundColor: C.infoClair }}>
          <Text style={{ fontWeight: '800', color: C.nuit, fontSize: 16 }}>📅 Révision du jour : {dus.length} mot{dus.length > 1 ? 's' : ''}</Text>
          <Texte doux style={{ fontSize: 14 }}>Les mots ratés reviennent après 1, 3, 7 puis 14 jours, jusqu’à ce qu’ils soient bien retenus.</Texte>
          <Bouton
            titre="Réviser maintenant"
            icone="📅"
            onPress={() => router.push({ pathname: '/pratique/session', params: { participant, source: 'revision', nombre: '0', mode: 'ecrire' } })}
          />
        </Carte>
      ) : null}

      <SousTitre>Quel jeu ?</SousTitre>
      <Segment
        options={[
          { v: 'ecrire', t: '⌨️ Écrire' },
          { v: 'choix', t: '✅ Le bon mot' },
          { v: 'trous', t: '🧩 Mot à trous' },
        ]}
        valeur={mode}
        onChange={setMode}
      />
      <Texte doux style={{ fontSize: 14 }}>
        {mode === 'ecrire'
          ? 'L’app dicte, le joueur écrit le mot au complet. C’est l’épreuve du concours.'
          : mode === 'choix'
            ? 'Le joueur choisit la bonne orthographe parmi quatre. Idéal pour les plus jeunes ou pour découvrir une liste.'
            : 'Le joueur complète la partie piège du mot : accent, consonne double, son « o », « an », etc.'}
      </Texte>

      <SousTitre>Quels mots ?</SousTitre>
      <Rangee>
        {NIVEAUX.map((n) => (
          <Puce key={n.id} texte={n.cycle} actif={source === `niveau:${n.id}`} onPress={() => setSource(`niveau:${n.id}`)} />
        ))}
        <Puce texte="🎲 Tous les niveaux" actif={source === 'tous'} onPress={() => setSource('tous')} />
        {donnees.listes.map((l) => (
          <Puce key={l.id} texte={`📝 ${l.nom}`} actif={source === `liste:${l.id}`} onPress={() => setSource(`liste:${l.id}`)} />
        ))}
        {dus.length ? <Puce texte={`📅 Révision du jour (${dus.length})`} actif={source === 'revision'} onPress={() => setSource('revision')} /> : null}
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
        onPress={() => router.push({ pathname: '/pratique/session', params: { participant, source, nombre: String(nombre), mode } })}
      />
    </Ecran>
  );
}
