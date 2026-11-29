import React from 'react';
import { Text } from 'react-native';
import type { Section } from '../legal/textes';
import { C } from './theme';
import { Carte, Ecran, Texte, Titre } from './ui';

export function TexteLegal({ titre, sections }: { titre: string; sections: Section[] }) {
  return (
    <Ecran>
      <Titre>{titre}</Titre>
      {sections.map((s) => (
        <Carte key={s.titre}>
          <Text accessibilityRole="header" style={{ fontWeight: '800', fontSize: 17, color: C.nuit }}>
            {s.titre}
          </Text>
          {s.paragraphes.map((p) => (
            <Texte key={p}>{p}</Texte>
          ))}
        </Carte>
      ))}
    </Ecran>
  );
}
