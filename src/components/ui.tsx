import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, E, R } from './theme';

export function Ecran({ children, defile = true, style }: { children: React.ReactNode; defile?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.ecran}>
      {defile ? (
        <ScrollView contentContainerStyle={[styles.contenu, style]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.contenu, { flex: 1 }, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Titre({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[styles.titre, style]}>
      {children}
    </Text>
  );
}

export function SousTitre({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[styles.sousTitre, style]}>
      {children}
    </Text>
  );
}

export function Texte({ children, doux, style, centre }: { children: React.ReactNode; doux?: boolean; centre?: boolean; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.texte, doux && { color: C.texteDoux }, centre && { textAlign: 'center' }, style]}>{children}</Text>;
}

export function Carte({ children, style, onPress, label }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.carte, pressed && { opacity: 0.85 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.carte, style]}>{children}</View>;
}

type Variante = 'primaire' | 'secondaire' | 'danger' | 'succes' | 'fantome' | 'nuit';

export function Bouton({
  titre,
  onPress,
  variante = 'primaire',
  desactive,
  style,
  grand,
  icone,
  label,
}: {
  titre: string;
  onPress: () => void;
  variante?: Variante;
  desactive?: boolean;
  style?: StyleProp<ViewStyle>;
  grand?: boolean;
  icone?: string;
  label?: string;
}) {
  const v = VARIANTES[variante];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? titre}
      accessibilityState={{ disabled: !!desactive }}
      disabled={desactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bouton,
        { backgroundColor: v.fond, borderColor: v.bord },
        grand && styles.boutonGrand,
        desactive && { opacity: 0.45 },
        pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      <Text style={[styles.boutonTexte, { color: v.texte }, grand && { fontSize: 20 }]}>
        {icone ? `${icone}  ` : ''}
        {titre}
      </Text>
    </Pressable>
  );
}

const VARIANTES: Record<Variante, { fond: string; texte: string; bord: string }> = {
  primaire: { fond: C.miel, texte: C.nuit, bord: C.miel },
  secondaire: { fond: C.carte, texte: C.nuit, bord: C.bord },
  danger: { fond: C.erreur, texte: C.blanc, bord: C.erreur },
  succes: { fond: C.succes, texte: C.blanc, bord: C.succes },
  fantome: { fond: 'transparent', texte: C.nuitDoux, bord: 'transparent' },
  nuit: { fond: C.nuit, texte: C.blanc, bord: C.nuit },
};

export function Rangee({ children, style, gap = E.s }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: 'wrap' }, style]}>{children}</View>;
}

export function Puce({ texte, actif, onPress, couleur }: { texte: string; actif?: boolean; onPress?: () => void; couleur?: string }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!actif }}
      onPress={onPress}
      style={[styles.puce, actif && { backgroundColor: couleur ?? C.nuit, borderColor: couleur ?? C.nuit }]}
    >
      <Text style={[styles.puceTexte, actif && { color: C.blanc }]}>{texte}</Text>
    </Pressable>
  );
}

export function Segment<T extends string | number>({ options, valeur, onChange }: { options: { v: T; t: string }[]; valeur: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segment} accessibilityRole="radiogroup">
      {options.map((o) => (
        <Pressable
          key={String(o.v)}
          accessibilityRole="radio"
          accessibilityState={{ checked: o.v === valeur }}
          onPress={() => onChange(o.v)}
          style={[styles.segmentItem, o.v === valeur && styles.segmentActif]}
        >
          <Text style={[styles.segmentTexte, o.v === valeur && { color: C.blanc }]}>{o.t}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Champ({ etiquette, ...props }: TextInputProps & { etiquette: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.etiquette}>{etiquette}</Text>
      <TextInput
        accessibilityLabel={etiquette}
        placeholderTextColor="#9AA0AE"
        {...props}
        style={[styles.champ, props.multiline && { minHeight: 90, textAlignVertical: 'top' }, props.style]}
      />
    </View>
  );
}

export function Interrupteur({ titre, detail, valeur, onChange }: { titre: string; detail?: string; valeur: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: valeur }}
      accessibilityLabel={titre}
      onPress={() => onChange(!valeur)}
      style={styles.interrupteur}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.texteFort}>{titre}</Text>
        {detail ? <Text style={[styles.texte, { color: C.texteDoux, fontSize: 14 }]}>{detail}</Text> : null}
      </View>
      <View style={[styles.piste, valeur && { backgroundColor: C.succes }]}>
        <View style={[styles.bouleSwitch, valeur && { alignSelf: 'flex-end' }]} />
      </View>
    </Pressable>
  );
}

