# Dossier App Store de Folikko

Tout ce qu'il faut pour publier « Folikko: A Kavita Client » sur l'App Store. Les règles citées ont été relues sur les pages d'Apple et d'Expo le 18 décembre 2026.

## 1. Ce qui reste à faire de votre côté

| # | À faire | Pourquoi |
| --- | --- | --- |
| 1 | S'inscrire à l'Apple Developer Program (99 USD par an, facturés en euros) | Obligatoire pour publier. En inscription individuelle, votre nom légal s'affiche comme vendeur sur la fiche. |
| 2 | Garder une trace écrite de l'accord du mainteneur de Kavita (e-mail ou capture du message) | La règle 4.1(c) interdit le nom d'un autre produit dans le nom d'une appli « sans l'accord du développeur ». Apple accepte un e-mail ou une capture d'écran, à joindre à la soumission. |
| 3 | Mettre en ligne un serveur Kavita pour le testeur d'Apple | Règle 2.1 : sans serveur ni compte de test, l'appli est refusée. Détails au point 6. |
| 4 | Confirmer l'identifiant `com.folikko.app` | Il devient définitif au premier envoi d'un build. |
| 5 | Faire les captures d'écran | Détails au point 5. |
| 6 | Publier `PRIVACY.md` et `SUPPORT.md` sur la branche `main` du dépôt GitHub, puis ouvrir les deux URL du point 3 dans une fenêtre de navigation privée | Ces pages servent d'URL de confidentialité et d'assistance, et l'appli ouvre la première. Tant qu'elles ne sont pas poussées, les liens renvoient une erreur 404. Ne renommez ensuite ni le dépôt ni la branche sans mettre à jour `src/links.ts`. |
| 7 | Vérifier que la marque « Folikko » est libre | Aucune appli, aucun dépôt GitHub et aucun domaine de ce nom n'a été trouvé, mais les registres de marques (INPI, EUIPO) n'ont pas pu être interrogés. Recherche gratuite sur <https://www.tmdn.org/tmview/>. |

## 2. Risques de refus à connaître

- **Règle 4.2 (« site web reconditionné »)** : c'est le risque principal pour une appli fondée sur une WebView. Des applis du même type sont publiées (Jellyfin Mobile, des clients Kavita et Audiobookshelf), mais un premier refus reste possible. La note au testeur du point 6 y répond d'avance.
- **Règle 4.1(c) et 5.2.1 (nom « Kavita »)** : couvert par l'accord écrit du mainteneur.
- **Règle 2.1 (appli impossible à tester)** : couvert par le serveur de test.
- **HTTP autorisé (`NSAllowsArbitraryLoads`)** : Apple exige une justification. Elle figure dans la note au testeur.

## 3. Fiche de l'appli

Langue principale : anglais (États-Unis). Ajoutez le français comme seconde langue.

| Champ | Limite | Anglais | Français |
| --- | --- | --- | --- |
| Nom | 30 | `Folikko: A Kavita Client` | `Folikko: A Kavita Client` |
| Sous-titre | 30 | `Manga, comics & books reader` | `Lecteur de mangas, BD, livres` |
| Texte promotionnel | 170 | `Read the manga, comics and books on your own Kavita server, full screen, with your reading progress kept in sync.` | `Lisez les mangas, BD et livres de votre propre serveur Kavita, en plein écran, sans perdre votre progression.` |
| Mots-clés | 100 octets | `manga,comics,ebook,epub,pdf,cbz,cbr,reader,self-hosted,library,manhua,books,server,manhwa` | `manga,bédé,comics,ebook,epub,pdf,cbz,lecteur,auto-hébergé,bibliothèque,manhua,livres,serveur` |

Apple interdit le nom d'autres applis ou sociétés dans les mots-clés : n'y mettez ni « Kavita », ni « Komga », ni « Plex ». Répéter « Folikko » y est inutile. Chaque mot-clé doit compter plus de deux caractères.

| Champ | Valeur |
| --- | --- |
| Catégorie principale | Livres |
| Catégorie secondaire | Utilitaires |
| Prix | Gratuit |
| Copyright | `2026 Prénom Nom` (votre nom légal) |
| URL de la politique de confidentialité | `https://github.com/davidmottet/kavita-react/blob/main/PRIVACY.md` |
| URL d'assistance | `https://github.com/davidmottet/kavita-react/blob/main/SUPPORT.md` |
| URL marketing (facultative) | `https://github.com/davidmottet/kavita-react` |
| Identifiant de lot | `com.folikko.app` |
| SKU | `folikko-ios` |

