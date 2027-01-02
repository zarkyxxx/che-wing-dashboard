# Tableau de bord Che-wing Industries

Tous les jeux du groupe sur une page : joueurs en direct, records, joueurs par jour, temps de jeu, retours, Robux, pub.
Site : https://zarkyxxx.github.io/che-wing-dashboard/

## Qui voit quoi
- **Sans le lien complet** : seulement ce qui est déjà public sur Roblox (joueurs en ligne, visites, pouces).
- **Avec le lien complet** (`…/#cle=…`) : tout, Robux compris. Les chiffres privés sont chiffrés dans ce dépôt ; la clé du lien n'y est jamais écrite.
  Celui qui a le lien complet voit tout : ne le poster nulle part. Une fois ouvert, l'appareil s'en souvient.

## D'où viennent les chiffres
- **En direct** : toutes les 10 secondes quand la page est regardée ; la courbe « Direct » montre les 3 dernières heures.
- **Historique** : le robot GitHub (onglet Actions, « Relevé ») passe toutes les 10 minutes environ, sans aucun PC allumé : « Relais » (`relance.yml`) le demande puis se reprogramme (délai réglé dans Settings > Environments > attente).
- **Chiffres privés** : lus chez Roblox avec une clé en **lecture seule**, rangée dans les secrets du dépôt sous le nom `ROBLOX_CLE`.
- **Creator Rewards qui arrivent** (02/01) : dans la banque, comptés dans le total. Mesure `PayoutRobuxV2`, absente de la liste officielle de Roblox mais lisible avec la même clé ; on ne garde que les jours « Projected » (pas encore confirmés). Une fois confirmés, au bout de 60 jours, ils passent dans « en attente ».
- « Robux » veut dire : gagnés par le groupe, part de Roblox enlevée. Les journées de Roblox vont de 1 h à 1 h du matin en France (2 h l'été), et une journée apparaît une fois finie.

## Poser ou changer la clé Roblox
1. Créer la clé (déjà réglée en lecture seule, il manque juste un nom) : https://create.roblox.com/dashboard/credentials?prefill=1&scope=universe.analytics%3A*%3Aread
2. La coller ici, sous le nom `ROBLOX_CLE` : https://github.com/zarkyxxx/che-wing-dashboard/settings/secrets/actions/new
3. Onglet Actions > Relevé > Run workflow, pour ne pas attendre.
Ne jamais mettre cette clé dans un fichier du dépôt.

## Bon à savoir
- **Jeu en préparation** (01/01) : `node outils/journal.mjs projet --fichier fiche.json`, détails dans `AGENTS.md`. Fiches chiffrées dans `projets.json`, branche `journal` ; affichage dans `bulle/projet.js`. Visible seulement avec le lien complet.
- **Nouveau jeu** : rien à faire, il apparaît dès qu'il est public dans le groupe. Sa couleur se choisit dans `commun/donnees.js` (`COULEURS`).
- **Changer le lien secret** : refaire une paire de clés avec `outils/coffre.mjs` (`nouvelle()`), remplacer `outils/cle_publique.json`, puis relancer le relevé.
- GitHub coupe un robot programmé si le dépôt ne bouge pas pendant 60 jours : il prévient par mail, et un bouton « Enable workflow » le relance.
- Une clé Roblox qui ne sert plus pendant 60 jours s'arrête toute seule ; ici elle sert tous les jours.
- Essai sur un PC : `node outils/serveur.mjs`, avec un dossier `donnees` à côté du dépôt.

| Dossier | Rôle |
|---|---|
| `bulle` | le site (design choisi le 30/12 ; les trois autres sont dans l’historique, étiquette `quatre-designs`) |
| `commun` | données, calculs, graphiques, explications, polices libres (licence OFL) |
| `outils` | le relevé et le coffre |
| branche `donnees` | les chiffres, réécrits à chaque passage |

## Avant de mettre en ligne un changement du site

`node outils/tampon.mjs` (31/12) : sans ça, les navigateurs peuvent garder l'ancien style jusqu'à 10 minutes. Pas utile pour une simple note du journal.
