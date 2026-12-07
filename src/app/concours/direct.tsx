import { router, Stack } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Confettis, Rebond } from '../../components/anim';
import { FicheMot } from '../../components/FicheMot';
import { jouer } from '../../components/sons';
import { confirmer } from '../../components/outils';
import { C, E, R } from '../../components/theme';
import { Avatar, Bouton, Ecran, Rangee, Texte, Vide } from '../../components/ui';
import { silence, vibrer } from '../../components/voix';
import { actifs, appliquer, participantCourant, type BeeAction } from '../../engine/bee';
import { useStore } from '../../store/store';

export default function Direct() {
  const { donnees, sauverEnCours, terminerConcours, motParId, participantParId } = useStore();
  const enCours = donnees.enCours;
  const [cacher, setCacher] = useState(false);
  const fini = useRef(false);
  const [bravo, setBravo] = useState(0);
  const phase = enCours?.etat.phase;
  const phasePrecedente = useRef(phase);

  useEffect(() => {
    if (phase === 'championnat' && phasePrecedente.current !== 'championnat') jouer('tambour', donnees.reglages);
    phasePrecedente.current = phase;
  }, [phase, donnees.reglages]);

  useEffect(() => () => silence(), []);

  useEffect(() => {
    if (enCours?.etat.phase === 'termine' && !fini.current) {
      fini.current = true;
      const c = terminerConcours(enCours);
      router.replace({ pathname: '/concours/[id]', params: { id: c.id, fete: '1' } });
    }
  }, [enCours, terminerConcours]);

  if (!enCours) {
    return (
      <Ecran>
        <Vide emoji="🎤" titre="Aucun concours en cours" texte="Lancez un nouveau concours depuis l’accueil." action={<Bouton titre="Nouveau concours" onPress={() => router.replace('/concours/nouveau')} />} />
      </Ecran>
    );
  }

  const s = enCours.etat;
  const qui = participantCourant(s);
  const joueur = qui ? participantParId(qui) : undefined;
  const nom = (id: string) => participantParId(id)?.nom ?? enCours.noms[id] ?? '?';
  const mot = s.motCourant ? motParId(s.motCourant) : undefined;

  const agir = (a: BeeAction) => {
    if (a.type === 'reponse') vibrer(donnees.reglages, a.correct ? 'succes' : 'erreur');
    const suivant = appliquer(s, a);
    if (a.type === 'reponse') {
      const etaitActif = s.spellers.find((p) => p.id === qui)?.actif;
      const estActif = suivant.spellers.find((p) => p.id === qui)?.actif;
      if (a.correct) {
        jouer('applaudissements', donnees.reglages);
        setBravo((x) => x + 1);
      } else jouer(etaitActif && !estActif ? 'elimine' : 'erreur', donnees.reglages);
    }
    sauverEnCours({ ...enCours, etat: suivant, historique: [...enCours.historique, s].slice(-60) });
  };

  const annuler = () => {
    const h = enCours.historique;
    if (!h.length) return;
    sauverEnCours({ ...enCours, etat: h[h.length - 1], historique: h.slice(0, -1) });
  };

  const statutRonde = (id: string) => (s.reussisRonde.includes(id) ? '✓' : s.ratesRonde.includes(id) ? '✗' : '');
  const enJeu = actifs(s).length;

  return (
    <View style={{ flex: 1 }}>
    <Ecran>
      <Stack.Screen
        options={{
          title: `Ronde ${s.ronde}`,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Annuler la dernière décision"
              disabled={!enCours.historique.length}
              onPress={annuler}
              hitSlop={10}
              style={{ opacity: enCours.historique.length ? 1 : 0.35, paddingHorizontal: 8 }}
            >
              <Text style={{ fontSize: 16, fontWeight: '700', color: C.info }}>↶ Annuler</Text>
            </Pressable>
          ),
        }}
      />

      <Rangee style={{ justifyContent: 'space-between' }}>
        <Texte doux>
          {s.config.format === 'points' ? `Ronde ${s.ronde} sur ${s.config.nbRondes}` : `${enJeu} en jeu`} · {enCours.titre}
        </Texte>
      </Rangee>

      {s.message ? (
        <View style={styles.message}>
          <Text style={styles.messageTexte}>{s.message}</Text>
        </View>
      ) : null}

      <Rebond cle={`${qui}-${s.tentatives.length}`}>
      <View style={[styles.joueur, s.phase === 'championnat' && { backgroundColor: C.miel }]}>
        {joueur ? <Avatar emoji={joueur.emoji} couleur={joueur.couleur} taille={52} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={[styles.joueurEtiquette, s.phase === 'championnat' && { color: C.nuit }]}>
            {s.phase === 'championnat' ? '🏆 MOT DU CHAMPIONNAT' : 'AU TOUR DE'}
          </Text>
          <Text style={[styles.joueurNom, s.phase === 'championnat' && { color: C.nuit }]} numberOfLines={1}>
            {qui ? nom(qui) : '—'}
          </Text>
        </View>
      </View>
      </Rebond>

      {s.config.minuterie > 0 ? <Minuterie duree={s.config.minuterie} cle={`${s.tentatives.length}-${s.motCourant}-${s.phase}`} /> : null}

      {mot ? (
        <View style={styles.carteMot}>
          <FicheMot key={mot.id + s.tentatives.length} mot={mot} cacherMot={cacher} />
          <Pressable accessibilityRole="button" onPress={() => setCacher((c) => !c)} style={{ alignSelf: 'center', padding: 6 }}>
            <Text style={{ color: C.texteDoux, fontSize: 14 }}>{cacher ? '👁️ Afficher le mot' : '🙈 Cacher le mot à l’écran'}</Text>
          </Pressable>
        </View>
      ) : (
        <Texte>Mot introuvable.</Texte>
      )}

      <View style={{ flexDirection: 'row', gap: E.m }}>
        <Bouton grand variante="danger" titre="✗  Erreur" label="Mal épelé" onPress={() => agir({ type: 'reponse', correct: false })} style={{ flex: 1 }} />
        <Bouton grand variante="succes" titre="✓  Correct" label="Bien épelé" onPress={() => agir({ type: 'reponse', correct: true })} style={{ flex: 1 }} />
      </View>
      <Rangee style={{ justifyContent: 'space-between' }}>
        <Bouton variante="secondaire" titre="🔄 Remplacer le mot" onPress={() => agir({ type: 'remplacer' })} />
        <Bouton
          variante="fantome"
          titre="Terminer"
          onPress={() => confirmer('Terminer le concours ?', 'Le classement sera établi selon la situation actuelle.', () => agir({ type: 'terminer' }), 'Terminer')}
        />
      </Rangee>

      <Text style={styles.section}>Ordre de passage</Text>
      <View style={{ gap: 6 }}>
        {s.spellers.map((p) => {
          const courant = p.id === qui;
          const st = statutRonde(p.id);
          return (
            <View key={p.id} style={[styles.ligne, courant && styles.ligneCourante, !p.actif && { opacity: 0.45 }]}>
              <Text style={[styles.ligneNom, !p.actif && { textDecorationLine: 'line-through' }]} numberOfLines={1}>
                {participantParId(p.id)?.emoji ?? '🐝'} {nom(p.id)}
              </Text>
              <Text style={styles.ligneStat}>
                {s.config.format === 'points' ? `${p.points} pts` : `${p.reussis}/${p.tentes}`}
                {!p.actif ? ` · éliminé (r. ${p.elimineRonde})` : ''}
              </Text>
              <Text style={[styles.ligneStatut, { color: st === '✓' ? C.succes : C.erreur }]}>{st}</Text>
            </View>
          );
        })}
      </View>
    </Ecran>
    {bravo ? <Confettis declencheur={bravo} nombre={18} duree={1600} /> : null}
    </View>
  );
}