Apple demande que l'URL d'assistance mène à un vrai moyen de contact. La page renvoie aux tickets GitHub. Si Apple réclame une adresse e-mail, ajoutez-en une dans `SUPPORT.md`.

### Description (anglais)

```text
Folikko is a client for Kavita, the free and open-source reading server for manga, comics and ebooks. Connect to the Kavita server you host yourself and read your library on your iPhone or iPad.

YOU NEED A KAVITA SERVER
Folikko does not include any books and does not provide a server. You need access to a Kavita server, yours or one a friend shares with you. Learn more at kavitareader.com.

WHAT FOLIKKO DOES
• Finds your server: type its address, Folikko checks that it is a Kavita server and tells you what is wrong if it is not.
• Full-screen reading for manga, comics, webtoons, EPUB and PDF.
• Stays signed in: open the app and pick up where you left off.
• Keeps the screen on while you read.
• Works at home and away: local network, HTTPS, reverse proxies and single sign-on (OIDC) with providers that accept in-app sign-in.
• Tells you clearly when you are offline or when the server is down, and reconnects on its own.
• Opens outside links in your browser, so your library stays where you left it.

PRIVATE BY DESIGN
No account with us, no ads, no analytics, no tracking. Folikko connects only to the server you choose.

Folikko is open source. It is an unofficial client, not affiliated with or endorsed by the Kavita project. The Kavita name is used with the permission of its maintainer.
```

### Description (français)

```text
Folikko est un client pour Kavita, le serveur de lecture libre et gratuit pour mangas, BD et livres numériques. Connectez-vous au serveur Kavita que vous hébergez et lisez votre bibliothèque sur iPhone ou iPad.

IL VOUS FAUT UN SERVEUR KAVITA
Folikko ne contient aucun livre et ne fournit pas de serveur. Vous devez avoir accès à un serveur Kavita, le vôtre ou celui qu'un proche partage avec vous. Plus d'informations sur kavitareader.com.

CE QUE FAIT FOLIKKO
• Trouve votre serveur : saisissez son adresse, Folikko vérifie qu'il s'agit bien de Kavita et vous explique ce qui ne va pas dans le cas contraire.
• Lecture en plein écran des mangas, BD, webtoons, EPUB et PDF.
• Reste connecté : ouvrez l'appli et reprenez là où vous en étiez.
• Garde l'écran allumé pendant la lecture.
• Fonctionne chez vous et ailleurs : réseau local, HTTPS, proxy inverse et authentification unique (OIDC) avec les fournisseurs qui acceptent la connexion dans une appli.
• Vous prévient clairement quand vous êtes hors ligne ou que le serveur est arrêté, et se reconnecte tout seul.
• Ouvre les liens extérieurs dans votre navigateur : votre bibliothèque reste où vous l'avez laissée.

VIE PRIVÉE
Pas de compte chez nous, pas de publicité, pas de statistiques, pas de pistage. Folikko ne se connecte qu'au serveur que vous choisissez.

Folikko est open source. C'est un client non officiel, sans lien avec le projet Kavita et non approuvé par lui. Le nom Kavita est utilisé avec l'accord de son mainteneur.
```

### Nouveautés de la version (1.0.0)

```text
First release.
```

## 4. Questionnaires d'App Store Connect

**Confidentialité de l'app** : répondez « Non, nous ne collectons pas de données à partir de cette app », puis enregistrez. Apple entend par « collecter » les données auxquelles le développeur ou ses partenaires ont accès : ce n'est pas le cas ici.

**Classification par âge** (nouveau questionnaire, niveaux 4+, 9+, 13+, 16+, 18+) : répondez « Non » partout.
- *Accès web non restreint* : non. L'appli refuse une adresse qui n'est pas un serveur Kavita, n'affiche que ce serveur (et sa page d'authentification unique pendant la connexion) et renvoie les autres liens vers Safari. Si Apple n'est pas d'accord, la réponse « Oui » classe l'appli en 16+ : acceptez-le plutôt que de contester.
- *Contenu généré par les utilisateurs* : non. L'appli n'a ni forum ni partage public.

**Droits sur le contenu** : l'appli ne contient aucun contenu tiers. Elle affiche la bibliothèque personnelle de l'utilisateur.

