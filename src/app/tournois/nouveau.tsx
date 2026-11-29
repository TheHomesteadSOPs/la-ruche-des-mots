import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { C } from '../../components/theme';
import { Bouton, Carte, Champ, Ecran, Puce, Rangee, Segment, SousTitre, Texte } from '../../components/ui';
import { NIVEAUX } from '../../engine/types';
import { BAREME_DEFAUT } from '../../store/modeles';
import { useStore } from '../../store/store';

const BAREMES: { v: string; t: string; b: number[] }[] = [
  { v: 'classique', t: '10-8-6-5…', b: BAREME_DEFAUT },
  { v: 'f1', t: '25-18-15…', b: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1] },
  { v: 'simple', t: '3-2-1', b: [3, 2, 1] },
];

export default function NouveauTournoi() {
  const { donnees, creerTournoi, ajouterParticipant } = useStore();
  const [nom, setNom] = useState('');
  const [ids, setIds] = useState<string[]>([]);
  const [bareme, setBareme] = useState('classique');
  const [niveaux, setNiveaux] = useState<number[]>([1, 2, 3]);
  const [nouveau, setNouveau] = useState('');

  const basculer = <T,>(t: T[], v: T) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]);

  const creer = () => {
    const t = creerTournoi({
      nom: nom.trim() || 'Tournoi',
      participantIds: ids,
      bareme: BAREMES.find((b) => b.v === bareme)!.b,
      config: { niveaux },
    });
    router.replace(`/tournois/${t.id}`);
  };

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Nouveau tournoi' }} />
      <Champ etiquette="Nom du tournoi" value={nom} onChangeText={setNom} placeholder="Ex. : Grand tournoi de la classe de 5e" maxLength={60} />

      <SousTitre>Participants ({ids.length})</SousTitre>
      <Rangee>
        {donnees.participants.map((p) => (
          <Puce key={p.id} texte={`${p.emoji} ${p.nom}`} actif={ids.includes(p.id)} couleur={p.couleur} onPress={() => setIds((x) => basculer(x, p.id))} />
        ))}
      </Rangee>
      <Rangee>
        <Champ etiquette="Ajouter rapidement" value={nouveau} onChangeText={setNouveau} placeholder="Prénom" maxLength={30} style={{ minWidth: 180 }} />
        <Bouton
          titre="Ajouter"
          variante="secondaire"
          desactive={!nouveau.trim()}
          style={{ alignSelf: 'flex-end' }}
          onPress={() => {
            const p = ajouterParticipant({ nom: nouveau });
            setIds((x) => [...x, p.id]);
            setNouveau('');
          }}
        />
      </Rangee>

      <SousTitre>Points par manche</SousTitre>
      <Segment options={BAREMES.map(({ v, t }) => ({ v, t }))} valeur={bareme} onChange={setBareme} />
      <Texte doux style={{ fontSize: 14 }}>
        Points selon le rang à chaque manche : {BAREMES.find((b) => b.v === bareme)!.b.join(', ')}. En cas d’égalité, les victoires puis les mots réussis départagent.
      </Texte>

      <Carte>
        <Text style={{ fontWeight: '700', color: C.texteDoux }}>Niveaux proposés par défaut</Text>
        <Rangee>
          {NIVEAUX.map((n) => (
            <Puce key={n.id} texte={n.cycle} actif={niveaux.includes(n.id)} onPress={() => setNiveaux((x) => basculer(x, n.id))} />
          ))}
        </Rangee>
      </Carte>

      <Bouton grand titre="Créer le tournoi" onPress={creer} desactive={ids.length < 2} />
      {ids.length < 2 ? <Texte doux centre>Un tournoi compte au moins deux participants.</Texte> : null}
    </Ecran>
  );
}
