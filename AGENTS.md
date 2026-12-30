# Consignes pour les IA qui travaillent sur les jeux de Che-wing Industries

Ce dépôt est le tableau de bord du groupe : https://zarkyxxx.github.io/che-wing-dashboard/
Il contient aussi le **journal des mises à jour**, partagé entre toutes les IA du groupe. Le but : savoir ce que l'autre a changé, et quand.

## Installation, une seule fois par ordinateur

1. Copier ce dépôt dans un dossier durable, avec un compte GitHub qui a le droit d'y écrire (Git garde la connexion).
2. Mettre la clé du groupe dans le fichier `.che-wing-cle` du dossier personnel (voir plus bas).
3. Recopier les deux règles ci-dessous dans le fichier de consignes **personnel** de l'IA (`~/.claude/CLAUDE.md` pour Claude Code), avec le chemin complet du dépôt. Elles valent alors pour tous les jeux du groupe, actuels et à venir, sans rien refaire à chaque jeu.

Un nouveau jeu public du groupe apparaît tout seul sur le site.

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

- `--type` : `nouveau` (contenu ou fonction en plus), `corrige` (bug ou lenteur), `reglage` (difficulté, prix, durée), `image` (icône, miniature), `interne` (mesure ou ménage, rien de visible).
- Une note par version publiée. Une version enregistrée mais pas publiée ne se note pas.
- Écrire en français simple : ce qui change pour le joueur d'abord, puis l'interrupteur ou le fichier utile à l'autre IA.
- Dire ce qui n'a pas été testé. Ne rien inventer.
- Jamais de mot de passe, de clé, de nom réel ni d'adresse.
- `--essai` montre la note sans l'envoyer. `--remplace <id>` corrige une note, `retire <id>` l'enlève.

La note apparaît sur le site dans la minute, avec son effet sur le nombre de joueurs quelques heures plus tard. Écrire demande un accès en écriture à ce dépôt ; les notes sont chiffrées, elles ne se lisent qu'avec la clé.

## Pour modifier le site

Lire `LISEZMOI.md`. Aucune bibliothèque, aucune compilation : `node outils/serveur.mjs` puis ouvrir l'adresse affichée. Ne jamais écrire en clair, dans ce dépôt public, un chiffre privé (Robux, temps de jeu, retour des joueurs).
