import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BarreAnimee, Confettis, GainFlottant, Rebond, Secousse } from '../../components/anim';
import { Epellation, FicheMot } from '../../components/FicheMot';
import { PastilleEtoiles } from '../../components/jeu';
import { jouer } from '../../components/sons';
import { melanger, motsARevoir } from '../../components/outils';
import { C, E, R } from '../../components/theme';
import { Bouton, Ecran, Rangee, Stat, Texte, Titre, Vide } from '../../components/ui';
import { dire, silence, vibrer } from '../../components/voix';
import { BANQUE } from '../../data/banque';
import { comparer, estCorrect } from '../../engine/orthographe';
import type { Mot } from '../../engine/types';
import { useStore } from '../../store/store';

const ACCENTS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'î', 'ï', 'ô', 'û', 'ù', 'ü', 'ç', 'œ', 'æ', '’', '-'];

export default function Session() {
  const params = useLocalSearchParams<{ participant: string; source: string; nombre: string }>();
  const { donnees, motParId, ajouterEssai, participantParId, gagner } = useStore();
  const r = donnees.reglages;
  const joueur = participantParId(params.participant);

  const file = useMemo<Mot[]>(() => {
    const src = params.source ?? 'tous';
    let mots: Mot[];
    if (src.startsWith('niveau:')) mots = BANQUE.filter((m) => m.niveau === Number(src.split(':')[1]));
    else if (src.startsWith('liste:')) mots = donnees.listes.find((l) => l.id === src.slice(6))?.mots ?? [];
    else if (src === 'revoir') mots = motsARevoir(donnees.pratique, params.participant).map((id) => motParId(id)).filter((m): m is Mot => !!m);
    else mots = BANQUE;
    const n = Number(params.nombre) || 0;
    const m = melanger(mots);
    return n > 0 ? m.slice(0, n) : m;
    // La file est figée au début de la séance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [i, setI] = useState(0);
  const [reponse, setReponse] = useState('');
  const [verdict, setVerdict] = useState<null | boolean>(null);
  const [resultats, setResultats] = useState<{ mot: Mot; correct: boolean; reponse: string }[]>([]);
  const [combo, setCombo] = useState(0);
  const [etoilesSession, setEtoilesSession] = useState(0);
  const [gain, setGain] = useState<{ texte: string; cle: number } | null>(null);
  const bilanFait = useRef(false);
  const jeu = r.recompenses;
  const champ = useRef<React.ComponentRef<typeof TextInput>>(null);
  const mot = file[i];

  useEffect(() => {
    if (mot && r.lireAuto) {
      const t = setTimeout(() => dire(mot.mot, r), 350);
      return () => clearTimeout(t);
    }
  }, [mot, r]);

  useEffect(() => () => silence(), []);

  // Fin de la séance : bonus, sons et confettis (une seule fois).
  const termine = file.length > 0 && !mot;
  useEffect(() => {
    if (!termine || bilanFait.current) return;
    bilanFait.current = true;
    const ok = resultats.filter((x) => x.correct).length;
    const g = gagner(params.participant, { type: 'session', reussis: ok, total: resultats.length, date: Date.now() });
    if (g?.etoiles) setEtoilesSession((x) => x + g.etoiles);
    if (ok === resultats.length && ok >= 5) jouer('victoire', r);
    else if (ok >= resultats.length / 2) jouer('applaudissements', r);
    else jouer('etoile', r);
  }, [termine, resultats, gagner, params.participant, r]);

  if (file.length === 0) {
    return <Vide emoji="📭" titre="Aucun mot à pratiquer" texte="Choisissez un autre niveau ou une autre liste." action={<Bouton titre="Retour" onPress={() => router.back()} />} />;
  }

  const mot2 = (m: Mot) => (r.accepteRectifiee ? m : { ...m, variantes: (m.variantes ?? []).filter((v) => v.replace("'", '’') === m.mot) });

  const verifier = (passer = false) => {
    if (!mot) return;
    const ok = !passer && estCorrect(reponse, mot2(mot));
    const nouveauCombo = ok ? combo + 1 : 0;
    setVerdict(ok);
    setCombo(nouveauCombo);
    vibrer(r, ok ? 'succes' : 'erreur');
    jouer(ok ? 'bonne-reponse' : 'erreur', r);
    if (ok && nouveauCombo >= 3) jouer('combo', r, 350);
    const g = gagner(params.participant, { type: 'mot', correct: ok, niveau: mot.niveau, mot: mot.mot, combo: nouveauCombo, date: Date.now() });
    if (g?.etoiles) {
      setEtoilesSession((x) => x + g.etoiles);
      setGain({ texte: `+${g.etoiles} ⭐`, cle: Date.now() });
    }
    setResultats((x) => [...x, { mot, correct: ok, reponse: passer ? '' : reponse }]);
    if (params.participant && params.participant !== 'invite') {
      ajouterEssai({ participantId: params.participant, motId: mot.id, correct: ok, date: Date.now() });
    }
    if (!ok) setTimeout(() => dire(`${mot.mot}`, r), 450);
  };

  const suivant = () => {
    setVerdict(null);
    setReponse('');
    setI((x) => x + 1);
    setTimeout(() => champ.current?.focus(), 400);
  };

  if (!mot) {
    const ok = resultats.filter((x) => x.correct).length;
    const rates = resultats.filter((x) => !x.correct);
    return (
      <View style={{ flex: 1 }}>
      <Ecran>
        <Stack.Screen options={{ title: 'Bilan' }} />
        <Rebond>
          <Text style={{ fontSize: 72, textAlign: 'center' }}>{ok === resultats.length ? '🏆' : ok >= resultats.length / 2 ? '🐝' : '💪'}</Text>
        </Rebond>
        <Titre style={{ textAlign: 'center' }}>
          {ok} sur {resultats.length}
        </Titre>
        {jeu && joueur && etoilesSession > 0 ? (
          <Rebond delai={400} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: C.mielFonce }}>+{etoilesSession} ⭐ gagnées</Text>
          </Rebond>
        ) : null}
        <Texte centre doux>
          {ok === resultats.length ? 'Parfait ! Bravo !' : ok >= resultats.length / 2 ? 'Beau travail, continue !' : 'Chaque essai te fait progresser.'}
        </Texte>
        <Rangee>
          <Stat valeur={`${Math.round((100 * ok) / Math.max(1, resultats.length))} %`} libelle="réussite" />
          <Stat valeur={rates.length} libelle="à revoir" couleur={rates.length ? C.erreur : undefined} />
        </Rangee>
        {rates.map((x) => (
          <View key={x.mot.id} style={styles.rate}>
            <Text style={{ fontWeight: '800', fontSize: 18, color: C.nuit }}>{x.mot.mot}</Text>
            {x.reponse ? <Text style={{ color: C.erreur, textDecorationLine: 'line-through' }}>{x.reponse}</Text> : <Text style={{ color: C.texteDoux }}>(passé)</Text>}
          </View>
        ))}
        {rates.length && joueur ? (
          <Bouton titre="Repratiquer les mots ratés" icone="🔁" onPress={() => router.replace({ pathname: '/pratique/session', params: { participant: params.participant, source: 'revoir', nombre: '0' } })} />
        ) : null}
        <Bouton titre="Terminer" variante="nuit" onPress={() => router.back()} />
      </Ecran>
      {ok >= resultats.length / 2 && ok > 0 ? <Confettis nombre={ok === resultats.length ? 70 : 35} /> : null}
      </View>
    );
  }

  const inserer = (c: string) => setReponse((x) => x + c);

  return (
    <View style={{ flex: 1 }}>
    <Ecran>
      <Stack.Screen options={{ title: `Mot ${i + 1} sur ${file.length}` }} />
      <BarreAnimee ratio={i / file.length} hauteur={10} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}>
        <Texte doux>
          {joueur ? `${joueur.emoji} ${joueur.nom} · ` : ''}
          {resultats.filter((x) => x.correct).length} réussi(s)
        </Texte>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          {combo >= 2 ? (
            <Rebond cle={combo}>
              <View style={styles.combo} accessibilityLabel={`${combo} bonnes réponses de suite`}>
                <Text style={styles.comboTexte}>🔥 ×{combo}</Text>
              </View>
            </Rebond>
          ) : null}
          {jeu && joueur ? (
            <View>
              <PastilleEtoiles n={etoilesSession} petite />
              {gain ? <GainFlottant texte={gain.texte} cle={gain.cle} /> : null}
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.carte}>
        <FicheMot key={mot.id} mot={mot} cacherMot={verdict === null} animateur={false} />
      </View>

      {verdict === null ? (
        <>
          <TextInput
            ref={champ}
            value={reponse}
            onChangeText={setReponse}
            placeholder="Écris le mot ici"
            placeholderTextColor="#9AA0AE"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
            importantForAutofill="no"
            keyboardType={'default'}
            returnKeyType="done"
            onSubmitEditing={() => reponse.trim() && verifier()}
            accessibilityLabel="Ta réponse"
            style={styles.saisie}
          />
          <View style={styles.accents}>
            {ACCENTS.map((a) => (
              <Pressable key={a} accessibilityLabel={`Insérer ${a}`} onPress={() => inserer(a)} style={styles.touche}>
                <Text style={styles.toucheTexte}>{a}</Text>
              </Pressable>
            ))}
            <Pressable accessibilityLabel="Effacer une lettre" onPress={() => setReponse((x) => [...x].slice(0, -1).join(''))} style={[styles.touche, { minWidth: 56 }]}>
              <Text style={styles.toucheTexte}>⌫</Text>
            </Pressable>
          </View>
          <Bouton grand titre="Vérifier" onPress={() => verifier()} desactive={!reponse.trim()} />
          <Bouton variante="fantome" titre="Je ne sais pas, voir la réponse" onPress={() => verifier(true)} />
        </>
      ) : (
        <Animation ok={verdict} cle={i}>
        <View style={[styles.verdict, { backgroundColor: verdict ? C.succesClair : C.erreurClair, borderColor: verdict ? C.succes : C.erreur }]}>
          <Text style={[styles.verdictTitre, { color: verdict ? C.succes : C.erreur }]}>{verdict ? bravo(i, combo) : '✗ Pas tout à fait… on continue !'}</Text>
          {!verdict && reponse ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }} accessibilityLabel={`Ta réponse : ${reponse}`}>
              {comparer(reponse, mot.mot).map((c, k) => (
                <Text key={k} style={{ fontSize: 24, fontWeight: '800', color: c.ok ? C.nuit : C.erreur, textDecorationLine: c.ok ? 'none' : 'underline' }}>
                  {c.car}
                </Text>
              ))}
            </View>
          ) : null}
          <Texte>Ça s’épelle :</Texte>
          <Epellation mot={mot.mot} />
          <Bouton grand titre={i + 1 < file.length ? 'Mot suivant' : 'Voir le bilan'} onPress={suivant} />
        </View>
        </Animation>
      )}
    </Ecran>
    {verdict ? <Confettis declencheur={i} nombre={combo >= 5 ? 40 : 16} duree={1800} /> : null}
    </View>
  );
}

