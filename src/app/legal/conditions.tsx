import { Stack } from 'expo-router';
import React from 'react';
import { TexteLegal } from '../../components/TexteLegal';
import { CONDITIONS } from '../../legal/textes';

export default function Conditions() {
  return (
    <>
      <Stack.Screen options={{ title: 'Conditions' }} />
      <TexteLegal titre="Conditions d’utilisation" sections={CONDITIONS} />
    </>
  );
}