function Minuterie({ duree, cle }: { duree: number; cle: string }) {
  const { donnees } = useStore();
  const [reste, setReste] = useState(duree);
  const [pause, setPause] = useState(true);

  useEffect(() => {
    setReste(duree);
    setPause(true);
  }, [cle, duree]);

  useEffect(() => {
    if (pause || reste <= 0) return;
    const t = setTimeout(() => {
      setReste((r) => r - 1);
      if (reste === 11 || reste === 1) vibrer(donnees.reglages, reste === 1 ? 'erreur' : 'leger');
      if (reste <= 6 && reste > 1) jouer('tic', donnees.reglages);
    }, 1000);
    return () => clearTimeout(t);
  }, [pause, reste, donnees.reglages]);

  const ratio = reste / duree;
  const couleur = reste <= 10 ? C.erreur : reste <= duree / 3 ? C.miel : C.succes;
  const mm = Math.floor(reste / 60);
  const ss = String(reste % 60).padStart(2, '0');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pause ? 'Démarrer la minuterie' : 'Mettre la minuterie en pause'}
      onPress={() => (reste <= 0 ? (setReste(duree), setPause(false)) : setPause((p) => !p))}
      style={styles.minuterie}
    >
      <View style={[styles.minuterieBarre, { width: `${Math.max(0, ratio) * 100}%`, backgroundColor: couleur }]} />
      <Text style={styles.minuterieTexte}>
        {reste <= 0 ? '⏰ Temps écoulé · toucher pour relancer' : `${pause ? '▶' : '⏸'}  ${mm}:${ss}${pause ? '  · toucher pour démarrer' : ''}`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  message: { backgroundColor: C.infoClair, borderRadius: R.s, padding: E.m },
  messageTexte: { color: C.info, fontWeight: '700', fontSize: 15 },
  joueur: { flexDirection: 'row', alignItems: 'center', gap: E.m, backgroundColor: C.nuit, borderRadius: R.m, padding: E.l },
  joueurEtiquette: { color: C.miel, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  joueurNom: { color: C.blanc, fontSize: 26, fontWeight: '900' },
  carteMot: { backgroundColor: C.carte, borderRadius: R.l, borderWidth: 1, borderColor: C.bord, padding: E.l, gap: E.s },
  section: { fontSize: 14, fontWeight: '800', color: C.texteDoux, textTransform: 'uppercase', marginTop: E.s },
  ligne: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.carte, borderRadius: R.s, paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: C.bord, gap: 8 },
  ligneCourante: { borderColor: C.miel, borderWidth: 2, backgroundColor: C.mielClair },
  ligneNom: { flex: 1, fontSize: 16, fontWeight: '700', color: C.nuit },
  ligneStat: { fontSize: 14, color: C.texteDoux },
  ligneStatut: { width: 20, fontSize: 18, fontWeight: '900', textAlign: 'center' },
  minuterie: { height: 44, borderRadius: R.s, backgroundColor: '#ECE6D8', overflow: 'hidden', justifyContent: 'center' },
  minuterieBarre: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  minuterieTexte: { textAlign: 'center', fontWeight: '800', color: C.nuit, fontSize: 15 },
});

