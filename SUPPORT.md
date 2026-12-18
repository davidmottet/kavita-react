# Folikko support

*[Version française plus bas](#aide-folikko).*

Folikko is an unofficial client for [Kavita](https://www.kavitareader.com). It is not made or endorsed by the Kavita project.

## Get help

- **A problem with the app** (connection screen, display, crash): open an issue at <https://github.com/davidmottet/kavita-react/issues>. Say which iPhone or iPad and iOS version you use, and your Kavita version.
- **A problem with your server or your library** (missing books, scans, accounts): see the [Kavita wiki](https://wiki.kavitareader.com) or ask the person who runs your server.

## Common questions

**What address do I type?** The one you use in your browser, for example `https://kavita.example.com` or `192.168.1.10:5000`.

**"Server unreachable" at home.** Allow local network access for Folikko in Settings, then try again.

**My certificate is rejected.** iOS refuses self-signed certificates. Use a trusted certificate (Let's Encrypt for example), or plain HTTP if the device never leaves your network.

**Single sign-on does not work.** Some providers, Google sign-in among them, refuse to run inside an app's web view. Self-hosted providers such as Authentik, Authelia or Keycloak work.

**Can I read offline or download books?** Not yet. Folikko needs a connection to your server.

**How do I delete my account?** Folikko has no account of its own. Your Kavita account is on your server and its administrator can delete it.

---

# Aide Folikko

Folikko est un client non officiel pour [Kavita](https://www.kavitareader.com). Il n'est ni réalisé ni approuvé par le projet Kavita.

- **Un problème avec l'appli :** ouvrez un ticket sur <https://github.com/davidmottet/kavita-react/issues>, en précisant votre appareil, votre version d'iOS et votre version de Kavita.
- **Un problème avec votre serveur ou votre bibliothèque :** consultez le [wiki de Kavita](https://wiki.kavitareader.com) ou la personne qui gère votre serveur.

## Questions fréquentes

**Quelle adresse saisir ?** Celle que vous utilisez dans votre navigateur, par exemple `https://kavita.exemple.fr` ou `192.168.1.10:5000`.

**« Serveur injoignable » à la maison.** Autorisez l'accès au réseau local pour Folikko dans Réglages, puis réessayez.

**Mon certificat est refusé.** iOS refuse les certificats auto-signés. Utilisez un certificat reconnu (Let's Encrypt par exemple), ou HTTP si l'appareil ne quitte jamais votre réseau.

**L'authentification unique ne fonctionne pas.** Certains fournisseurs, dont la connexion Google, refusent de s'afficher dans la vue web d'une appli. Les fournisseurs auto-hébergés comme Authentik, Authelia ou Keycloak fonctionnent.

**Puis-je lire hors ligne ou télécharger des livres ?** Pas encore. Folikko a besoin d'une connexion à votre serveur.

**Comment supprimer mon compte ?** Folikko n'a pas de compte propre. Votre compte Kavita se trouve sur votre serveur, et son administrateur peut le supprimer.
