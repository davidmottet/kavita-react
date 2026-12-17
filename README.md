# Kavita (coquille mobile)

Appli Expo (SDK 58, TypeScript) non officielle qui ouvre votre serveur [Kavita](https://www.kavitareader.com) dans une WebView plein écran, sur le modèle de [jellyfin-expo](https://github.com/jellyfin/jellyfin-expo).

## Développement

Prérequis : Node 22.13+, et Xcode 26.4+ ou Android Studio pour compiler en local. L'appli utilise un *development build*, pas Expo Go.

```bash
npm install
npm run ios        # ou : npm run android
npm start          # relancer Metro ensuite
npm run typecheck && npm run lint && npm test
```

Si `pod install` échoue avec « Unicode Normalization not appropriate », lancez d'abord `export LANG=en_US.UTF-8`.

## Builds EAS

Une seule fois (compte Expo requis) :

```bash
npx eas-cli@latest login
npx eas-cli@latest init
```

| Profil | Résultat |
| --- | --- |
| `development` | Client de développement, appareils enregistrés |
| `development-simulator` | Client de développement pour le simulateur iOS |
| `preview` | APK Android installable, build iOS ad hoc |
| `production` | AAB Play Store et build App Store, numéro de build incrémenté par EAS |

```bash
npx eas-cli@latest build --profile preview --platform all
```

Un build iOS sur appareil exige un compte Apple Developer payant. Avant le premier build, remplacez `com.kavitareact.app` dans `app.json` par un identifiant à vous : il devient définitif une fois publié.

## Fonctionnement

- **Adresse** (`src/lib/validateServer.ts`) : sans schéma, HTTPS puis HTTP. Le serveur est reconnu par le titre de sa page, puis par `/api/settings/oidc` (Kavita 0.8.8+) ou `/api/admin/exists`. Les sous-chemins (`https://hote/kavita/`) sont gérés.
- **Session** : conservée par la WebView (localStorage et cookies). L'appli ne stocke que l'adresse du serveur.
- **Navigation** (`src/lib/navigation.ts`) : les autres domaines s'ouvrent dans le navigateur, sauf pendant une connexion OIDC ou derrière un proxy d'authentification.
- **Écran allumé** : uniquement sur les routes des lecteurs (manga, livre, PDF).
- **Hors ligne** : écran d'erreur avec nouvel essai automatique au retour du réseau. Si une page est déjà affichée, elle reste visible.
- **Changer de serveur** : barre en bas de la page de connexion et de toute page qui n'est pas Kavita, ou bouton de l'écran d'erreur.

## Limites

- Pas de lecture hors ligne : Kavita n'a pas de service worker.
- Les téléchargements depuis l'interface ne fonctionnent pas : Kavita les produit en `blob:`, que la WebView ne sait pas enregistrer.
- L'authentification HTTP Basic devant Kavita n'est pas prise en charge.
- Les certificats auto-signés sont refusés. Utilisez un certificat reconnu, ou HTTP si l'appareil ne quitte pas votre réseau.
- En HTTP, rien ne prouve l'identité du serveur : sur un Wi-Fi inconnu, un tiers peut répondre à sa place et voler la session. Hors de chez vous, utilisez HTTPS.
- Certains fournisseurs OIDC, dont Google, refusent les WebViews.
- `NSAllowsArbitraryLoads` (HTTP vers n'importe quel hôte) devra être justifié auprès d'Apple pour une publication sur l'App Store.
