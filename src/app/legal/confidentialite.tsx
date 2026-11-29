import { Stack } from 'expo-router';
import React from 'react';
import { TexteLegal } from '../../components/TexteLegal';
import { POLITIQUE } from '../../legal/textes';

export default function Confidentialite() {
  return (
    <>
      <Stack.Screen options={{ title: 'Confidentialité' }} />
      <TexteLegal titre="Politique de confidentialité" sections={POLITIQUE} />
    </>
  );
}