**Chiffrement** : rien à déclarer. `ITSAppUsesNonExemptEncryption` vaut déjà `false` dans `app.json`, car l'appli n'utilise que le HTTPS du système.

**Statut de commerçant (règlement européen DSA)** : déclaration obligatoire avant la première soumission. Pour un particulier qui publie une appli gratuite sans but commercial, Apple indique que le statut « non-commerçant » est en général le bon. Un commerçant voit son adresse, son téléphone et son e-mail publiés sur la fiche. Ce choix vous engage juridiquement : il vous revient.

**Suppression de compte (5.1.1(v))** : l'appli n'a pas de système de compte propre. Les comptes appartiennent au serveur Kavita de l'utilisateur. La note au testeur le précise.

## 5. Captures d'écran

| Appareil | Taille en pixels (portrait) | Obligatoire | Simulateur à utiliser |
| --- | --- | --- | --- |
| iPhone 6,9 pouces | 1320 × 2868 | Oui | iPhone 16 Pro Max |
| iPad 13 pouces | 2064 × 2752 | Oui, car l'appli tourne sur iPad | iPad Pro 13 pouces (M4) |

De 1 à 10 images par taille, en PNG ou JPEG sans transparence. Apple réduit ces images pour les écrans plus petits.

Suggestion de cinq captures : écran de saisie du serveur, accueil de la bibliothèque, page d'une série, lecteur manga, lecteur de livre.

N'affichez aucune couverture ni page d'œuvre protégée (mangas et BD du commerce) : c'est un motif de refus. Remplissez le serveur de test avec des œuvres du domaine public et faites les captures dessus.

Si App Store Connect réclame aussi un jeu pour écran moyen, faites-le en 1206 × 2622 sur le simulateur d'un iPhone 16 Pro ou 17 Pro.

À partir d'avril 2027, des captures iPhone Duo (1398 × 2034 et 2007 × 2853) seront exigées pour toute appli compilée avec le SDK iOS 27.1 ou plus récent, première version comprise.

## 6. Informations pour le testeur d'Apple

### Serveur de test

Le serveur de démonstration public de Kavita (`demo.kavitareader.com`) ne convient pas : le 18 décembre 2026, il répondait par un contrôle anti-robot Cloudflare que l'écran de saisie de Folikko refuse.

Il faut donc un serveur à vous, qui reste en ligne pendant tout l'examen et lors de chaque mise à jour :
- une adresse publique en HTTPS avec un certificat reconnu, sans proxy d'authentification ni protection anti-robot devant ;
- un compte non administrateur réservé au testeur ;
- quelques œuvres du domaine public seulement (Project Gutenberg, Standard Ebooks, Digital Comic Museum).

Ne donnez pas accès à votre bibliothèque personnelle. Une seconde instance Kavita dédiée est la solution la plus sûre.

### Champs « Informations de connexion »

- Nom d'utilisateur : celui du compte de test
- Mot de passe : celui du compte de test

### Pièce jointe

L'e-mail ou la capture du message où le mainteneur de Kavita autorise le nom.

### Notes (à coller en anglais, après avoir rempli les trois champs entre crochets)

