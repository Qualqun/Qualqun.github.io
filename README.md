# Portfolio de Hedi Ben Hafsa

Site statique bilingue hébergé sur GitHub Pages. Ouvrir `index.html` ou `FR/home.html` dans le navigateur pour travailler en local. Aucune compilation nécessaire.

## Où modifier le site ?

| Contenu | Emplacement |
| --- | --- |
| Accueils anglais et français | `index.html` et `FR/home.html` |
| Fiches de projets | `ENG/` et `FR/`, avec le même nom de fichier dans les deux langues |
| Cartes, compétences et carrousel | `scripts/home/home.js` |
| Affiches et vidéos des cartes | `scripts/home/project-media.js` |
| Icônes et lecture vidéo des fiches | `scripts/shared/` |
| Chapitres, code C# et interactions d’ExtractionZ | `scripts/extraction-z/` |
| Styles communs et fiches | `styles/site.css` et `styles/projects.css` |
| Portrait, favicônes et logos | `Asset/site/` et `Asset/icons/` |
| Médias des jeux | `Asset/projects/<nom-du-jeu>/` |
| CV | `Asset/cv/` |

## Remplacer un média

Utiliser des noms en minuscules avec des tirets. Chaque jeu possède une affiche `poster` et un clip MP4 nommé `gameplay`, `trailer` ou `demo`. Par exemple, remplacer `Asset/projects/sunbreeze/gameplay.mp4` par un MP4 H.264 de même nom met à jour la carte et les deux fiches.

Si le chemin change, modifier les deux fiches et `scripts/home/project-media.js`. Les indices des médias correspondent aux identifiants dans `home.js`. Pour les médias des chapitres d’ExtractionZ, modifier aussi `scripts/extraction-z/chapters.js`.

## Liens publics

Conserver les noms des pages HTML, la casse des dossiers et `CNAME`. Lors d’une mise à jour des CV, remplacer également les copies sous `Asset/external/` pour les anciens liens directs. L’image de partage reste à l’adresse `Asset/portfolio-social.png`.

Les dossiers locaux `concept/` et `_archive/` sont exclus de Git et du déploiement.
