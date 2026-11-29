import { router, Stack } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { C } from '../../components/theme';
import { Bouton, Carte, Champ, Ecran, Puce, Rangee, Segment, Texte, Vide } from '../../components/ui';
import { BANQUE } from '../../data/banque';
import { normaliser } from '../../engine/orthographe';
import { NIVEAUX, nomClasse } from '../../engine/types';
import { useStore } from '../../store/store';

const sansAccent = (s: string) => normaliser(s).normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Mots() {
  const { donnees } = useStore();
  const [onglet, setOnglet] = useState<'banque' | 'listes'>('banque');
  const [niveau, setNiveau] = useState<number | null>(null);
  const [recherche, setRecherche] = useState('');

  const resultats = useMemo(() => {
    const q = sansAccent(recherche);
    return BANQUE.filter((m) => (niveau ? m.niveau === niveau : true)).filter((m) => (q ? sansAccent(m.mot).includes(q) : true));
  }, [niveau, recherche]);

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Banque de mots' }} />
      <Segment
        options={[
          { v: 'banque', t: `Banque (${BANQUE.length})` },
          { v: 'listes', t: `Mes listes (${donnees.listes.length})` },
        ]}
        valeur={onglet}
        onChange={setOnglet}
      />

      {onglet === 'banque' ? (
        <>
          <Champ etiquette="Rechercher" value={recherche} onChangeText={setRecherche} placeholder="Ex. : château" autoCapitalize="none" autoCorrect={false} />
          <Rangee>
            <Puce texte="Tous" actif={niveau === null} onPress={() => setNiveau(null)} />
            {NIVEAUX.map((n) => (
              <Puce key={n.id} texte={n.cycle} actif={niveau === n.id} onPress={() => setNiveau(n.id)} />
            ))}
          </Rangee>
          <Texte doux style={{ fontSize: 13 }}>
            Graphies conformes aux recommandations de l’Office québécois de la langue française. L’orthographe rectifiée est acceptée lorsqu’elle existe.
          </Texte>
          {resultats.map((m) => (
            <Carte key={m.id} onPress={() => router.push(`/mots/${m.id}`)} label={`Voir ${m.mot}`} style={{ paddingVertical: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: C.nuit, flex: 1 }}>
                  {m.mot} {m.quebecisme ? '⚜️' : ''}
                </Text>
                <Text style={{ color: C.texteDoux, fontSize: 13 }}>{nomClasse(m.classe)}</Text>
              </View>
              <Texte doux style={{ fontSize: 14 }} >
                {m.definition}
              </Texte>
            </Carte>
          ))}
          {resultats.length === 0 ? <Vide emoji="🔎" titre="Aucun mot trouvé" texte="Essayez une autre recherche." /> : null}
        </>
      ) : (
        <>
          <Bouton titre="Créer une liste" icone="📝" onPress={() => router.push('/listes/nouvelle')} />
          <Texte doux style={{ fontSize: 14 }}>
            Ajoutez vos propres mots : la liste de la semaine, le vocabulaire d’un thème ou la liste orthographique de votre classe.
          </Texte>
          {donnees.listes.length === 0 ? <Vide emoji="📝" titre="Aucune liste" texte="Vos listes apparaîtront ici et pourront servir en concours comme en pratique." /> : null}
          {donnees.listes.map((l) => (
            <Carte key={l.id} onPress={() => router.push(`/listes/${l.id}`)} label={`Modifier ${l.nom}`}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: C.nuit }}>📝 {l.nom}</Text>
              <Texte doux style={{ fontSize: 14 }} >
                {l.mots.length} mot{l.mots.length > 1 ? 's' : ''} · {l.mots.slice(0, 6).map((m) => m.mot).join(', ')}
                {l.mots.length > 6 ? '…' : ''}
              </Texte>
            </Carte>
          ))}
        </>
      )}
    </Ecran>
  );
}
