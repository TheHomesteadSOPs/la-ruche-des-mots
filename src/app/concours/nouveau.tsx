import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { C } from '../../components/theme';
import { Avatar, Bouton, Carte, Champ, Ecran, Interrupteur, Puce, Rangee, Segment, SousTitre, Texte } from '../../components/ui';
import { CONFIG_DEFAUT, demarrer, type BeeConfig } from '../../engine/bee';
import { NIVEAUX } from '../../engine/types';
import { construirePool } from '../../data/pool';
import { useStore } from '../../store/store';
import { confirmer } from '../../components/outils';
import { jouer } from '../../components/sons';

export default function NouveauConcours() {
  const params = useLocalSearchParams<{ tournoi?: string; participants?: string; titre?: string }>();
  const { donnees, ajouterParticipant, sauverEnCours, motParId } = useStore();
  const tournoi = donnees.tournois.find((t) => t.id === params.tournoi);

  const [titre, setTitre] = useState(
    params.titre ? String(params.titre) : tournoi ? `${tournoi.nom} · manche ${tournoi.concoursIds.length + 1}` : `Concours du ${new Date().toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })}`,
  );
  const [choisis, setChoisis] = useState<string[]>(
    tournoi ? tournoi.participantIds : params.participants ? String(params.participants).split(',').filter((id) => donnees.participants.some((p) => p.id === id)) : [],
  );
  const [nouveau, setNouveau] = useState('');
  const [config, setConfig] = useState<BeeConfig>({ ...CONFIG_DEFAUT, minuterie: donnees.reglages.minuterieDefaut, ...(tournoi?.config ?? {}) });
  const [niveaux, setNiveaux] = useState<number[]>(tournoi?.config?.niveaux ?? [1, 2, 3]);
  const [listeIds, setListeIds] = useState<string[]>(tournoi?.config?.listeIds ?? []);

  const maj = (c: Partial<BeeConfig>) => setConfig((x) => ({ ...x, ...c }));
  const basculer = <T,>(t: T[], v: T) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]);

  const listes = donnees.listes.filter((l) => listeIds.includes(l.id));
  const pool = useMemo(() => construirePool(niveaux, listes), [niveaux, listes]);
  const nbMots = pool.paliers.reduce((a, p) => a + p.length, 0);

  const ajouter = () => {
    if (!nouveau.trim()) return;
    const p = ajouterParticipant({ nom: nouveau });
    setChoisis((c) => [...c, p.id]);
    setNouveau('');
  };

  const lancer = () => {
    const go = () => {
      const etat = demarrer({ config, participants: choisis, ...pool });
      const noms: Record<string, string> = {};
      choisis.forEach((id) => (noms[id] = donnees.participants.find((p) => p.id === id)?.nom ?? '?'));
      const mots: Record<string, string> = {};
      pool.paliers.flat().concat(pool.champ).forEach((id) => (mots[id] = motParId(id)?.mot ?? id));
      sauverEnCours({ titre: titre.trim() || 'Concours', tournoiId: tournoi?.id, etat, historique: [], noms, mots });
      jouer(tournoi ? 'fanfare' : 'tambour', donnees.reglages);
      router.replace('/concours/direct');
    };
    if (donnees.enCours) confirmer('Un concours est déjà en cours', 'Le lancer remplacera le concours non terminé.', go, 'Remplacer');
    else go();
  };

  const pret = choisis.length > 0 && nbMots > 0;

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Nouveau concours' }} />
      <Champ etiquette="Titre" value={titre} onChangeText={setTitre} maxLength={60} />

      <SousTitre>Participants ({choisis.length})</SousTitre>
      <Texte doux style={{ fontSize: 14 }}>L’ordre de sélection est l’ordre de passage.</Texte>
      <Rangee>
        {donnees.participants.map((p) => (
          <Puce
            key={p.id}
            texte={`${p.emoji} ${p.nom}${choisis.includes(p.id) ? ` · ${choisis.indexOf(p.id) + 1}` : ''}`}
            actif={choisis.includes(p.id)}
            couleur={p.couleur}
            onPress={() => setChoisis((c) => basculer(c, p.id))}
          />
        ))}
      </Rangee>
      <Rangee>
        <Champ etiquette="Ajouter rapidement" value={nouveau} onChangeText={setNouveau} placeholder="Prénom" maxLength={30} onSubmitEditing={ajouter} style={{ minWidth: 180 }} />
        <Bouton titre="Ajouter" variante="secondaire" onPress={ajouter} desactive={!nouveau.trim()} style={{ alignSelf: 'flex-end' }} />
      </Rangee>
      {choisis.length > 1 ? <Bouton titre="🔀 Ordre aléatoire" variante="fantome" onPress={() => setChoisis((c) => [...c].sort(() => Math.random() - 0.5))} /> : null}

      <SousTitre>Format</SousTitre>
      <Segment
        options={[
          { v: 'elimination', t: 'Élimination' },
          { v: 'points', t: 'Points (fête)' },
        ]}
        valeur={config.format}
        onChange={(format) => maj({ format })}
      />
      <Texte doux style={{ fontSize: 14 }}>
        {config.format === 'elimination'
          ? 'Règles officielles : une erreur élimine le participant. Le dernier en jeu doit réussir le mot du championnat.'
          : 'Personne n’est éliminé : chacun épelle un mot par ronde et accumule des points selon la difficulté. Idéal pour les fêtes d’enfants.'}
      </Texte>
      {config.format === 'points' ? (
        <Segment options={[3, 5, 8, 10].map((n) => ({ v: n, t: `${n} rondes` }))} valeur={config.nbRondes} onChange={(nbRondes) => maj({ nbRondes })} />
      ) : null}

      <SousTitre>Mots</SousTitre>
      <Rangee>
        {NIVEAUX.map((n) => (
          <Puce key={n.id} texte={`${n.cycle}`} actif={niveaux.includes(n.id)} onPress={() => setNiveaux((x) => basculer(x, n.id))} />
        ))}
      </Rangee>
      {donnees.listes.length ? (
        <>
          <Text style={{ fontWeight: '700', color: C.texteDoux }}>Mes listes</Text>
          <Rangee>
            {donnees.listes.map((l) => (
              <Puce key={l.id} texte={`📝 ${l.nom} (${l.mots.length})`} actif={listeIds.includes(l.id)} onPress={() => setListeIds((x) => basculer(x, l.id))} />
            ))}
          </Rangee>
        </>
      ) : null}
      <Texte doux style={{ fontSize: 14 }}>{nbMots} mots disponibles.</Texte>

      <Carte>
        <Interrupteur
          titre="Difficulté progressive"
          detail="Chaque ronde passe au niveau suivant parmi ceux choisis."
          valeur={config.progressif}
          onChange={(progressif) => maj({ progressif })}
        />
        {config.format === 'elimination' ? (
          <>
            <Interrupteur
              titre="Mot du championnat"
              detail="Le dernier participant en jeu doit réussir un mot de plus pour gagner."
              valeur={config.motDuChampionnat}
              onChange={(motDuChampionnat) => maj({ motDuChampionnat })}
            />
            <Interrupteur
              titre="Le mot raté passe au suivant"
              detail="En duel, le second participant reçoit le mot raté par le premier."
              valeur={config.motRateAuSuivant}
              onChange={(motRateAuSuivant) => maj({ motRateAuSuivant })}
            />
          </>
        ) : null}
        <Text style={{ fontWeight: '700', color: C.texteDoux, marginTop: 6 }}>Minuterie par mot</Text>
        <Segment
          options={[
            { v: 0, t: 'Aucune' },
            { v: 30, t: '30 s' },
            { v: 60, t: '1 min' },
            { v: 90, t: '1 min 30' },
          ]}
          valeur={config.minuterie}
          onChange={(minuterie) => maj({ minuterie })}
        />
      </Carte>

      {choisis.length > 0 ? (
        <Rangee>
          {choisis.map((id) => {
            const p = donnees.participants.find((x) => x.id === id);
            return p ? <Avatar key={id} emoji={p.emoji} couleur={p.couleur} taille={36} /> : null;
          })}
        </Rangee>
      ) : null}
      <Bouton grand titre="Lancer le concours" icone="🎤" onPress={lancer} desactive={!pret} />
      {!pret ? <Texte doux centre>{choisis.length === 0 ? 'Choisissez au moins un participant.' : 'Choisissez au moins un niveau ou une liste.'}</Texte> : null}
    </Ecran>
  );
}