export function Avatar({ emoji, couleur, taille = 44 }: { emoji: string; couleur: string; taille?: number }) {
  return (
    <View style={{ width: taille, height: taille, borderRadius: taille / 2, backgroundColor: couleur, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: taille * 0.5 }}>{emoji}</Text>
    </View>
  );
}

export function Vide({ emoji, titre, texte, action }: { emoji: string; titre: string; texte: string; action?: React.ReactNode }) {
  return (
    <View style={{ alignItems: 'center', padding: E.xl, gap: E.s }}>
      <Text style={{ fontSize: 48 }}>{emoji}</Text>
      <Text style={[styles.sousTitre, { textAlign: 'center' }]}>{titre}</Text>
      <Text style={[styles.texte, { textAlign: 'center', color: C.texteDoux }]}>{texte}</Text>
      {action}
    </View>
  );
}

export function Chargement() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.fond }}>
      <ActivityIndicator color={C.miel} size="large" />
    </View>
  );
}

export function Stat({ valeur, libelle, couleur }: { valeur: string | number; libelle: string; couleur?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValeur, couleur ? { color: couleur } : null]}>{valeur}</Text>
      <Text style={styles.statLibelle}>{libelle}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: C.fond },
  contenu: { padding: E.l, gap: E.m, paddingBottom: E.xl * 2 },
  titre: { fontSize: 28, fontWeight: '800', color: C.texte },
  sousTitre: { fontSize: 20, fontWeight: '700', color: C.texte },
  texte: { fontSize: 16, color: C.texte, lineHeight: 22 },
  texteFort: { fontSize: 16, color: C.texte, fontWeight: '700' },
  carte: { backgroundColor: C.carte, borderRadius: R.m, padding: E.l, borderWidth: 1, borderColor: C.bord, gap: E.s },
  bouton: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: R.m, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, minHeight: 48 },
  boutonGrand: { paddingVertical: 18, minHeight: 60 },
  boutonTexte: { fontSize: 16, fontWeight: '700' },
  puce: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5, borderColor: C.bord, backgroundColor: C.carte, minHeight: 40, justifyContent: 'center' },
  puceTexte: { fontSize: 15, color: C.texte, fontWeight: '600' },
  segment: { flexDirection: 'row', backgroundColor: C.mielClair, borderRadius: R.m, padding: 4, gap: 4 },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: R.s, alignItems: 'center', minHeight: 40, justifyContent: 'center' },
  segmentActif: { backgroundColor: C.nuit },
  segmentTexte: { fontSize: 15, fontWeight: '700', color: C.nuit },
  etiquette: { fontSize: 14, fontWeight: '700', color: C.texteDoux },
  champ: { backgroundColor: C.carte, borderWidth: 1.5, borderColor: C.bord, borderRadius: R.s, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: C.texte },
  interrupteur: { flexDirection: 'row', alignItems: 'center', gap: E.m, paddingVertical: E.s, minHeight: 48 },
  piste: { width: 52, height: 30, borderRadius: 15, backgroundColor: '#C9CED8', padding: 3 },
  bouleSwitch: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.blanc },
  stat: { flex: 1, minWidth: 90, backgroundColor: C.mielClair, borderRadius: R.m, padding: E.m, alignItems: 'center' },
  statValeur: { fontSize: 24, fontWeight: '800', color: C.nuit },
  statLibelle: { fontSize: 13, color: C.texteDoux, textAlign: 'center' },
});
