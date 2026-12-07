import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Rebond } from '../components/anim';
import { CarteProgression, PastilleEtoiles } from '../components/jeu';
import { confirmer, dateFr } from '../components/outils';
import { C, E, R } from '../components/theme';
import { Avatar, Bouton, Carte, Champ, Ecran, Interrupteur, Puce, Rangee, SousTitre, Texte, Vide } from '../components/ui';
import { BAREME, questionParent, solde, SUGGESTIONS, type Recompense } from '../engine/recompenses';
import { nouvelId, useStore } from '../store/store';

const EMOJIS_RECOMPENSE = ['🎁', '🍦', '🍕', '📱', '🎮', '🎬', '🎲', '🌙', '🛝', '📚', '🧸', '🎨', '⚽', '🏊', '🍪', '🎟️'];

export default function Coffre() {
  const params = useLocalSearchParams<{ participant?: string }>();
  const { donnees, profil, echanger, enregistrerRecompense, supprimerRecompense, modifierReglages } = useStore();
  const [choisi, setChoisi] = useState<string | undefined>(params.participant ?? donnees.participants[0]?.id);
  const [porte, setPorte] = useState<null | { raison: string; action: () => void }>(null);
  const [edition, setEdition] = useState<Recompense | null>(null);

  if (!donnees.reglages.recompenses) {
    return (
      <Ecran>
        <Stack.Screen options={{ title: 'Récompenses' }} />
        <Vide
          emoji="🎁"
          titre="Les récompenses sont désactivées"
          texte="Activez-les pour que les joueurs gagnent des étoiles, des badges et des rangs, et pour définir vos propres récompenses."
          action={<Bouton titre="Activer les récompenses" onPress={() => modifierReglages({ recompenses: true })} />}
        />
      </Ecran>
    );
  }

  if (!donnees.participants.length) {
    return (
      <Ecran>
        <Stack.Screen options={{ title: 'Récompenses' }} />
        <Vide emoji="👥" titre="Aucun participant" texte="Ajoutez un joueur pour commencer à gagner des étoiles." action={<Bouton titre="Ajouter un participant" onPress={() => router.push('/participants')} />} />
      </Ecran>
    );
  }

  const p = donnees.participants.find((x) => x.id === choisi) ?? donnees.participants[0];
  const pr = profil(p.id);
  const disponible = solde(pr);
  const pourLui = donnees.recompenses.filter((r) => !r.participantIds.length || r.participantIds.includes(p.id)).sort((a, b) => a.cout - b.cout);
  const historique = donnees.echanges.filter((e) => e.participantId === p.id).slice(0, 10);

  const parent = (raison: string, action: () => void) => setPorte({ raison, action });

  return (
    <View style={{ flex: 1 }}>
      <Ecran>
        <Stack.Screen options={{ title: 'Coffre aux trésors' }} />

        <Rangee>
          {donnees.participants.map((x) => (
            <Puce key={x.id} texte={`${x.emoji} ${x.nom}`} couleur={x.couleur} actif={x.id === p.id} onPress={() => setChoisi(x.id)} />
          ))}
        </Rangee>

        <CarteProgression p={p} profil={pr} onPress={() => router.push(`/participants/${p.id}`)} />

        <SousTitre>Récompenses à gagner</SousTitre>
        {pourLui.length === 0 ? (
          <Carte style={{ backgroundColor: C.mielClair, borderColor: C.miel }}>
            <Texte>Aucune récompense pour l’instant. Un parent peut en ajouter : un dessert, une sortie au parc, 30 minutes de jeu…</Texte>
          </Carte>
        ) : null}
        {pourLui.map((r) => {
          const ok = disponible >= r.cout;
          return (
            <View key={r.id} style={[styles.recompense, ok && styles.recompenseOk]}>
              <Text style={{ fontSize: 36 }}>{r.emoji}</Text>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.recompenseNom}>{r.nom}</Text>
                <View style={styles.jauge}>
                  <View style={[styles.jaugeRemplie, { width: `${Math.min(100, (100 * disponible) / r.cout)}%` }]} />
                </View>
                <Text style={styles.petit}>{ok ? 'Assez d’étoiles !' : `Encore ${r.cout - disponible} ⭐`}</Text>
              </View>
              <View style={{ alignItems: 'center', gap: 6 }}>
                <PastilleEtoiles n={r.cout} petite />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Échanger ${r.cout} étoiles contre ${r.nom}`}
                  accessibilityState={{ disabled: !ok }}
                  disabled={!ok}
                  onPress={() => parent(`${p.nom} veut échanger ${r.cout} ⭐ contre « ${r.nom} ».`, () => echanger(r.id, p.id))}
                  style={[styles.echanger, !ok && { opacity: 0.35 }]}
                >
                  <Text style={styles.echangerTexte}>Échanger</Text>
                </Pressable>
              </View>
            </View>
          );
        })}

        <SousTitre>Coin des parents</SousTitre>
        <Carte>
          <Texte doux style={{ fontSize: 14 }}>
            Créez des récompenses réelles et fixez leur prix en étoiles. Chaque échange doit être confirmé par un adulte.
          </Texte>
          <Bouton titre="Ajouter une récompense" icone="➕" onPress={() => parent('Ajouter une récompense', () => setEdition({ id: nouvelId('r'), nom: '', emoji: '🎁', cout: 20, participantIds: [], creeLe: Date.now() }))} />
          {donnees.recompenses.length === 0 ? (
            <Bouton
              titre="Ajouter des idées de récompenses"
              icone="💡"
              variante="secondaire"
              onPress={() =>
                parent('Ajouter des idées de récompenses', () =>
                  SUGGESTIONS.slice(0, 5).forEach((s) => enregistrerRecompense({ ...s, id: nouvelId('r'), participantIds: [], creeLe: Date.now() })),
                )
              }
            />
          ) : null}
          {donnees.recompenses.map((r) => (
            <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={`Modifier ${r.nom}`} onPress={() => parent(`Modifier « ${r.nom} »`, () => setEdition(r))} style={styles.ligne}>
              <Text style={{ fontSize: 22 }}>{r.emoji}</Text>
              <Text style={{ flex: 1, fontWeight: '700', color: C.nuit }} numberOfLines={1}>
                {r.nom}
              </Text>
              <Text style={{ color: C.texteDoux }}>
                {r.cout} ⭐{r.participantIds.length ? ` · ${r.participantIds.length} joueur(s)` : ''}
              </Text>
              <Text style={{ color: C.info, fontWeight: '700' }}>Modifier</Text>
            </Pressable>
          ))}
        </Carte>

        <SousTitre>Comment gagner des étoiles ?</SousTitre>
        <Carte>
          <Texte>⭐ {BAREME.motReussi} par mot réussi (pratique ou concours)</Texte>
          <Texte>🔥 +{BAREME.bonusCombo} toutes les 5 bonnes réponses de suite</Texte>
          <Texte>✅ +{BAREME.sessionTerminee} par pratique terminée, +{BAREME.sessionParfaite} si elle est sans faute (5 mots ou plus)</Texte>
          <Texte>🎤 +{BAREME.participationConcours} pour participer à un concours, +{BAREME.victoireConcours} pour le gagner</Texte>
          <Texte>👑 +{BAREME.victoireTournoi} pour remporter un tournoi</Texte>
          <Texte doux style={{ fontSize: 14 }}>Pratiquer chaque jour allonge la série 🔥 et débloque des badges. Les points d’expérience (XP) font monter de rang, de 🥚 à 👑.</Texte>
        </Carte>

        {historique.length ? (
          <>
            <SousTitre>Récompenses obtenues</SousTitre>
            <Carte>
              {historique.map((e) => (
                <View key={e.id} style={styles.ligne}>
                  <Text style={{ fontSize: 20 }}>{e.emoji}</Text>
                  <Text style={{ flex: 1, color: C.nuit, fontWeight: '600' }} numberOfLines={1}>
                    {e.nom}
                  </Text>
                  <Text style={{ color: C.texteDoux, fontSize: 13 }}>
                    −{e.cout} ⭐ · {dateFr(e.date)}
                  </Text>
                </View>
              ))}
            </Carte>
          </>
        ) : null}
      </Ecran>

      {porte ? (
        <PorteParent
          raison={porte.raison}
          onAnnuler={() => setPorte(null)}
          onOk={() => {
            const a = porte.action;
            setPorte(null);
            a();
          }}
        />
      ) : null}
      {edition ? (
        <EditionRecompense
          r={edition}
          onFermer={() => setEdition(null)}
          onEnregistrer={(r) => {
            enregistrerRecompense(r);
            setEdition(null);
          }}
          onSupprimer={
            donnees.recompenses.some((x) => x.id === edition.id)
              ? () =>
                  confirmer('Supprimer cette récompense ?', 'Les échanges passés restent dans l’historique.', () => {
                    supprimerRecompense(edition.id);
                    setEdition(null);
                  })
              : undefined
          }
        />
      ) : null}
    </View>
  );
}

/** Barrière parentale : une multiplication qu'un jeune enfant ne peut pas deviner facilement. */
function PorteParent({ raison, onOk, onAnnuler }: { raison: string; onOk: () => void; onAnnuler: () => void }) {
  const [q] = useState(() => questionParent());
  const [rep, setRep] = useState('');
  const [erreur, setErreur] = useState(false);
  const valider = () => {
    if (Number(rep.trim()) === q.reponse) onOk();
    else {
      setErreur(true);
      setRep('');
    }
  };
  return (
    <View style={styles.voile} accessibilityViewIsModal>
      <Rebond style={styles.boite}>
        <Text style={{ fontSize: 40 }}>🔐</Text>
        <Text accessibilityRole="header" style={styles.boiteTitre}>
          Question pour un adulte
        </Text>
        <Texte centre doux>
          {raison}
        </Texte>
        <Text style={styles.question}>{q.question}</Text>
        <TextInput
          value={rep}
          onChangeText={(t) => {
            setRep(t.replace(/[^0-9]/g, ''));
            setErreur(false);
          }}
          keyboardType="number-pad"
          autoFocus
          maxLength={3}
          accessibilityLabel="Réponse"
          onSubmitEditing={valider}
          style={[styles.saisie, erreur && { borderColor: C.erreur }]}
        />
        {erreur ? <Text style={{ color: C.erreur, fontWeight: '700' }}>Ce n’est pas la bonne réponse.</Text> : null}
        <Rangee style={{ alignSelf: 'stretch' }}>
          <Bouton titre="Annuler" variante="secondaire" onPress={onAnnuler} style={{ flex: 1 }} />
          <Bouton titre="Confirmer" onPress={valider} desactive={!rep} style={{ flex: 1 }} />
        </Rangee>
      </Rebond>
    </View>
  );
}

function EditionRecompense({ r, onEnregistrer, onFermer, onSupprimer }: { r: Recompense; onEnregistrer: (r: Recompense) => void; onFermer: () => void; onSupprimer?: () => void }) {
  const { donnees } = useStore();
  const [x, setX] = useState(r);
  const maj = (c: Partial<Recompense>) => setX((v) => ({ ...v, ...c }));
  return (
    <View style={styles.voile} accessibilityViewIsModal>
      <View style={[styles.boite, { alignItems: 'stretch' }]}>
        <Text accessibilityRole="header" style={styles.boiteTitre}>
          {onSupprimer ? 'Modifier la récompense' : 'Nouvelle récompense'}
        </Text>
        <Champ etiquette="Récompense" value={x.nom} maxLength={40} placeholder="Ex. : Choisir le souper" onChangeText={(nom) => maj({ nom })} />
        <Rangee gap={4}>
          {EMOJIS_RECOMPENSE.map((e) => (
            <Pressable key={e} accessibilityLabel={`Icône ${e}`} onPress={() => maj({ emoji: e })} style={{ opacity: x.emoji === e ? 1 : 0.35, padding: 2 }}>
              <Text style={{ fontSize: 26 }}>{e}</Text>
            </Pressable>
          ))}
        </Rangee>
        <Text style={styles.etiquette}>Prix en étoiles</Text>
        <Rangee>
          {[10, 20, 30, 50, 75, 100, 150].map((n) => (
            <Puce key={n} texte={`${n} ⭐`} actif={x.cout === n} onPress={() => maj({ cout: n })} />
          ))}
        </Rangee>
        <Text style={styles.etiquette}>Pour qui ?</Text>
        <Interrupteur titre="Tout le monde" valeur={!x.participantIds.length} onChange={(v) => maj({ participantIds: v ? [] : donnees.participants.map((p) => p.id) })} />
        {x.participantIds.length ? (
          <Rangee>
            {donnees.participants.map((p) => (
              <Pressable
                key={p.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: x.participantIds.includes(p.id) }}
                onPress={() => maj({ participantIds: x.participantIds.includes(p.id) ? x.participantIds.filter((i) => i !== p.id) : [...x.participantIds, p.id] })}
                style={{ opacity: x.participantIds.includes(p.id) ? 1 : 0.35, alignItems: 'center' }}
              >
                <Avatar emoji={p.emoji} couleur={p.couleur} taille={36} />
                <Text style={{ fontSize: 12, color: C.nuit }}>{p.nom}</Text>
              </Pressable>
            ))}
          </Rangee>
        ) : null}
        <Rangee>
          <Bouton titre="Annuler" variante="secondaire" onPress={onFermer} style={{ flex: 1 }} />
          <Bouton titre="Enregistrer" onPress={() => onEnregistrer({ ...x, nom: x.nom.trim() })} desactive={!x.nom.trim()} style={{ flex: 1 }} />
        </Rangee>
        {onSupprimer ? <Bouton titre="Supprimer" variante="fantome" onPress={onSupprimer} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  recompense: { flexDirection: 'row', alignItems: 'center', gap: E.m, backgroundColor: C.carte, borderRadius: R.m, borderWidth: 1, borderColor: C.bord, padding: E.m },
  recompenseOk: { borderColor: C.succes, borderWidth: 2, backgroundColor: C.succesClair },
  recompenseNom: { fontSize: 17, fontWeight: '800', color: C.nuit },
  jauge: { height: 8, backgroundColor: '#ECE6D8', borderRadius: 4, overflow: 'hidden' },
  jaugeRemplie: { height: 8, backgroundColor: C.miel, borderRadius: 4 },
  petit: { fontSize: 13, color: C.texteDoux },
  echanger: { backgroundColor: C.succes, borderRadius: R.s, paddingVertical: 8, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' },
  echangerTexte: { color: C.blanc, fontWeight: '800' },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.bord, minHeight: 44 },
  voile: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(30,42,74,0.72)', alignItems: 'center', justifyContent: 'center', padding: E.l },
  boite: { backgroundColor: C.fond, borderRadius: R.l, padding: E.xl, alignItems: 'center', gap: E.m, width: '100%', maxWidth: 440 },
  boiteTitre: { fontSize: 22, fontWeight: '900', color: C.nuit, textAlign: 'center' },
  question: { fontSize: 28, fontWeight: '900', color: C.nuit },
  saisie: { borderWidth: 2, borderColor: C.nuit, borderRadius: R.m, fontSize: 28, textAlign: 'center', paddingVertical: 10, width: 140, color: C.nuit, backgroundColor: C.carte, fontWeight: '800' },
  etiquette: { fontSize: 14, fontWeight: '700', color: C.texteDoux },
});
