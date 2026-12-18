import { getLocales } from 'expo-localization';

import { catalog, fallback } from './locales';
import type { Messages } from './locales/types';

export type DeviceLocale = { languageCode: string | null; languageScriptCode?: string | null; regionCode?: string | null };

// Anciens codes encore renvoyés par certains systèmes, et variantes couvertes par une langue voisine.
const ALIASES: Record<string, string> = { iw: 'he', in: 'id', no: 'nb', nn: 'nb' };
const TRADITIONAL_CHINESE_REGIONS = ['TW', 'HK', 'MO'];

/** Étiquettes à essayer pour une langue de l'appareil, de la plus précise à la plus générale. */
function candidates({ languageCode, languageScriptCode, regionCode }: DeviceLocale): string[] {
  if (!languageCode) return [];
  const language = ALIASES[languageCode] ?? languageCode;
  if (language === 'zh') {
    const script = languageScriptCode ?? (TRADITIONAL_CHINESE_REGIONS.includes(regionCode ?? '') ? 'Hant' : 'Hans');
    return [`zh-${script}`];
  }
  return [`${language}-${regionCode ?? ''}`, language];
}

/**
 * Première langue de l'utilisateur que l'appli sait parler, anglais sinon. iOS choisit de la même
 * façon les messages d'autorisation : pour [breton, français], tout s'affiche en français.
 */
export function pickMessages(locales: DeviceLocale[]): Messages {
  for (const locale of locales) {
    const tag = candidates(locale).find((candidate) => Object.hasOwn(catalog, candidate));
    if (tag) return catalog[tag];
  }
  return fallback;
}

function deviceLocales(): DeviceLocale[] {
  try {
    return getLocales();
  } catch {
    return [];
  }
}

const messages = pickMessages(deviceLocales());

export const strings = messages.strings;
export const probeMessages = messages.probe;
export const loadErrorMessages = messages.loadError;
