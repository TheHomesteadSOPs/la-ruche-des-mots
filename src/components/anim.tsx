import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { useStore } from '../store/store';
import { C } from './theme';

const NATIF = Platform.OS !== 'web';

/** Vrai si les animations sont permises (réglage de l'app et « réduire les animations » de l'appareil). */
export function useAnimations(): boolean {
  const { donnees } = useStore();
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduit)
      .catch(() => {});
    const s = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduit);
    return () => s.remove();
  }, []);
  return donnees.reglages.animations && !reduit;
}

const PIECES = ['🐝', '⭐', '🌼', '🍯', '✨'];
const COULEURS = [C.miel, '#E4572E', '#17BEBB', '#76B041', '#8E44AD', '#3A86FF', '#D81E5B'];

/** Pluie de confettis (carrés de couleur et petits emojis). Ne bloque jamais les touchers. */
export function Confettis({ nombre = 40, duree = 2600, declencheur = 0 }: { nombre?: number; duree?: number; declencheur?: number | string }) {
  const actif = useAnimations();
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(
    () =>
      Array.from({ length: nombre }, (_, i) => ({
        x: Math.random() * width,
        derive: (Math.random() - 0.5) * 120,
        delai: Math.random() * 500,
        tours: (Math.random() - 0.5) * 6,
        taille: 8 + Math.random() * 8,
        emoji: i % 5 === 0 ? PIECES[i % PIECES.length] : undefined,
        couleur: COULEURS[i % COULEURS.length],
        v: new Animated.Value(0),
      })),
    // Nouvelles pièces à chaque déclenchement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nombre, width, declencheur],
  );
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!actif) return;
    setVisible(true);
    const anims = pieces.map((p) =>
      Animated.timing(p.v, { toValue: 1, duration: duree, delay: p.delai, easing: Easing.in(Easing.quad), useNativeDriver: NATIF }),
    );
    Animated.parallel(anims).start(() => setVisible(false));
    return () => anims.forEach((a) => a.stop());
  }, [pieces, duree, actif]);

  if (!actif || !visible) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => {
        const style = {
          position: 'absolute' as const,
          left: p.x,
          top: -30,
          opacity: p.v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
          transform: [
            { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, height + 60] }) },
            { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.derive] }) },
            { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.tours * 360}deg`] }) },
          ],
        };
        return p.emoji ? (
          <Animated.Text key={i} style={[style, { fontSize: p.taille * 2 }]}>
            {p.emoji}
          </Animated.Text>
        ) : (
          <Animated.View key={i} style={[style, { width: p.taille, height: p.taille * 0.6, backgroundColor: p.couleur, borderRadius: 2 }]} />
        );
      })}
    </View>
  );
}

/** Fait apparaître son contenu avec un rebond (à chaque changement de `cle`). */
export function Rebond({ children, cle, style, delai = 0 }: { children: React.ReactNode; cle?: string | number; style?: StyleProp<ViewStyle>; delai?: number }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(actif ? 0 : 1)).current;
  useEffect(() => {
    if (!actif) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const a = Animated.spring(v, { toValue: 1, friction: 5, tension: 120, delay: delai, useNativeDriver: NATIF });
    a.start();
    return () => a.stop();
  }, [cle, actif, v, delai]);
  return (
    <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Petite secousse horizontale (mauvaise réponse). */
export function Secousse({ children, cle, style }: { children: React.ReactNode; cle?: string | number; style?: StyleProp<ViewStyle> }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!actif) return;
    v.setValue(0);
    const a = Animated.sequence(
      [10, -10, 7, -7, 3, 0].map((x) => Animated.timing(v, { toValue: x, duration: 55, useNativeDriver: NATIF })),
    );
    a.start();
    return () => a.stop();
  }, [cle, actif, v]);
  return <Animated.View style={[style, { transform: [{ translateX: v }] }]}>{children}</Animated.View>;
}

/** Pulsation continue, pour attirer l'œil (abeille de l'accueil, série en cours…). */
export function Pulsation({ children, style, amplitude = 0.08, duree = 900 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; amplitude?: number; duree?: number }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!actif) return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duree, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIF }),
        Animated.timing(v, { toValue: 0, duration: duree, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIF }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [actif, v, duree]);
  return <Animated.View style={[style, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + amplitude] }) }] }]}>{children}</Animated.View>;
}

/** L'abeille qui vole en rond (accueil). */
export function AbeilleVolante({ taille = 44 }: { taille?: number }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!actif) return;
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: NATIF }));
    a.start();
    return () => a.stop();
  }, [actif, v]);
  const pas = [0, 0.25, 0.5, 0.75, 1];
  return (
    <Animated.Text
      accessibilityElementsHidden
      style={{
        fontSize: taille,
        transform: [
          { translateX: v.interpolate({ inputRange: pas, outputRange: [0, 10, 0, -10, 0] }) },
          { translateY: v.interpolate({ inputRange: pas, outputRange: [0, -6, 0, -6, 0] }) },
          { rotate: v.interpolate({ inputRange: pas, outputRange: ['-6deg', '6deg', '-6deg', '6deg', '-6deg'] }) },
        ],
      }}
    >
      🐝
    </Animated.Text>
  );
}

/** « +3 ⭐ » qui monte et s'efface. */
export function GainFlottant({ texte, cle }: { texte: string; cle: string | number }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: actif ? 1300 : 1, easing: Easing.out(Easing.cubic), useNativeDriver: NATIF });
    a.start();
    return () => a.stop();
  }, [cle, v, actif]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        alignSelf: 'center',
        top: -6,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, -46] }) }, { scale: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.6, 1.2, 1] }) }],
      }}
    >
      <Text style={{ fontSize: 26, fontWeight: '900', color: C.mielFonce, textShadowColor: '#fff', textShadowRadius: 6 }}>{texte}</Text>
    </Animated.View>
  );
}

/** Barre de progression qui se remplit en douceur. */
export function BarreAnimee({ ratio, couleur = C.miel, hauteur = 12, fond = '#ECE6D8' }: { ratio: number; couleur?: string; hauteur?: number; fond?: string }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const cible = Math.max(0, Math.min(1, ratio));
    if (!actif) v.setValue(cible);
    else Animated.timing(v, { toValue: cible, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [ratio, actif, v]);
  return (
    <View style={{ height: hauteur, backgroundColor: fond, borderRadius: hauteur / 2, overflow: 'hidden' }}>
      <Animated.View style={{ height: hauteur, backgroundColor: couleur, borderRadius: hauteur / 2, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

/** Colonne de podium qui monte. */
export function ColonnePodium({ hauteur, couleur, children, delai = 0 }: { hauteur: number; couleur: string; children?: React.ReactNode; delai?: number }) {
  const actif = useAnimations();
  const v = useRef(new Animated.Value(actif ? 0 : 1)).current;
  useEffect(() => {
    if (!actif) return;
    const a = Animated.spring(v, { toValue: 1, friction: 6, delay: delai, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [actif, v, delai]);
  return (
    <Animated.View
      style={{
        height: v.interpolate({ inputRange: [0, 1], outputRange: [0, hauteur] }),
        backgroundColor: couleur,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 6,
        overflow: 'hidden',
      }}
    >
      {children}
    </Animated.View>
  );
}
