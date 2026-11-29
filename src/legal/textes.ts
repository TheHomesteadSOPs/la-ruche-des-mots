import { MARQUE } from '../config/marque';

export interface Section {
  titre: string;
  paragraphes: string[];
}

export const POLITIQUE: Section[] = [
  {
    titre: 'En bref',
    paragraphes: [
      `${MARQUE.nom} ne recueille, ne transmet et ne vend aucun renseignement personnel. L’application fonctionne entièrement hors ligne. Elle n’a ni compte utilisateur, ni publicité, ni outil d’analyse, ni traceur, ni achat intégré.`,
    ],
  },
  {
    titre: 'Responsable de la protection des renseignements personnels',
    paragraphes: [
      `${MARQUE.editeur} est responsable de l’application. Pour toute question concernant la protection des renseignements personnels, écrivez à ${MARQUE.courriel}.`,
    ],
  },
  {
    titre: 'Renseignements saisis dans l’application',
    paragraphes: [
      'L’animateur peut saisir le prénom ou le pseudonyme des participants, un groupe facultatif, ainsi que les résultats des concours et des séances de pratique. Il peut aussi créer des listes de mots.',
      'Ces renseignements sont enregistrés uniquement dans la mémoire locale de l’appareil. Ils ne sont jamais envoyés à l’éditeur ni à un tiers. L’éditeur n’y a pas accès.',
      'Nous recommandons de n’inscrire ni nom de famille ni autre renseignement permettant d’identifier un enfant.',
    ],
  },
  {
    titre: 'Synthèse vocale',
    paragraphes: [
      'La lecture des mots utilise le moteur de synthèse vocale intégré à l’appareil (iOS ou Android). L’application n’enregistre pas la voix et n’utilise pas le microphone.',
    ],
  },
  {
    titre: 'Enfants',
    paragraphes: [
      'L’application peut être utilisée par des enfants sous la supervision d’un adulte. Comme aucun renseignement n’est recueilli ni transmis, elle respecte la loi américaine COPPA, les exigences des magasins d’applications pour les applications destinées aux familles et la Loi sur la protection des renseignements personnels dans le secteur privé du Québec (Loi 25).',
    ],
  },
  {
    titre: 'Vos droits',
    paragraphes: [
      'Vous gardez le contrôle complet de vos données. Dans Réglages, vous pouvez exporter toutes les données dans un format lisible ou les effacer définitivement. Désinstaller l’application efface aussi toutes les données.',
      'Les sauvegardes automatiques de l’appareil (iCloud ou Google) peuvent inclure les données de l’application selon vos propres réglages ; elles relèvent alors des conditions d’Apple ou de Google.',
    ],
  },
  {
    titre: 'Partage',
    paragraphes: [
      'Si vous utilisez le bouton « Partager les résultats » ou « Exporter mes données », le contenu est transmis seulement à l’application que vous choisissez (courriel, messagerie, etc.), à votre initiative.',
    ],
  },
  {
    titre: 'Modifications',
    paragraphes: [
      `Toute modification de cette politique sera indiquée dans une mise à jour de l’application. Dernière mise à jour : ${MARQUE.majPolitique}.`,
    ],
  },
];

export const CONDITIONS: Section[] = [
  {
    titre: 'Utilisation',
    paragraphes: [
      `${MARQUE.nom} est offerte pour animer des concours d’épellation en français, à des fins de loisir et d’apprentissage. L’utilisation est gratuite et ne nécessite aucun compte.`,
    ],
  },
  {
    titre: 'Contenu linguistique',
    paragraphes: [
      'Les mots, définitions, phrases et origines sont fournis à titre éducatif. Nous suivons les recommandations de l’Office québécois de la langue française et acceptons l’orthographe rectifiée. En cas de doute lors d’un concours officiel, l’animateur ou le jury demeure seul juge.',
      'Les listes que vous créez vous appartiennent. Vous êtes responsable de leur contenu.',
    ],
  },
  {
    titre: 'Supervision',
    paragraphes: ['Lorsque l’application est utilisée avec des enfants, un adulte doit animer ou superviser l’activité.'],
  },
  {
    titre: 'Responsabilité',
    paragraphes: [
      'L’application est fournie telle quelle. Puisque les données sont conservées sur votre appareil, nous ne pouvons pas les récupérer en cas de perte, de désinstallation ou de bris de l’appareil.',
    ],
  },
  {
    titre: 'Droit applicable',
    paragraphes: ['Ces conditions sont régies par les lois du Québec et les lois fédérales du Canada qui s’y appliquent.'],
  },
  {
    titre: 'Nous joindre',
    paragraphes: [`${MARQUE.courriel}`],
  },
];
