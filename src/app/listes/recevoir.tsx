import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { C } from '../../components/theme';
import { Bouton, Carte, Champ, Ecran, Texte } from '../../components/ui';
import { MARQUE } from '../../config/marque';
import { motsDepuisPartage } from '../../data/import';
import { decoderListe } from '../../engine/partage';
import { nouvelId, useStore } from '../../store/store';

export default function RecevoirListe() {
  const params = useLocalSearchParams<{ code?: string }>();
  const { donnees, enregistrerListe } = useStore();
  const [texte, setTexte] = useState(typeof params.code === 'string' ? params.code : '');

  const recue = useMemo(() => (texte.trim() ? decoderListe(texte) : null), [texte]);
  const nomPropose = recue?.nom || 'Liste reçue';
  const dejaLa = recue ? donnees.listes.find((l) => l.nom === nomPropose && l.mots.length === recue.mots.length) : undefined;

  const ajouter = () => {
    if (!recue) return;
    const id = nouvelId('l');
    // Évite deux listes du même nom : « Mots de la semaine 12 (2) ».
    let nom = nomPropose;
    for (let i = 2; donnees.listes.some((l) => l.nom === nom); i++) nom = `${nomPropose} (${i})`;
    enregistrerListe({ id, nom, mots: motsDepuisPartage(recue.mots, id), creeLe: Date.now() });
    router.replace(`/listes/${id}`);
  };

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Recevoir une liste' }} />
      {!params.code ? (
        <Champ
          etiquette="Code ou lien de partage"
          value={texte}
          onChangeText={setTexte}
          placeholder="RUCHE1.…"
          multiline
          autoCapitalize="none"
          autoCorrect={false}
        />
      ) : null}
      {texte.trim() && !recue ? (
        <Texte style={{ color: C.erreur }}>Ce code est incomplet ou abîmé. Vérifiez qu’il a été copié en entier.</Texte>
      ) : null}
      {recue ? (
        <Carte>
          <Text style={{ fontSize: 20, fontWeight: '800', color: C.nuit }}>📝 {nomPropose}</Text>
          <Texte doux>
            {recue.mots.length} mot{recue.mots.length > 1 ? 's' : ''} : {recue.mots.slice(0, 12).map((m) => m.mot).join(', ')}
            {recue.mots.length > 12 ? '…' : ''}
          </Texte>
          {dejaLa ? <Texte doux style={{ fontSize: 13 }}>Vous avez déjà une liste de ce nom avec le même nombre de mots.</Texte> : null}
          <Bouton titre="Ajouter à mes listes" icone="📥" onPress={ajouter} />
        </Carte>
      ) : null}
      <Texte doux style={{ fontSize: 13 }}>
        La liste est enregistrée seulement sur cet appareil. Vous pourrez ensuite la choisir en pratique ou pour un concours. {MARQUE.nom} ne crée aucun compte.
      </Texte>
    </Ecran>
  );
}
