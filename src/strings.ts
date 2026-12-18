import { getLocales } from 'expo-localization';

import { en } from './locales/en';
import { fr } from './locales/fr';
import type { Messages } from './locales/types';

const SUPPORTED: Record<string, Messages> = { en, fr };

/**
 * Première langue de l'utilisateur que l'appli sait parler, anglais sinon. iOS choisit de la même
 * façon les messages d'autorisation : pour [allemand, français], tout s'affiche en français.
 */
export function pickMessages(languageCodes: (string | null | undefined)[]): Messages {
  const code = languageCodes.find((language) => !!language && language in SUPPORTED);
  return code ? SUPPORTED[code] : en;
}

function deviceLanguages(): (string | null)[] {
  try {
    return getLocales().map((locale) => locale.languageCode);
  } catch {
    return [];
  }
}

const messages = pickMessages(deviceLanguages());

export const strings = messages.strings;
export const probeMessages = messages.probe;
export const loadErrorMessages = messages.loadError;
