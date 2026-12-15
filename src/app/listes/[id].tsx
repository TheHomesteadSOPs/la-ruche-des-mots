import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { confirmer } from '../../components/outils';
import { C } from '../../components/theme';
import { Bouton, Carte, Champ, Ecran, Puce, Rangee, SousTitre, Texte } from '../../components/ui';
import { analyserImport } from '../../data/import';
import { CLASSES, type Mot } from '../../engine/types';
import type { Liste } from '../../store/modeles';
import { nouvelId, useStore } from '../../store/store';

export default function EditionListe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees, enregistrerListe, supprimerListe } = useStore();
  const existante = donnees.listes.find((l) => l.id === id);
  const [liste, setListe] = useState<Liste>(existante ?? { id: nouvelId('l'), nom: '', mots: [], creeLe: Date.now() });
  const [brouillon, setBrouillon] = useState<Partial<Mot>>({ classe: 'n.m.' });
  const [texteImport, setTexteImport] = useState('');
  const [modeImport, setModeImport] = useState(false);

  const sauver = (l: Liste) => {
    setListe(l);
    if (l.nom.trim()) enregistrerListe(l);
  };

  const ajouterMot = () => {
    if (!brouillon.mot?.trim()) return;
    const m: Mot = {
      id: nouvelId('m'),
      listeId: liste.id,
      niveau: 0,
      mot: brouillon.mot.trim(),
      classe: brouillon.classe ?? '',
      definition: brouillon.definition?.trim() ?? '',
      phrase: brouillon.phrase?.trim() ?? '',
      origine: brouillon.origine?.trim() ?? '',
    };
    sauver({ ...liste, mots: [...liste.mots, m] });
    setBrouillon({ classe: brouillon.classe });
  };

  const importer = () => {
    const mots = analyserImport(texteImport, liste.id);
    sauver({ ...liste, mots: [...liste.mots, ...mots] });
    setTexteImport('');
    setModeImport(false);
  };

  return (
    <Ecran>
      <Stack.Screen options={{ title: existante ? 'Modifier la liste' : 'Nouvelle liste' }} />
      <Champ etiquette="Nom de la liste" value={liste.nom} onChangeText={(nom) => sauver({ ...liste, nom })} placeholder="Ex. : Mots de la semaine 12" maxLength={50} />
      {!liste.nom.trim() ? <Texte doux style={{ fontSize: 13 }}>Donnez un nom à la liste pour l’enregistrer.</Texte> : null}

      <Rangee>
        <Puce texte="✍️ Ajouter un mot" actif={!modeImport} onPress={() => setModeImport(false)} />
        <Puce texte="📋 Coller une liste" actif={modeImport} onPress={() => setModeImport(true)} />
      </Rangee>

      {modeImport ? (
        <Carte>
          <Texte doux style={{ fontSize: 14 }}>
            Un mot par ligne. Facultatif : ajoutez la définition, la phrase, l’origine et la classe, séparées par des points-virgules. Les mots déjà dans la banque reprennent
            automatiquement leurs renseignements.
          </Texte>
          <Champ
            etiquette="Mots"
            multiline
            value={texteImport}
            onChangeText={setTexteImport}
            placeholder={'grenouille\nhippopotame ; Gros mammifère d’Afrique ; L’hippopotame se baigne.'}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Bouton titre="Importer" onPress={importer} desactive={!texteImport.trim() || !liste.nom.trim()} />
        </Carte>
      ) : (
        <Carte>
          <Champ etiquette="Mot" value={brouillon.mot ?? ''} onChangeText={(mot) => setBrouillon({ ...brouillon, mot })} autoCapitalize="none" autoCorrect={false} />
          <Text style={{ fontWeight: '700', color: C.texteDoux, fontSize: 14 }}>Classe</Text>
          <Rangee>
            {Object.entries(CLASSES)
              .slice(0, 9)
              .map(([k, v]) => (
                <Puce key={k} texte={v} actif={brouillon.classe === k} onPress={() => setBrouillon({ ...brouillon, classe: k })} />
              ))}
          </Rangee>
          <Champ etiquette="Définition" value={brouillon.definition ?? ''} onChangeText={(definition) => setBrouillon({ ...brouillon, definition })} multiline />
          <Champ etiquette="Phrase d’exemple" value={brouillon.phrase ?? ''} onChangeText={(phrase) => setBrouillon({ ...brouillon, phrase })} multiline />
          <Champ etiquette="Origine (facultatif)" value={brouillon.origine ?? ''} onChangeText={(origine) => setBrouillon({ ...brouillon, origine })} />
          <Bouton titre="Ajouter à la liste" icone="➕" onPress={ajouterMot} desactive={!brouillon.mot?.trim() || !liste.nom.trim()} />
        </Carte>
      )}

      <SousTitre>Mots ({liste.mots.length})</SousTitre>
      {liste.mots.map((m) => (
        <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.carte, borderRadius: 8, padding: 12, borderWidth: 1, borderColor: C.bord }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 16, color: C.nuit }}>{m.mot}</Text>
            {m.definition ? <Texte doux style={{ fontSize: 13 }}>{m.definition}</Texte> : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Retirer ${m.mot}`}
            hitSlop={10}
            onPress={() => sauver({ ...liste, mots: liste.mots.filter((x) => x.id !== m.id) })}
          >
            <Text style={{ fontSize: 18, color: C.erreur }}>✕</Text>
          </Pressable>
        </View>
      ))}

      {existante && liste.mots.length > 0 ? (
        <Bouton titre="Partager la liste (code QR)" icone="📲" variante="secondaire" onPress={() => router.push(`/listes/partager?id=${liste.id}`)} />
      ) : null}

      {existante ? (
        <Bouton
          titre="Supprimer la liste"
          variante="fantome"
          onPress={() =>
            confirmer('Supprimer cette liste ?', 'Les mots de la liste seront effacés.', () => {
              supprimerListe(liste.id);
              router.back();
            })
          }
        />
      ) : null}
    </Ecran>
  );
}
