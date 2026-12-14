import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { analyserErreurs } from '../engine/erreurs';
import { resumeRevision } from '../engine/revision';
import type { Mot } from '../engine/types';
import type { EssaiPratique } from '../store/modeles';
import { dateFr } from './outils';
import { C, E, R } from './theme';
import { Bouton, Carte, Rangee, Stat, Texte } from './ui';

/** Révision espacée et analyse des erreurs d'un participant (pour les parents et les enseignants). */
export function ProgresOrthographe({
  participantId,
  essais,
  motParId,
}: {
  participantId: string;
  essais: EssaiPratique[];
  motParId: (id: string) => Mot | undefined;
}) {
  const revision = useMemo(() => resumeRevision(essais, participantId), [essais, participantId]);
  const bilan = useMemo(() => analyserErreurs(essais, participantId, motParId), [essais, participantId, motParId]);
  const total = bilan.reduce((a, b) => a + b.nombre, 0);
  if (revision.enCours + revision.maitrises === 0 && total === 0) return null;

  return (
    <>
      <Carte>
        <Text style={styles.titre}>📅 Révision espacée</Text>
        <Rangee>
          <Stat valeur={revision.dus} libelle="à réviser aujourd’hui" couleur={revision.dus ? C.info : undefined} />
          <Stat valeur={revision.enCours} libelle="en apprentissage" />
          <Stat valeur={revision.maitrises} libelle="maîtrisés" couleur={revision.maitrises ? C.succes : undefined} />
        </Rangee>
        {revision.dus ? (
          <Bouton
            titre="Réviser maintenant"
            icone="📅"
            onPress={() => router.push({ pathname: '/pratique/session', params: { participant: participantId, source: 'revision', nombre: '0', mode: 'ecrire' } })}
          />
        ) : revision.prochaine ? (
          <Texte doux style={{ fontSize: 14 }}>Prochaine révision : {dateFr(revision.prochaine)}.</Texte>
        ) : null}
      </Carte>

      {total > 0 ? (
        <Carte>
          <Text style={styles.titre}>🔎 Ce qui accroche</Text>
          <Texte doux style={{ fontSize: 14 }}>
            Analyse des {total} dernières erreurs en pratique, avec une stratégie à essayer ensemble.
          </Texte>
          {bilan.slice(0, 4).map((b) => (
            <View key={b.categorie.id} style={styles.ligne}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: E.s }}>
                <Text style={{ fontSize: 22 }}>{b.categorie.emoji}</Text>
                <Text style={styles.nom}>{b.categorie.nom}</Text>
                <Text style={styles.pct}>{Math.round((100 * b.nombre) / total)} %</Text>
              </View>
              <View style={styles.barreFond}>
                <View style={[styles.barre, { width: `${Math.max(6, Math.round((100 * b.nombre) / total))}%` }]} />
              </View>
              {b.exemples.length ? (
                <Text style={styles.exemples}>
                  {b.exemples.map((x) => `${x.reponse} → ${x.mot}`).join('   ·   ')}
                </Text>
              ) : null}
              <Text style={styles.conseil}>💡 {b.categorie.conseil}</Text>
            </View>
          ))}
        </Carte>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  titre: { fontWeight: '800', color: C.nuit, fontSize: 16 },
  ligne: { gap: 4, paddingTop: E.s, borderTopWidth: 1, borderTopColor: C.bord },
  nom: { fontWeight: '800', color: C.nuit, fontSize: 15, flex: 1 },
  pct: { fontWeight: '800', color: C.mielFonce },
  barreFond: { height: 8, borderRadius: R.s, backgroundColor: '#ECE6D8', overflow: 'hidden' },
  barre: { height: 8, borderRadius: R.s, backgroundColor: C.miel },
  exemples: { color: C.erreur, fontSize: 14, fontWeight: '600' },
  conseil: { color: C.texteDoux, fontSize: 14 },
});
