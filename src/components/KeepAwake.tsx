import { useKeepAwake } from 'expo-keep-awake';

/** Garde l'écran allumé tant que le composant est monté. */
export function KeepAwake() {
  useKeepAwake('reader');
  return null;
}
