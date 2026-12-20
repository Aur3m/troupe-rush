# Bêta Android : guide pas à pas

Ce guide va de la création de ta clé jusqu'au lancement du test fermé. Les règles Google Play qui s'appliquent à ton compte :

- compte personnel récent : avant la production, il faut un **test fermé avec au moins 12 testeurs inscrits sans interruption pendant 14 jours** ;
- une nouvelle app doit cibler **Android 16 (API 36) ou plus** : le projet cible l'API 37, c'est bon.

## 0. Ce qui est déjà prêt dans le dépôt

- `android/` : l'application (Capacitor), identifiant `io.github.aur3m.gamefromads`. **Il ne pourra plus changer après la première mise en ligne.**
- `.github/workflows/android.yml` : à chaque push sur `main`, GitHub compile un **APK de test**. Dès que ta clé est dans les secrets, il produit aussi l'**AAB signé** pour Google Play.
- `store/` : textes de la fiche (FR et EN), icône 512 × 512, image de présentation 1024 × 500, captures 1080 × 1920.
- `privacy.html` : la politique de confidentialité, en ligne sur https://aur3m.github.io/troupe-rush/privacy.html

## 0 bis. Le compte Play Console (si tu ne l'as pas encore)

- Inscription sur https://play.google.com/console avec ton compte Google : il faut avoir 18 ans, payer **25 $ US une seule fois** et choisir un compte **personnel**.
- Google vérifie ton identité (pièce d'identité au nom du profil de paiement), ton e-mail et ton téléphone.
- Il demande aussi de prouver que tu as un **vrai téléphone Android** (Android 10 ou plus, non rooté) : sur la page d'accueil de Play Console, tâche « Vérifier que vous avez accès à un appareil mobile Android », puis l'appli Play Console sur le téléphone.
- Ces vérifications peuvent prendre quelques jours : fais-les en premier.

## 1. Une ligne à remplir : l'adresse qui reçoit les avis

Dans `src/16_app.js`, remplace `const CONTACT_EMAIL = '';` par ton adresse, puis reconstruis `index.html`. Tant que c'est vide, le bouton « Donner mon avis » n'apparaît pas. Les testeurs peuvent quand même t'écrire depuis la page du jeu sur le Play Store (avis privés réservés aux testeurs). Une adresse dédiée au jeu évite d'exposer ton adresse personnelle : elle apparaîtra aussi sur la fiche.

## 2. Créer ta clé d'envoi (une seule fois)

Il te faut Java : il est installé avec Android Studio, sinon installe « Temurin JDK 21 ». Dans un terminal :

```
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Garde `upload.jks` et ses mots de passe en lieu sûr, hors du dépôt. Si tu la perds, Google peut la réinitialiser, mais c'est une démarche.

Convertis-la en texte pour GitHub :

- Linux : `base64 -w0 upload.jks > upload.b64`
- Mac : `base64 -i upload.jks -o upload.b64`
- Windows (PowerShell) : `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks")) | Out-File upload.b64`

## 3. Mettre la clé dans les secrets GitHub

Sur GitHub, va dans le dépôt, puis Settings → Secrets and variables → Actions → New repository secret. Crée ces quatre secrets :

| Nom | Valeur |
|---|---|
| `KEYSTORE_B64` | le contenu de `upload.b64` |
| `KEYSTORE_PASSWORD` | le mot de passe du keystore |
| `KEY_ALIAS` | `upload` |
| `KEY_PASSWORD` | le mot de passe de la clé (souvent le même) |

## 4. Récupérer l'APK et l'AAB

Va dans Actions → Android → Run workflow. À la fin, deux fichiers sont dans « Artifacts » :

- `apk-debug` : à installer directement sur ton téléphone pour tester (autorise l'installation depuis ta source) ;
- `aab-release` : le fichier à envoyer sur Google Play.

## 5. Créer l'app dans Play Console

Créer une application : nom « The game from the Ads », langue par défaut français, type Jeu, gratuit.

Contenu de l'application, réponses prêtes :

- Politique de confidentialité : `https://aur3m.github.io/troupe-rush/privacy.html`
- Publicités : **non** (aucune pub pendant la bêta)
- Accès à l'application : tout est accessible sans restriction
- Classification du contenu : jeu, violence cartoon légère (combats de petits personnages, pas de sang)
- Public cible : **13 ans et plus** (évite le programme Familles, plus exigeant)
- Sécurité des données : **aucune donnée collectée, aucune donnée partagée**
- Applications gouvernementales, fonctions financières, santé, actualités : non

## 6. Fiche Play Store

- Copie les textes de `store/listing-fr.md`, puis ajoute la traduction anglaise avec `store/listing-en.md`.
- Icône : `store/icon-512.png`
- Image de présentation : `store/feature-graphic.png`
- Captures téléphone : `store/screenshots/fr_*.png` pour la fiche française, `en_*.png` pour l'anglaise.
- Catégorie : Jeux → Arcade. Adresse e-mail de contact : obligatoire.

## 6 bis. Enregistrement de l'application

Depuis 2026, Google demande que chaque application soit enregistrée au nom d'un développeur vérifié. Les apps créées dans Play Console le sont en général automatiquement. Regarde quand même la page d'accueil de Play Console : s'il y a une tâche d'enregistrement ou de vérification, fais-la.

## 7. Test interne d'abord (sans attente)

Tests → Test interne → Créer une version, envoie `app-release.aab`, ajoute ton adresse comme testeur, installe via le lien. Vérifie :

- l'installation ;
- le jeu hors ligne ;
- le bouton retour ;
- la mise en arrière-plan (en duel et battle royale, la partie se met en pause si tu quittes l'appli ; le bouton retour demande deux appuis pour abandonner) ;
- le didacticiel : sur un téléphone neuf, le niveau 1 doit afficher la carte « Choisis ta porte » ;
- la fluidité avec une grosse armée.

## 8. Test fermé (le chronomètre de 14 jours)

- Tests → Test fermé → crée une liste avec **15 à 20 adresses Gmail**. C'est plus que 12, pour absorber ceux qui abandonnent.
- Envoie la même version que le test interne, choisis les pays, envoie en examen.
- Une fois validé, partage le lien d'inscription. Dis clairement aux testeurs :
  - de rester inscrits 14 jours ;
  - d'ouvrir le jeu de temps en temps.
- Si un testeur se désinscrit, le décompte repart.
- Envoie ta meilleure version dès le premier jour. Évite les petites mises à jour pendant le test. Écris des notes de version utiles.

## 9. Demande d'accès à la production

Après 14 jours, Play Console pose quelques questions. Prépare des réponses concrètes :

- comment tu as recruté les testeurs ;
- ce qu'ils ont testé (campagne, duel, battle royale, réglages) ;
- ce que tu as corrigé grâce à leurs retours ;
- pourquoi l'app est prête.

## 10. Plus tard : les publicités

L'intégration publicitaire n'est pas active dans l'application (`ADS_ON` dans `src/16_app.js`). Avant d'activer des pubs :

1. ajouter AdMob et le consentement RGPD ;
2. mettre à jour `privacy.html` ;
3. répondre « oui » à la question Publicités ;
4. mettre à jour la section Sécurité des données.
