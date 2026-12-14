import { router, Stack } from 'expo-router';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { C } from '../../components/theme';
import { Bouton, Carte, Champ, Ecran, Puce, Rangee, Segment, SousTitre, Texte } from '../../components/ui';
import { BANQUE } from '../../data/banque';
import { NIVEAUX } from '../../engine/types';
import { useStore } from '../../store/store';

export default function DicteeAccueil() {
  const { donnees, ajouterParticipant } = useStore();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [nouveau, setNouveau] = useState('');
  const [niveaux, setNiveaux] = useState<number[]>([2]);
  const [listeIds, setListeIds] = useState<string[]>([]);
  const [nombre, setNombre] = useState(10);
  const [places, setPlaces] = useState(4);

  const basculer = <T,>(t: T[], v: T) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]);
  const groupes = [...new Set(donnees.participants.map((p) => p.groupe?.trim()).filter((g): g is string => !!g))];
  const nbMots = BANQUE.filter((m) => niveaux.includes(m.niveau)).length + donnees.listes.filter((l) => listeIds.includes(l.id)).reduce((a, l) => a + l.mots.length, 0);

  const ajouter = () => {
    if (!nouveau.trim()) return;
    const p = ajouterParticipant({ nom: nouveau });
    setChoisis((c) => [...c, p.id]);
    setNouveau('');
  };

  const pret = choisis.length >= 2 && nbMots > 0;

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Dictée de sélection' }} />
      <Carte style={{ backgroundColor: C.mielClair, borderColor: C.miel }}>
        <Text style={{ fontWeight: '800', color: C.nuit, fontSize: 16 }}>✍️ Une ronde écrite pour toute la classe</Text>
        <Texte>
          Tout le monde écrit sur une feuille pendant que l’app dicte chaque mot (le mot, la phrase, puis le mot). Ensuite, vous corrigez avec le corrigé, vous entrez les scores, et les meilleurs passent au concours oral.
        </Texte>
      </Carte>

      <SousTitre>Qui écrit la dictée ? ({choisis.length})</SousTitre>
      {groupes.length ? (
        <Rangee>
          {groupes.map((g) => (
            <Puce
              key={g}
              texte={`👥 Tout le groupe « ${g} »`}
              onPress={() => setChoisis((c) => [...new Set([...c, ...donnees.participants.filter((p) => p.groupe?.trim() === g).map((p) => p.id)])])}
            />
          ))}
        </Rangee>
      ) : null}
      <Rangee>
        {donnees.participants.map((p) => (
          <Puce key={p.id} texte={`${p.emoji} ${p.nom}`} couleur={p.couleur} actif={choisis.includes(p.id)} onPress={() => setChoisis((c) => basculer(c, p.id))} />
        ))}
      </Rangee>
      <Rangee>
        <Champ etiquette="Ajouter rapidement" value={nouveau} onChangeText={setNouveau} placeholder="Prénom" maxLength={30} onSubmitEditing={ajouter} style={{ minWidth: 180 }} />
        <Bouton titre="Ajouter" variante="secondaire" onPress={ajouter} desactive={!nouveau.trim()} style={{ alignSelf: 'flex-end' }} />
      </Rangee>

      <SousTitre>Mots</SousTitre>
      <Rangee>
        {NIVEAUX.map((n) => (
          <Puce key={n.id} texte={n.cycle} actif={niveaux.includes(n.id)} onPress={() => setNiveaux((x) => basculer(x, n.id))} />
        ))}
        {donnees.listes.map((l) => (
          <Puce key={l.id} texte={`📝 ${l.nom}`} actif={listeIds.includes(l.id)} onPress={() => setListeIds((x) => basculer(x, l.id))} />
        ))}
      </Rangee>

      <SousTitre>Combien de mots ?</SousTitre>
      <Segment options={[5, 10, 15, 20].map((n) => ({ v: n, t: String(n) }))} valeur={nombre} onChange={setNombre} />

      <SousTitre>Combien de finalistes ?</SousTitre>
      <Segment options={[2, 4, 6, 8, 10].map((n) => ({ v: n, t: String(n) }))} valeur={places} onChange={setPlaces} />
      <Texte doux style={{ fontSize: 14 }}>En cas d’égalité à la dernière place, tous les ex æquo passent au concours oral.</Texte>

      <Bouton
        grand
        titre="Commencer la dictée"
        icone="✍️"
        desactive={!pret}
        onPress={() =>
          router.push({
            pathname: '/dictee/seance',
            params: { participants: choisis.join(','), niveaux: niveaux.join(','), listes: listeIds.join(','), nombre: String(nombre), places: String(places) },
          })
        }
      />
      {!pret ? <Texte doux centre>{choisis.length < 2 ? 'Choisissez au moins deux participants.' : 'Choisissez au moins un niveau ou une liste.'}</Texte> : null}
    </Ecran>
  );
}
