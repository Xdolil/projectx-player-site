# Site de ProjectX Player

Un site statique (HTML, CSS et JavaScript, sans outil de construction) pour présenter
ProjectX Player, créé par Dolil, et télécharger ses deux versions Windows. Même design
que l'app : couleurs, polices, mascotte, icônes Icons8, mode cinéma et 4 langues
(FR, EN, ES, AR).

## Le voir

- Double-clique sur `index.html` : le site marche directement dans le navigateur.
- Ou lance un petit serveur dans ce dossier : `python -m http.server 5180`, puis ouvre http://localhost:5180

## Le mettre en ligne (gratuit)

- **Netlify Drop** : glisse ce dossier entier sur https://app.netlify.com/drop
- **GitHub Pages** : mets ce dossier dans un dépôt, puis Settings → Pages → branche `main`.

## Les téléchargements

- `telechargement/ProjectX-Player-Setup.exe` : installateur, 7 Mo.
- `telechargement/ProjectX-Player-0.1.0-portable.zip` : version portable, 9,5 Mo.
- `telechargement/ProjectX-Player-0.1.0-portable.zip.sha256` : son empreinte SHA-256.

Les deux fichiers ont été analysés par ESET (mode strict, 0 menace). La page affiche
aussi l'empreinte SHA-256 de l'installateur dans le bloc « Fichier vérifié ».

## Les addons

La section « Les meilleurs addons Stremio » reprend le guide `Best Stremio Addons`.
Les adresses manifest et de configuration sont dans `ADDONS`, au début de
`js/langue.js` ; les descriptions sont dans les clés `addons.*` et `addon.*` des
quatre fichiers `js/textes-*.js`. Chaque adresse a un bouton « Copier » : la
copie passe par `navigator.clipboard`, avec un repli pour les anciens
navigateurs et les pages ouvertes en `file://`.

La section « IPTV gratuit » met en avant la playlist du projet IPTV Free
(`https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8`), avec le
même bouton de copie en un clic.

## Mettre à jour les téléchargements

1. Dans l'app : `npm run installateur` puis `npm run portable`.
2. Copie `src-tauri/target/release/bundle/nsis/ProjectX Player_x.y.z_x64-setup.exe`
   vers `telechargement/ProjectX-Player-Setup.exe`.
3. Copie `dist-portable/ProjectX-Player-x.y.z-portable.zip` et son `.sha256`
   dans `telechargement/`, puis mets à jour le lien du bouton portable dans `index.html`.
4. Relance l'analyse ESET, puis mets à jour l'empreinte dans `js/securite.js`
   (`SHA256`) ainsi que la date, le nombre d'éléments et les détections de l'analyse.
5. Change le numéro `?v=` des liens CSS/JS dans `index.html` (les visiteurs
   reçoivent alors les nouveaux fichiers au lieu de ceux en cache).

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | La page |
| `licence.txt` | Licence du logiciel (conservée pour la distribution) |
| `css/base.css` | Le thème cartoon (variables, boutons, barre du haut) |
| `css/hero.css` | L'accueil, la mascotte, les chiffres |
| `css/lecteur.css` | La copie du lecteur |
| `css/outils.css` | Fonctions, addons, calculateur, Garde-place, téléchargement, FAQ |
| `css/sombre.css` | Le mode cinéma et l'arabe (droite à gauche) |
| `js/film.js` | Le court-métrage dessiné sur un canvas + la mélodie (Web Audio) |
| `js/lecteur.js` | Le lecteur interactif |
| `js/outils.js` | Le calculateur de connexion et le Garde-place |
| `js/langue.js` + `js/textes-*.js` | Les 4 langues et les listes (fonctions, addons, FAQ) |
| `js/icones.js` + `js/icones-donnees.js` | Les icônes Icons8 (intégrées en base64) |
| `js/page.js` | Thème, mascotte, machine à écrire, animations, copie des liens |
| `js/securite.js` | Le bloc « Fichier vérifié » (ESET, SHA-256, VirusTotal) |
| `telechargement/` | L'installateur, le portable et son empreinte |

Icônes : [Icons8](https://icons8.com) (licence gratuite : le lien en bas du site est obligatoire).
