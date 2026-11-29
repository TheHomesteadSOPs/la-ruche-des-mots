import { Stack } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { C } from '../components/theme';
import { Carte, Ecran, Texte } from '../components/ui';

const SECTIONS: { titre: string; points: string[] }[] = [
  {
    titre: 'Déroulement',
    points: [
      'Les participants passent à tour de rôle, toujours dans le même ordre. Une ronde est terminée quand chaque participant encore en jeu a reçu un mot.',
      'L’animateur prononce le mot. Le participant répète le mot, l’épelle lettre par lettre, puis répète le mot pour indiquer qu’il a terminé.',
      'Le participant peut demander que le mot soit répété, ainsi que sa définition, une phrase d’exemple, son origine, sa classe grammaticale ou une autre prononciation.',
    ],
  },
  {
    titre: 'Épeler en français',
    points: [
      'Les accents, la cédille et le tréma font partie de l’orthographe : « é » se dit « e accent aigu », « ç » se dit « c cédille ».',
      'Le trait d’union et l’apostrophe doivent être nommés. La ligature « œ » se dit « o e entrelacés » (ou « e dans l’o »).',
      'Majuscules : on ne les exige pas, sauf pour un nom propre.',
      'Orthographe rectifiée : conformément aux recommandations de l’OQLF, les graphies traditionnelles et rectifiées sont acceptées (ex. : oignon ou ognon).',
    ],
  },
  {
    titre: 'Pendant l’épellation',
    points: [
      'Le participant peut recommencer depuis le début, mais ne peut pas changer les lettres déjà dites dans le même ordre.',
      'Si une minuterie est utilisée, le participant doit avoir terminé avant la fin du temps.',
      'En cas d’homophone (ex. : vers, verre, vert), l’animateur donne toujours la phrase d’exemple.',
    ],
  },
  {
    titre: 'Élimination',
    points: [
      'Une erreur élimine le participant à la fin de la ronde.',
      'Si tous les participants d’une ronde se trompent, ils restent tous en jeu et une nouvelle ronde commence.',
      'En duel, si le premier participant se trompe, le second doit épeler le même mot.',
    ],
  },
  {
    titre: 'Ronde de championnat',
    points: [
      'Lorsqu’un seul participant réussit son mot dans une ronde, il doit réussir un mot supplémentaire, le mot du championnat, pour remporter la victoire.',
      'S’il se trompe, les participants éliminés dans cette ronde reviennent en jeu.',
      'Les mots du championnat sont tirés d’un niveau plus difficile.',
    ],
  },
  {
    titre: 'Format « points » (fêtes et soirées)',
    points: [
      'Personne n’est éliminé. Chaque participant épelle un mot par ronde pendant un nombre de rondes fixé.',
      'Chaque mot réussi rapporte des points selon sa difficulté (1 point au 1er cycle, jusqu’à 6 points au niveau Championnat).',
      'Le participant qui a le plus de points à la fin l’emporte.',
    ],
  },
  {
    titre: 'Rôle de l’animateur',
    points: [
      'L’animateur est le seul juge. Il peut remplacer un mot sans pénalité s’il l’a mal prononcé ou si le participant n’a pas pu l’entendre.',
      'Le bouton « Annuler » permet de corriger une décision prise par erreur.',
    ],
  },
];

export default function Regles() {
  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Règlement' }} />
      <Texte doux>
        Ces règles s’inspirent des grands concours d’épellation nord-américains et sont adaptées à la langue française.
      </Texte>
      {SECTIONS.map((s, i) => (
        <Carte key={s.titre}>
          <Text style={{ fontWeight: '900', color: C.nuit, fontSize: 18 }}>
            {i + 1}. {s.titre}
          </Text>
          {s.points.map((p) => (
            <View key={p} style={{ flexDirection: 'row', gap: 8 }}>
              <Text style={{ color: C.miel, fontSize: 16 }}>●</Text>
              <Texte style={{ flex: 1 }}>{p}</Texte>
            </View>
          ))}
        </Carte>
      ))}
    </Ecran>
  );
}
