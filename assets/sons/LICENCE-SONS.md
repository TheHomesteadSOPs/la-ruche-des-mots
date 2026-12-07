# Effets sonores : provenance et licence

Tous les fichiers `.mp3` de ce dossier ont été **créés par synthèse** avec le script
[`outils/sons/generer_sons.py`](../../outils/sons/generer_sons.py) (Python + NumPy, encodage MP3 avec FFmpeg).

- Aucun enregistrement, échantillon ou banque de sons d’un tiers n’a été utilisé.
- Les sons sont des œuvres originales du projet et suivent la même licence que l’app
  (« Tous droits réservés », voir [LICENSE](../../LICENSE)). Aucune attribution ni redevance n’est due.
- Pour les modifier, ajustez le script puis relancez : `python3 outils/sons/generer_sons.py`.

| Fichier | Utilisation |
| --- | --- |
| applaudissements.mp3 | Bonne réponse en concours |
| fanfare.mp3 | Trompettes : lancement d’une manche de tournoi, tournoi remporté |
| victoire.mp3 | Fanfare et applaudissements à l’annonce du gagnant |
| tambour.mp3 | Roulement de tambour pour le mot du championnat |
| bonne-reponse.mp3 | Bonne réponse en pratique |
| erreur.mp3 | Réponse ratée (son doux) |
| elimine.mp3 | Participant éliminé |
| etoile.mp3 | Étoiles gagnées |
| combo.mp3 | Série de bonnes réponses |
| niveau.mp3 | Nouveau rang |
| badge.mp3 | Nouveau badge |
| tic.mp3 | Dernières secondes de la minuterie |

FFmpeg n’est utilisé que comme outil d’encodage : il n’impose aucune licence sur les fichiers produits.
