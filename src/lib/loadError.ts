export type LoadErrorKind = 'offline' | 'timeout' | 'unreachable' | 'certificate' | 'server' | 'crashed';
export type LoadError = { kind: LoadErrorKind; detail?: string };

/** Traduit les codes NSURLError (iOS) et WebViewClient (Android), dont les plages sont disjointes. */
export function classifyLoadError(code: number, description: string, isConnected: boolean): LoadError {
  const detail = `${description} (${code})`;
  if ((code <= -1200 && code >= -1206) || code === -11 || /^SSL error/i.test(description)) {
    return { kind: 'certificate', detail };
  }
  if (code === -1009 || !isConnected) return { kind: 'offline', detail };
  if (code === -1001 || code === -8) return { kind: 'timeout', detail };
  return { kind: 'unreachable', detail };
}

/** Erreurs qui peuvent disparaître d'elles-mêmes quand le réseau change. */
export const isNetworkError = (error: LoadError) =>
  error.kind === 'offline' || error.kind === 'timeout' || error.kind === 'unreachable';
