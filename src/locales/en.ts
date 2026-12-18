import type { Messages } from './types';

export const en: Messages = {
  strings: {
    server: {
      title: 'Your Kavita server',
      intro: 'Enter the address you use in your browser.',
      label: 'Server address',
      placeholder: 'kavita.example.com',
      submit: 'Connect',
      checking: 'Checking…',
      invalid: 'Invalid address. Example: https://kavita.example.com or 192.168.1.10:5000',
      saveFailed: 'The address could not be saved. Try again.',
      continueAnyway: 'Continue anyway',
      insecureTitle: 'Unencrypted connection',
      insecureBody: (host: string) =>
        `${host} answers over HTTP. Your password will travel unencrypted over the Internet.`,
      cancel: 'Cancel',
      disclaimer: 'Folikko is an unofficial client, not affiliated with the Kavita project.',
      privacy: 'Privacy policy',
    },
    web: {
      changeServer: 'Change server',
      retry: 'Try again',
      reload: 'Reload',
      offlineBanner: 'Offline',
      loading: 'Connecting to the server',
      linkFailed: 'This link could not be opened.',
    },
  },
  probe: {
    timeout: 'The server is not responding. Check the port, your Wi-Fi or your VPN.',
    unreachable:
      'Server unreachable. Check the address, the HTTPS certificate and the local network permission, then try again.',
    protected:
      'This server is behind a sign-in. If it uses a web page, continue to sign in there. The HTTP (Basic) password prompt is not supported.',
    httpError: 'The server answered with an error',
    notKavita: 'A server answers, but it is not Kavita. Check the port and the path.',
  },
  loadError: {
    offline: {
      title: 'You are offline',
      body: 'The page will reload as soon as the network is back.',
    },
    timeout: {
      title: 'The server is not responding',
      body: 'If Kavita is on your local network, check your Wi-Fi or your VPN.',
    },
    unreachable: {
      title: 'Server unreachable',
      body: 'Check that Kavita is running and reachable from this network.',
    },
    certificate: {
      title: 'HTTPS certificate rejected',
      body: 'This device does not trust the server certificate. Self-signed certificates are not accepted.',
    },
    server: {
      title: 'The server has a problem',
      body: 'Kavita or its proxy cannot answer right now.',
    },
    crashed: {
      title: 'The page keeps crashing',
      body: 'It may be running out of memory. Try again to reopen it.',
    },
  },
};