```text
Folikko is a client for Kavita (kavitareader.com), an open-source, self-hosted reading server for manga, comics and ebooks. Like Jellyfin Mobile, Home Assistant or Nextcloud, it connects to a server that each user hosts. It is not a wrapper around a public website: there is no single site behind it, and the app is useless without the user's own server.

HOW TO TEST
1. Launch the app. On the first screen, enter this server address: [https://ADDRESS-OF-TEST-SERVER]
2. Tap Connect. The app checks natively that the address is a Kavita server.
3. Sign in with the demo account given in the Sign-In Information section.
4. Open a series and a chapter to try the reader.
The test server contains public-domain works only.

NATIVE FEATURES
- Server setup screen with native validation of the address (HTTPS then HTTP, sub-paths, clear error messages). An address that is not a Kavita server is refused.
- Native offline banner, error screens with automatic retry when the network returns, and recovery when the web content process crashes.
- The screen stays awake only while a book is open in the reader.
- Links to other sites open in Safari. The web view shows the user's own server. The only exception is that server's single sign-on or authentication proxy page during login.
- Session kept between launches, safe-area and keyboard handling, zoom handling in the readers.
- Interface available in the 42 languages Kavita offers.

THIRD-PARTY NAME (4.1, 5.2.1)
"Kavita" appears in the app name with the permission of Kavita's maintainer. The written permission is attached. The icon is original artwork and does not use the Kavita logo. The app is described everywhere as an unofficial client.

APP TRANSPORT SECURITY (NSAllowsArbitraryLoads)
The server address is typed by the user and cannot be known in advance. Self-hosted servers on a home network are very often reached over plain HTTP by IP address or by a private host name, so no fixed exception domain is possible. NSAllowsLocalNetworking covers IP addresses, .local and unqualified names, but not the fully qualified names many self-hosters use over plain HTTP (dynamic-DNS domains, router names such as kavita.lan or home.arpa). NSAllowsArbitraryLoadsInWebContent covers the web view but not the native validation request. When no scheme is typed, HTTPS is tried first. Before using HTTP with a public address, the app always asks the user to confirm.

PERMISSIONS
- Local network: to reach a server on the user's home network.
- Camera and microphone: only when the user picks "Take Photo or Video" in one of the server's upload forms, for example for a cover image.
- Add to photos: only when the user presses and holds an image and chooses to save it.

ACCOUNTS AND PRIVACY
Folikko has no account system of its own and the developer runs no service. Any account belongs to the user's own Kavita server, whose administrator creates and deletes it, so there is no account deletion inside the app. The developer collects no data. There are no analytics, ads or tracking. The privacy policy is linked on the server setup screen.

Tested on [DEVICE AND iOS VERSION]. Contact: [YOUR EMAIL OR PHONE].
```

### Si Apple refuse au titre de la règle 4.2

Répondez dans le Centre de résolution, sans soumettre de nouveau build. Reprenez la section « NATIVE FEATURES », citez Jellyfin Mobile comme appli publiée du même type, et rappelez qu'il n'existe aucun site public derrière l'appli. Apple ne valide jamais une appli à l'avance : un rendez-vous avec l'équipe d'examen reste purement informatif.

## 7. Compiler et envoyer

À faire une fois l'inscription Apple validée et les contrats acceptés dans App Store Connect.

1. Enregistrez l'identifiant `com.folikko.app` sur <https://developer.apple.com/account/resources/identifiers> (type « App IDs », puis « App »). App Store Connect ne propose que les identifiants déjà enregistrés.
2. Créez la fiche à la main dans App Store Connect (Apps, puis « + ») : nom `Folikko: A Kavita Client`, langue principale anglais, identifiant `com.folikko.app`, SKU `folikko-ios`. Si vous laissez EAS la créer et que le nom est déjà pris, il la crée sous un nom modifié sans vous le demander.
3. Notez l'identifiant Apple de l'appli (un nombre, dans « Informations sur l'app ») et ajoutez-le dans `eas.json` :

   ```json
   "submit": { "production": { "ios": { "ascAppId": "1234567890" } } }
   ```

4. Lancez les commandes suivantes. EAS vous demande votre identifiant Apple et crée lui-même le certificat de distribution et le profil.

```bash
npx eas-cli@latest login
```

```bash
npx eas-cli@latest init
```

```bash
npx eas-cli@latest build --platform ios --profile production
```

```bash
npx eas-cli@latest submit --platform ios --profile production
```

5. Le build apparaît dans TestFlight après dix à quinze minutes de traitement. Installez-le sur votre iPhone par TestFlight et refaites un tour complet : connexion, lecture, lien externe, mode avion.
6. Dans App Store Connect, remplissez la fiche (points 3 à 6), choisissez le build, puis « Soumettre pour vérification ». Apple traite 90 % des soumissions en moins de 48 heures.

L'offre gratuite d'EAS comprend 15 builds iOS par mois.

## 8. Déjà prêt dans le projet

- Nom affiché sous l'icône : « Folikko ». Identifiant iOS et Android : `com.folikko.app`.
- Interface et messages d'autorisation dans les 42 langues que propose Kavita, selon la langue de l'appareil.
- Manifeste de confidentialité déclaré dans `app.json` (aucune donnée collectée, aucun pistage, quatre API à motif obligatoire).
- Lien vers la politique de confidentialité et mention « client non officiel » sur l'écran de saisie du serveur.
- `PRIVACY.md` et `SUPPORT.md` rédigés à la racine du projet, à publier sur GitHub (point 1, ligne 6).
- Icône originale de 1024 pixels, sans transparence et sans logo Kavita.
- Numéro de build incrémenté automatiquement par EAS.
