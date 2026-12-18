# Troupe Rush

Runner de foule jouable dans le navigateur, sur téléphone (glisser le doigt) comme sur PC (souris, flèches ou A/D, Espace pour la compétence du héros, Échap pour la pause).

## Contenu
- Portes d'effectif, de statistiques, cycliques, cadenas, à charger au tir, mystère, chaînes avec combo.
- Une arme choisie avant la partie (armurerie), améliorée pendant la partie par les caisses et les portes, et qui évolue avec la bonne carte bonus.
- Héros avec compétence active, Vétérans et Colosses, otages, barils, bonus temporaires, pièces au sol.
- 9 types d'ennemis, foule rivale, 9 obstacles, 5 boss avec point faible et phase 2, 3 fins de niveau (escalier, château, tour).
- Progression : boutique, héros, coffres, récompense et missions du jour, défi du jour, mode infini, route des récompenses, album de skins, caserne.

## Fichiers
- `index.html` : le jeu complet, autonome (Three.js r128 chargé depuis cdnjs).
- `src/` : les mêmes sources découpées par thème. `index.html` est leur concaténation (ordre : 0_head, 1 à 7, 9, 10, 11, 12, puis 8_sim).



## Réglages
- Équilibrage : objet `CONFIG` dans `src/1_core.js`.
- Plateforme : constantes `PLATFORM` (`web`, `crazygames`, `android`) et `TEST_ADS` en tête de `src/1_core.js`. Tant que `TEST_ADS` vaut `true`, les vidéos et achats sont simulés.
- Panneau de debug : Maj+D, F9, ou 5 taps sur le titre. Il affiche les statistiques locales et lance le simulateur (3 profils de joueur sur 30 niveaux).
