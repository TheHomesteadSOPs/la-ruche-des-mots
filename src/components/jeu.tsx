import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BADGES, progressionRang, rangPour, rangSuivant, serieActuelle, solde, type ProfilJeu } from '../engine/recompenses';
import type { Participant } from '../store/modeles';
import { useStore } from '../store/store';
import { BarreAnimee, Confettis, Pulsation, Rebond } from './anim';
import { jouer } from './sons';
import { C, E, R } from './theme';
import { Avatar, Bouton } from './ui';

/** Affiche, une à une, les célébrations en attente (badge, rang, récompense). */
export function Celebrations() {
  const { celebrations, retirerCelebration, donnees } = useStore();
  const c = celebrations[0];

  useEffect(() => {
    if (c) jouer(c.son, donnees.reglages, 150);
    // Un son par célébration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id]);

  if (!c || !donnees.reglages.recompenses) return null;
  return (
    <View style={styles.voile} accessibilityViewIsModal>
      <Confettis declencheur={c.id} nombre={50} />
      <Rebond cle={c.id} style={styles.boite}>
        {c.participant ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Avatar emoji={c.participant.emoji} couleur={c.participant.couleur} taille={32} />
            <Text style={{ fontWeight: '800', color: C.texteDoux, fontSize: 16 }}>{c.participant.nom}</Text>
          </View>
        ) : null}
        <Pulsation amplitude={0.12}>
          <View style={styles.medaillon}>
            <Text style={{ fontSize: 64 }}>{c.emoji}</Text>
          </View>
        </Pulsation>
        <Text accessibilityRole="header" style={styles.titre}>
          {c.titre}
        </Text>
        <Text style={styles.texte}>{c.texte}</Text>
        <Bouton grand titre={celebrations.length > 1 ? `Super ! (encore ${celebrations.length - 1})` : 'Super !'} onPress={() => retirerCelebration(c.id)} style={{ alignSelf: 'stretch' }} />
      </Rebond>
    </View>
  );
}

/** Pastille « ⭐ 42 » du solde d'étoiles. */
export function PastilleEtoiles({ n, petite }: { n: number; petite?: boolean }) {
  return (
    <View style={[styles.pastille, petite && { paddingVertical: 2, paddingHorizontal: 8 }]} accessibilityLabel={`${n} étoiles`}>
      <Text style={[styles.pastilleTexte, petite && { fontSize: 14 }]}>⭐ {n}</Text>
    </View>
  );
}

export function PastilleSerie({ n, petite }: { n: number; petite?: boolean }) {
  if (n <= 0) return null;
  return (
    <View style={[styles.pastille, { backgroundColor: '#FFE3D6', borderColor: '#F4A582' }, petite && { paddingVertical: 2, paddingHorizontal: 8 }]} accessibilityLabel={`Série de ${n} jours`}>
      <Text style={[styles.pastilleTexte, { color: '#B23A0E' }, petite && { fontSize: 14 }]}>🔥 {n} j</Text>
    </View>
  );
}

/** Carte de progression d'un participant : rang, expérience, étoiles, série. */
export function CarteProgression({ p, profil, onPress }: { p: Participant; profil: ProfilJeu; onPress?: () => void }) {
  const rang = rangPour(profil.xp);
  const suivant = rangSuivant(profil.xp);
  const serie = serieActuelle(profil);
  const nbBadges = Object.keys(profil.badges).length;
  const contenu = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: E.m }}>
        <View>
          <Avatar emoji={p.emoji} couleur={p.couleur} taille={52} />
          <Text style={styles.rangEmoji}>{rang.emoji}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.nom} numberOfLines={1}>
            {p.nom}
          </Text>
          <Text style={styles.rang}>{rang.nom}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <PastilleEtoiles n={solde(profil)} petite />
          <PastilleSerie n={serie} petite />
        </View>
      </View>
      <BarreAnimee ratio={progressionRang(profil.xp)} />
      <Text style={styles.petit}>
        {suivant ? `${suivant.min - profil.xp} XP avant « ${suivant.nom} » ${suivant.emoji}` : 'Rang maximal atteint !'} · {nbBadges}/{BADGES.length} badges
      </Text>
    </>
  );
  if (onPress)
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`Progression de ${p.nom}`} onPress={onPress} style={({ pressed }) => [styles.carte, pressed && { opacity: 0.85 }]}>
        {contenu}
      </Pressable>
    );
  return <View style={styles.carte}>{contenu}</View>;
}

/** Grille de badges : obtenus en couleur, à venir en gris. */
export function GrilleBadges({ profil }: { profil: ProfilJeu }) {
  return (
    <View style={styles.grille}>
      {BADGES.map((b) => {
        const ok = !!profil.badges[b.id];
        return (
          <View key={b.id} style={[styles.badge, !ok && styles.badgeVerrouille]} accessibilityLabel={`${b.nom} : ${b.description} ${ok ? 'Obtenu.' : 'Pas encore obtenu.'}`}>
            <Text style={[{ fontSize: 30 }, !ok && { opacity: 0.25 }]}>{ok ? b.emoji : '🔒'}</Text>
            <Text style={[styles.badgeNom, !ok && { color: C.texteDoux }]} numberOfLines={2}>
              {b.nom}
            </Text>
            <Text style={styles.badgeDesc} numberOfLines={3}>
              {b.description}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  voile: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(30,42,74,0.72)', alignItems: 'center', justifyContent: 'center', padding: E.xl, zIndex: 100 },
  boite: { backgroundColor: C.fond, borderRadius: R.l, padding: E.xl, alignItems: 'center', gap: E.m, width: '100%', maxWidth: 420, borderWidth: 3, borderColor: C.miel },
  medaillon: { width: 120, height: 120, borderRadius: 60, backgroundColor: C.mielClair, borderWidth: 4, borderColor: C.miel, alignItems: 'center', justifyContent: 'center' },
  titre: { fontSize: 26, fontWeight: '900', color: C.nuit, textAlign: 'center' },
  texte: { fontSize: 17, color: C.texte, textAlign: 'center' },
  pastille: { backgroundColor: C.mielClair, borderColor: C.miel, borderWidth: 1.5, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 12 },
  pastilleTexte: { fontWeight: '900', color: C.mielFonce, fontSize: 17 },
  carte: { backgroundColor: C.carte, borderRadius: R.m, borderWidth: 1, borderColor: C.bord, padding: E.l, gap: E.s },
  nom: { fontSize: 18, fontWeight: '900', color: C.nuit },
  rang: { fontSize: 14, fontWeight: '700', color: C.mielFonce },
  rangEmoji: { position: 'absolute', right: -6, bottom: -4, fontSize: 20 },
  petit: { fontSize: 13, color: C.texteDoux },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: E.s },
  badge: { flexBasis: '30%', flexGrow: 1, backgroundColor: C.mielClair, borderRadius: R.m, borderWidth: 1.5, borderColor: C.miel, padding: E.s, alignItems: 'center', gap: 2, minHeight: 120 },
  badgeVerrouille: { backgroundColor: '#F3F1EC', borderColor: C.bord },
  badgeNom: { fontSize: 13, fontWeight: '800', color: C.nuit, textAlign: 'center' },
  badgeDesc: { fontSize: 11, color: C.texteDoux, textAlign: 'center' },
});
