import AsyncStorage from '@react-native-async-storage/async-storage';

import { toBaseUrl } from './serverUrl';

const SERVER_KEY = 'serverUrl';

export async function loadServer(): Promise<string | null> {
  try {
    const value = await AsyncStorage.getItem(SERVER_KEY);
    return value ? toBaseUrl(value) : null;
  } catch {
    return null; // Stockage illisible : on redemande l'adresse plutôt que de bloquer le démarrage.
  }
}

export const saveServer = (url: string) => AsyncStorage.setItem(SERVER_KEY, url);
export const clearServer = () => AsyncStorage.removeItem(SERVER_KEY);
