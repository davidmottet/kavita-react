import type { Messages } from './types';

export const fr: Messages = {
  strings: {
    server: {
      title: 'Votre serveur Kavita',
      intro: "Saisissez l'adresse que vous utilisez dans votre navigateur.",
      label: 'Adresse du serveur',
      placeholder: 'kavita.exemple.fr',
      submit: 'Se connecter',
      checking: 'Vérification…',
      invalid: 'Adresse invalide. Exemple : https://kavita.exemple.fr ou 192.168.1.10:5000',
      saveFailed: "L'adresse n'a pas pu être enregistrée. Réessayez.",
      continueAnyway: 'Continuer quand même',
      insecureTitle: 'Connexion non chiffrée',
      insecureBody: (host: string) =>
        `${host} répond en HTTP. Votre mot de passe circulera en clair sur Internet.`,
      cancel: 'Annuler',
      disclaimer: 'Folikko est un client non officiel, sans lien avec le projet Kavita.',
      privacy: 'Politique de confidentialité',
    },
    web: {
      changeServer: 'Changer de serveur',
      retry: 'Réessayer',
      reload: 'Recharger',
      offlineBanner: 'Hors ligne',
      loading: 'Connexion au serveur',
      linkFailed: "Impossible d'ouvrir ce lien.",
    },
  },
  probe: {
    timeout: 'Le serveur ne répond pas. Vérifiez le port, le Wi-Fi ou le VPN.',
    unreachable:
      "Serveur injoignable. Vérifiez l'adresse, le certificat HTTPS et l'autorisation d'accès au réseau local, puis réessayez.",
    protected: "Une authentification protège ce serveur. Si elle passe par une page web, continuez pour vous y connecter. La fenêtre de mot de passe HTTP (Basic) n'est pas prise en charge.",
    httpError: 'Le serveur a répondu par une erreur',
    notKavita: "Un serveur répond, mais ce n'est pas Kavita. Vérifiez le port et le chemin.",
  },
  loadError: {
    offline: {
      title: 'Vous êtes hors ligne',
      body: 'La page se rechargera dès le retour du réseau.',
    },
    timeout: {
      title: 'Le serveur ne répond pas',
      body: 'Si Kavita est sur votre réseau local, vérifiez le Wi-Fi ou le VPN.',
    },
    unreachable: {
      title: 'Serveur injoignable',
      body: 'Vérifiez que Kavita est démarré et accessible depuis ce réseau.',
    },
    certificate: {
      title: 'Certificat HTTPS refusé',
      body: "Le certificat du serveur n'est pas reconnu par cet appareil. Les certificats auto-signés ne sont pas acceptés.",
    },
    server: {
      title: 'Le serveur est en erreur',
      body: 'Kavita ou son proxy ne peut pas répondre pour le moment.',
    },
    crashed: {
      title: 'La page plante à répétition',
      body: 'Elle manque peut-être de mémoire. Réessayez pour la rouvrir.',
    },
  },
};
