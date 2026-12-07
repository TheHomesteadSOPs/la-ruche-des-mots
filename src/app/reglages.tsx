import { router, Stack } from 'expo-router';
import React from 'react';
import { Share, Text } from 'react-native';
import { confirmer } from '../components/outils';
import { C } from '../components/theme';
import { Bouton, Carte, Ecran, Interrupteur, Segment, SousTitre, Texte } from '../components/ui';
import { jouer } from '../components/sons';
import { dire } from '../components/voix';
import { MARQUE } from '../config/marque';
import { useStore } from '../store/store';

export default function Reglages() {
  const { donnees, modifierReglages, effacerTout } = useStore();
  const r = donnees.reglages;

  const exporter = () => {
    const { enCours: _ignore, ...reste } = donnees;
    Share.share({ title: `${MARQUE.nom} — mes données`, message: JSON.stringify(reste, null, 2) }).catch(() => {});
  };

  return (
    <Ecran>
      <Stack.Screen options={{ title: 'Réglages' }} />

      <SousTitre>Voix</SousTitre>
      <Carte>
        <Text style={{ fontWeight: '700', color: C.texteDoux }}>Accent de la synthèse vocale</Text>
        <Segment
          options={[
            { v: 'fr-CA', t: '⚜️ Québec' },
            { v: 'fr-FR', t: 'France' },
          ]}
          valeur={r.voix}
          onChange={(voix) => modifierReglages({ voix })}
        />
        <Text style={{ fontWeight: '700', color: C.texteDoux }}>Débit</Text>
        <Segment
          options={[
            { v: 0.7, t: 'Lent' },
            { v: 0.9, t: 'Normal' },
            { v: 1.05, t: 'Rapide' },
          ]}
          valeur={r.debit}
          onChange={(debit) => modifierReglages({ debit })}
        />
        <Bouton titre="Tester la voix" icone="🔊" variante="secondaire" onPress={() => dire('Bienvenue au concours d’épellation. Votre mot est : abeille.', r)} />
        <Texte doux style={{ fontSize: 13 }}>
          La voix utilise le moteur de synthèse de votre appareil. Si l’accent québécois n’est pas installé, l’appareil choisit une autre voix française.
        </Texte>
        <Interrupteur titre="Lire automatiquement" detail="Lire la définition, la phrase ou l’origine dès qu’on l’affiche." valeur={r.lireAuto} onChange={(lireAuto) => modifierReglages({ lireAuto })} />
      </Carte>

      <SousTitre>Sons et animations</SousTitre>
      <Carte>
        <Interrupteur titre="Effets sonores" detail="Applaudissements, trompettes, roulement de tambour… La voix qui dicte les mots n’est pas touchée." valeur={r.sons} onChange={(sons) => modifierReglages({ sons })} />
        {r.sons ? <Bouton titre="Tester les sons" icone="🎺" variante="secondaire" onPress={() => jouer('victoire', r)} /> : null}
        <Interrupteur titre="Animations et confettis" detail="Désactivées automatiquement si l’appareil demande de réduire les animations." valeur={r.animations} onChange={(animations) => modifierReglages({ animations })} />
      </Carte>

      <SousTitre>Récompenses</SousTitre>
      <Carte>
        <Interrupteur
          titre="Système de récompenses"
          detail="Étoiles, badges, rangs et séries de jours pour motiver les joueurs. Les parents peuvent fixer des récompenses réelles à échanger contre des étoiles."
          valeur={r.recompenses}
          onChange={(recompenses) => modifierReglages({ recompenses })}
        />
        {r.recompenses ? <Bouton titre="Ouvrir le coffre aux trésors" icone="🎁" variante="secondaire" onPress={() => router.push('/recompenses')} /> : null}
        <Texte doux style={{ fontSize: 13 }}>Quand c’est désactivé, la progression est mise en pause et rien n’est affiché.</Texte>
      </Carte>

      <SousTitre>Jeu</SousTitre>
      <Carte>
        <Interrupteur titre="Vibrations" valeur={r.haptique} onChange={(haptique) => modifierReglages({ haptique })} />
        <Interrupteur
          titre="Accepter l’orthographe rectifiée"
          detail="En pratique, accepter les graphies de 1990 (ognon, nénufar, évènement), comme le recommandent l’OQLF et le ministère de l’Éducation."
          valeur={r.accepteRectifiee}
          onChange={(accepteRectifiee) => modifierReglages({ accepteRectifiee })}
        />
        <Text style={{ fontWeight: '700', color: C.texteDoux }}>Minuterie par défaut</Text>
        <Segment
          options={[
            { v: 0, t: 'Aucune' },
            { v: 30, t: '30 s' },
            { v: 60, t: '1 min' },
            { v: 90, t: '1 min 30' },
          ]}
          valeur={r.minuterieDefaut}
          onChange={(minuterieDefaut) => modifierReglages({ minuterieDefaut })}
        />
      </Carte>

      <SousTitre>Mes données</SousTitre>
      <Carte>
        <Texte>
          {donnees.participants.length} participants · {donnees.concours.length} concours · {donnees.tournois.length} tournois · {donnees.pratique.length} mots pratiqués
        </Texte>
        <Texte doux style={{ fontSize: 13 }}>Tout est enregistré uniquement sur cet appareil. Rien n’est envoyé sur Internet.</Texte>
        <Bouton titre="Exporter mes données" icone="📤" variante="secondaire" onPress={exporter} />
        <Bouton
          titre="Effacer toutes les données"
          variante="danger"
          onPress={() =>
            confirmer(
              'Effacer toutes les données ?',
              'Participants, listes, concours, tournois et historique de pratique seront supprimés définitivement de cet appareil.',
              () => {
                effacerTout();
                router.dismissTo('/');
              },
              'Tout effacer',
            )
          }
        />
      </Carte>

      <SousTitre>À propos</SousTitre>
      <Carte>
        <Text style={{ fontWeight: '800', color: C.nuit, fontSize: 17 }}>
          🐝 {MARQUE.nom} · version {MARQUE.version}
        </Text>
        <Texte doux>Une réalisation de {MARQUE.editeur}.</Texte>
        <Bouton titre="Règlement du concours" variante="secondaire" onPress={() => router.push('/regles')} />
        <Bouton titre="Politique de confidentialité" variante="secondaire" onPress={() => router.push('/legal/confidentialite')} />
        <Bouton titre="Conditions d’utilisation" variante="secondaire" onPress={() => router.push('/legal/conditions')} />
        <Texte doux style={{ fontSize: 13 }}>Pour nous joindre : {MARQUE.courriel}</Texte>
      </Carte>
    </Ecran>
  );
}
