// Les tests lisent l'interface en français, quelle que soit la langue de la machine.
jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'fr', languageTag: 'fr-FR' }],
}));