const BRAVOS = ['✓ Bravo, c’est exact !', '✓ Excellent !', '✓ Bien joué !', '✓ Parfait !', '✓ Wow, bravo !', '✓ Tu l’as !'];

function bravo(i: number, combo: number): string {
  if (combo >= 10) return `🔥 ${combo} de suite, incroyable !`;
  if (combo >= 5) return `🔥 ${combo} de suite, tu es en feu !`;
  return BRAVOS[i % BRAVOS.length];
}

function Animation({ ok, cle, children }: { ok: boolean; cle: number; children: React.ReactNode }) {
  return ok ? <Rebond cle={cle}>{children}</Rebond> : <Secousse cle={cle}>{children}</Secousse>;
}

const styles = StyleSheet.create({
  carte: { backgroundColor: C.carte, borderRadius: R.l, borderWidth: 1, borderColor: C.bord, padding: E.l },
  saisie: { backgroundColor: C.carte, borderWidth: 2, borderColor: C.nuit, borderRadius: R.m, fontSize: 26, paddingVertical: 14, paddingHorizontal: 16, textAlign: 'center', color: C.nuit, fontWeight: '700' },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  touche: { minWidth: 42, height: 44, borderRadius: R.s, backgroundColor: C.carte, borderWidth: 1, borderColor: C.bord, alignItems: 'center', justifyContent: 'center' },
  toucheTexte: { fontSize: 20, fontWeight: '700', color: C.nuit },
  verdict: { borderRadius: R.l, borderWidth: 2, padding: E.l, gap: E.m },
  verdictTitre: { fontSize: 22, fontWeight: '900' },
  combo: { backgroundColor: '#FFE3D6', borderColor: '#F4A582', borderWidth: 1.5, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 10 },
  comboTexte: { fontWeight: '900', color: '#B23A0E', fontSize: 15 },
  rate: { backgroundColor: C.carte, borderRadius: R.s, padding: E.m, borderWidth: 1, borderColor: C.bord, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
