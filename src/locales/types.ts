import type { LoadErrorKind } from '../lib/loadError';
import type { ProbeFailure } from '../lib/validateServer';

export type Messages = {
  strings: {
    server: {
      title: string;
      intro: string;
      label: string;
      placeholder: string;
      submit: string;
      checking: string;
      invalid: string;
      saveFailed: string;
      continueAnyway: string;
      insecureTitle: string;
      /** Contient le repère {host}. */
      insecureBody: string;
      cancel: string;
      disclaimer: string;
      privacy: string;
    };
    web: {
      changeServer: string;
      retry: string;
      reload: string;
      offlineBanner: string;
      loading: string;
      linkFailed: string;
    };
  };
  probe: Record<ProbeFailure, string>;
  loadError: Record<LoadErrorKind, { title: string; body: string }>;
};
