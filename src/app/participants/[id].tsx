import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CarteProgression, GrilleBadges } from '../../components/jeu';
import { confirmer, motsARevoir } from '../../components/outils';
import { ProgresOrthographe } from '../../components/progres';
import { C } from '../../components/theme';
import { Avatar, Bouton, Carte, Champ, Ecran, Puce, Rangee, SousTitre, Stat, Texte, Vide } from '../../components/ui';
import { NIVEAUX } from '../../engine/types';
import { COULEURS, EMOJIS } from '../../store/modeles';
import { useStore } from '../../store/store';

export default function Participant() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees, participantParId, modifierParticipant, supprimerParticipant, motParId, profil } = useStore();
  const p = participantParId(String(id));

  const stats = useMemo(() => {
    const concours = donnees.concours.filter((c) => c.resultats.some((r) => r.id === id));
    const res = concours.map((c) => c.resultats.find((r) => r.id === id)!);
    const essais = donnees.pratique.filter((e) => e.participantId === id);
    const reussisConcours = res.reduce((a, r) => a + r.reussis, 0);
    const tentesConcours = res.reduce((a, r) => a + r.tentes, 0);
    return {
      concours: concours.length,
      victoires: res.filter((r) => r.gagnant).length,
      meilleur: res.length ? Math.min(...res.map((r) => r.rang)) : null,
      tauxConcours: tentesConcours ? Math.round((100 * reussisConcours) / tentesConcours) : null,
      essais: essais.length,
      tauxPratique: essais.length ? Math.round((100 * essais.filter((e) => e.correct).length) / essais.length) : null,
      aRevoir: motsARevoir(donnees.pratique, String(id)),
    };
  }, [donnees, id]);

  if (!p) return <Vide emoji="🤷" titre="Participant introuvable" texte="Il a peut-être été supprimé." />;

  return (
    <Ecran>
      <Stack.Screen options={{ title: p.nom }} />
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Avatar emoji={p.emoji} couleur={p.couleur} taille={84} />
      </View>

      {donnees.reglages.recompenses ? (
        <>
          <CarteProgression p={p} profil={profil(p.id)} />
          <Bouton titre="Coffre aux trésors" icone="🎁" variante="secondaire" onPress={() => router.push({ pathname: '/recompenses', params: { participant: p.id } })} />
        </>
      ) : null}

      <Carte>
        <Champ etiquette="Prénom ou pseudonyme" value={p.nom} maxLength={30} onChangeText={(nom) => modifierParticipant(p.id, { nom })} />
        <Champ
          etiquette="Groupe ou équipe (facultatif)"
          value={p.groupe ?? ''}
          maxLength={30}
          placeholder="Ex. : Classe de 4e, Les Abeilles"
          onChangeText={(groupe) => modifierParticipant(p.id, { groupe })}
        />
        <Text style={{ fontWeight: '700', color: C.texteDoux, fontSize: 14 }}>Niveau habituel</Text>
        <Rangee>
          {NIVEAUX.map((n) => (
            <Puce key={n.id} texte={n.cycle} actif={p.niveau === n.id} onPress={() => modifierParticipant(p.id, { niveau: n.id })} />
          ))}
        </Rangee>
        <Text style={{ fontWeight: '700', color: C.texteDoux, fontSize: 14 }}>Avatar</Text>
        <Rangee>
          {EMOJIS.map((e) => (
            <Pressable key={e} accessibilityLabel={`Avatar ${e}`} onPress={() => modifierParticipant(p.id, { emoji: e })} style={{ opacity: p.emoji === e ? 1 : 0.45 }}>
              <Text style={{ fontSize: 30 }}>{e}</Text>
            </Pressable>
          ))}
        </Rangee>
        <Rangee>
          {COULEURS.map((c) => (
            <Pressable
              key={c}
              accessibilityLabel={`Couleur ${c}`}
              onPress={() => modifierParticipant(p.id, { couleur: c })}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c, borderWidth: p.couleur === c ? 3 : 0, borderColor: C.nuit }}
            />
          ))}
        </Rangee>
      </Carte>

      <SousTitre>Statistiques</SousTitre>
      <Rangee>
        <Stat valeur={stats.concours} libelle="concours" />
        <Stat valeur={stats.victoires} libelle="victoires" />
        <Stat valeur={stats.meilleur ? `${stats.meilleur}${stats.meilleur === 1 ? 'er' : 'e'}` : '—'} libelle="meilleur rang" />
      </Rangee>
      <Rangee>
        <Stat valeur={stats.tauxConcours != null ? `${stats.tauxConcours} %` : '—'} libelle="réussite en concours" />
        <Stat valeur={stats.essais} libelle="mots en pratique" />
        <Stat valeur={stats.tauxPratique != null ? `${stats.tauxPratique} %` : '—'} libelle="réussite en pratique" />
      </Rangee>

      <ProgresOrthographe participantId={p.id} essais={donnees.pratique} motParId={motParId} />

      {donnees.reglages.recompenses ? (
        <>
          <SousTitre>Badges ({Object.keys(profil(p.id).badges).length})</SousTitre>
          <GrilleBadges profil={profil(p.id)} />
        </>
      ) : null}

      {stats.aRevoir.length ? (
        <Carte>
          <Text style={{ fontWeight: '800', color: C.nuit, fontSize: 16 }}>Mots à revoir ({stats.aRevoir.length})</Text>
          <Texte doux>{stats.aRevoir.map((m) => motParId(m)?.mot ?? '').filter(Boolean).join(', ')}</Texte>
          <Bouton
            titre="Pratiquer ces mots"
            icone="🎧"
            onPress={() => router.push({ pathname: '/pratique/session', params: { participant: p.id, source: 'revoir', nombre: '0' } })}
          />
        </Carte>
      ) : null}

      <Bouton
        titre="Supprimer ce participant"
        variante="danger"
        onPress={() =>
          confirmer('Supprimer ce participant ?', 'Son historique de pratique sera effacé. Les résultats des concours passés sont conservés.', () => {
            supprimerParticipant(p.id);
            router.back();
          })
        }
      />
    </Ecran>
  );
}
