# The game from the Ads

Runner de foule médiéval-fantastique, jouable sur téléphone et ordinateur.
Facile à prendre en main : glisser pour choisir ses portes. Difficile à maîtriser : chaque partie est comparée au meilleur résultat possible.

Jouer : https://aur3m.github.io/troupe-rush/
Ancienne version (avant la refonte) : https://aur3m.github.io/troupe-rush/v1/ et branche `v1-ancien-design`.

## Ce qu'il y a dans le jeu

- **Campagne** : niveaux générés, notés en étoiles (finir, 75 % de choix parfaits, sans faute). Elle présente tout le jeu :
  - niveau 4 : première grille (une voie de décalage par rangée) ;
  - niveau 6 : bataille contre une armée ;
  - niveau 8 : premier duel ;
  - niveau 12 : premier battle royale ;
  - niveau 15 : brouillard ;
  - ensuite, un niveau spécial tous les 5 niveaux.
- **Armées** : épées, archers et boucliers. Les épées battent les archers, les boucliers battent les épées, les archers battent les boucliers. Les + recrutent des épées, les × multiplient chaque classe, des portes ajoutent ou convertissent une classe. Super-troupes à 1000 d'une même classe.
- **Combat final** (Duel, Battle royale, Bataille) : simulé pas à pas avec les contres, joué en 6 à 7 secondes ; en cas de défaite, le jeu dit ce qui a manqué.
- **Combo** : chaque choix parfait fait monter le combo (bonus de troupes à 3, 5, 10) ; « Sans faute » si tous les choix du niveau sont parfaits.
- **Modes** : Infini, Duel, Battle royale (2 éliminations, finale en combat), Culture générale (questions et mixte), Quotidien (puzzle et défi du jour). Tout est accessible dès le début.

## Fichiers

- `index.html` : le jeu complet (un seul fichier, Three.js r128 depuis cdnjs).
- `src/` : les sources, concaténées dans cet ordre : `0_head.html 1_core 2b_art 2_render 3_level 4_world 4b_crowd 13_army 5a_combat 5b_play 6_meta 7_ui 9_mp 10_quiz 11_master 12_duel 14_camp 15_ui2 16_app 17_i18n 18_world 19_troops 20_battle 21_items 22_boss 23_tuto 24_army 25_final 26_models 8_sim`.
- `v1/` : l'ancienne version.
- `android/`, `capacitor.config.json`, `package.json`, `scripts/build-www.js` : l'application Android (Capacitor 9, cible API 37, hors ligne).
- `.github/workflows/android.yml` : compile l'APK de test à chaque push, et l'AAB signé si la clé est dans les secrets.
- `docs/BETA.md` : le guide pas à pas jusqu'au test fermé sur Google Play.
- `store/` : fiche Play Store (FR, EN), icône, image de présentation, captures.
- `privacy.html` : politique de confidentialité (FR, EN).

## Limites connues

- Duel et Battle royale se jouent contre des bots.
- Les niveaux sont générés ; seuls le niveau 1 et les niveaux spéciaux suivent un calendrier fixé à la main.
