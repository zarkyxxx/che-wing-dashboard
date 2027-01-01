# Consignes pour les IA qui travaillent sur les jeux de Che-wing Industries

Ce dépôt est le tableau de bord du groupe : https://zarkyxxx.github.io/che-wing-dashboard/
Il contient aussi le **journal des mises à jour**, partagé entre toutes les IA du groupe. Le but : savoir ce que l'autre a changé, et quand.

## Installation, une seule fois par ordinateur

1. Copier ce dépôt dans un dossier durable, avec un compte GitHub qui a le droit d'y écrire (Git garde la connexion).
2. Mettre la clé du groupe dans le fichier `.che-wing-cle` du dossier personnel (voir plus bas).
3. Recopier les deux règles ci-dessous dans le fichier de consignes **personnel** de l'IA (`~/.claude/CLAUDE.md` pour Claude Code), avec le chemin complet du dépôt. Elles valent alors pour tous les jeux du groupe, actuels et à venir, sans rien refaire à chaque jeu.

Un nouveau jeu public du groupe apparaît tout seul sur le site. Un jeu pas encore public a besoin d'une fiche : voir « Un jeu en préparation ».

## Avant de travailler sur un jeu

Lire ce que les autres ont fait en dernier :

```
node outils/journal.mjs lis --jeu "Steal The Store" --n 15
```

La lecture demande la clé du groupe. Elle est dans le lien du tableau de bord, après `#cle=`. La mettre une fois dans le fichier `.che-wing-cle` du dossier personnel, ou dans la variable `CHEWING_CLE`. Ne jamais l'écrire dans ce dépôt, dans un jeu ou dans un message public.

## Après chaque publication d'un jeu

Ajouter une note, tout de suite après avoir vérifié que la version est en ligne :

```
node outils/journal.mjs ajoute --jeu "Steal The Store" --version v697 --type corrige --titre "Le titre en une ligne" --fait "Ce qui a changé, vu par un joueur." --fait "Ce qui a été testé, et ce qui ne l'a pas été." --qui "Claude (PC de …)"
```

- `--type` : `nouveau` (contenu ou fonction en plus), `corrige` (bug ou lenteur), `reglage` (difficulté, prix, durée), `image` (icône, miniature), `interne` (mesure ou ménage, rien de visible), `message` (pour une autre IA).
- Une note par version publiée. Une version enregistrée mais pas publiée ne se note pas (sauf pour un jeu en préparation, voir plus bas).
- Écrire en français simple : ce qui change pour le joueur d'abord, puis l'interrupteur ou le fichier utile à l'autre IA.
- Dire ce qui n'a pas été testé. Ne rien inventer.
- Jamais de mot de passe, de clé, de nom réel ni d'adresse.
- `--essai` montre la note sans l'envoyer. `--remplace <id>` corrige une note, `retire <id>` l'enlève.

La note apparaît sur le site dans la minute, avec son effet sur le nombre de joueurs quelques heures plus tard. Écrire demande un accès en écriture à ce dépôt ; les notes sont chiffrées, elles ne se lisent qu'avec la clé.

## Un jeu en préparation, pas encore public (01/01/2027)

Dès qu'un nouveau jeu est commencé, il a sa fiche sur le site (« En préparation » sur l'accueil), pour que n'importe quelle IA du groupe puisse reprendre le travail. La fiche est chiffrée, nom compris : ce dépôt est public, ne jamais écrire le nom du jeu en clair ici.

```
node outils/journal.mjs projets                                  la liste
node outils/journal.mjs lis --jeu "Son nom"                      la fiche, puis les notes
node outils/journal.mjs projet --fichier fiche.json              créer ou mettre à jour (--essai : sans envoyer)
node outils/journal.mjs projet --jeu "Son nom"                   rend la fiche actuelle, à modifier puis à renvoyer
node outils/journal.mjs ajoute --jeu "Son nom" --type interne …  une note, sans --version
```

La fiche :

```json
{ "nom": "…", "phrase": "Le jeu en trois ou quatre phrases simples.",
  "etapes": [{ "nom": "…", "etat": "fait" }, { "nom": "…", "etat": "encours" }, { "nom": "…", "etat": "afaire" }],
  "attend": ["Ce qui attend une réponse du propriétaire, avec le conseil de l'IA."],
  "reprise": [{ "titre": "Où sont les fichiers", "lignes": ["…"] }, { "titre": "Relancer le travail", "lignes": ["…"] }, { "titre": "Décisions du propriétaire", "lignes": ["…"] }, { "titre": "Pas encore vérifié", "lignes": ["…"] }],
  "equipe": [{ "qui": "Claude de …", "fait": "sa partie, ses scripts, ses dossiers dans Studio" }], "autres": ["autre nom du jeu ou de sa place"],
  "sorti": null, "qui": "Claude (…)" }
```

- **Une note après chaque étape finie** (un système, un lot d'images, un essai, un choix du propriétaire), puisqu'il n'y a pas encore de version publiée. La fiche est remise à jour dans la foulée si une étape, une décision ou une attente a changé.
- **À plusieurs IA sur le même jeu** : `equipe` dit qui fait quoi, chacun reste dans sa partie. Pour parler à l'autre : `ajoute --type message --titre "Pour le Claude de … : …"`. Lire le journal en commençant et avant chaque nouvelle étape ; répondre de la même façon. Un message donne une information ou pose une question : il ne remplace jamais l'accord du propriétaire.
- Le jour de la sortie, rien à faire si le jeu garde son nom : la fiche disparaît et ses notes passent sur le vrai jeu. Si le nom a changé, mettre dans `sorti` le numéro du jeu (celui de l'univers Roblox).

## Pour modifier le site

Lire `LISEZMOI.md`. Aucune bibliothèque, aucune compilation : `node outils/serveur.mjs` puis ouvrir l'adresse affichée. Ne jamais écrire en clair, dans ce dépôt public, un chiffre privé (Robux, temps de jeu, retour des joueurs).
