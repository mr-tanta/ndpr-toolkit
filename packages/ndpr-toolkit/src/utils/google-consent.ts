import { hasPublishedConsent, subscribeToConsent } from './consent-store';

/** Google Consent Mode v2 consent types. */
export type GoogleConsentType =
  | 'ad_storage'
  | 'ad_user_data'
  | 'ad_personalization'
  | 'analytics_storage'
  | 'functionality_storage'
  | 'personalization_storage';

/** Toolkit category id to the Google consent types it controls. */
export type GoogleConsentMapping = Record<string, readonly GoogleConsentType[]>;

/** Matches the default categories of `NDPRConsent`. */
export const DEFAULT_GOOGLE_CONSENT_MAPPING: GoogleConsentMapping = {
  analytics: ['analytics_storage'],
  marketing: ['ad_storage', 'ad_user_data', 'ad_personalization'],
  preferences: ['functionality_storage', 'personalization_storage'],
};

/** How long Google tags wait for the first update, in milliseconds. */
const WAIT_FOR_UPDATE = 500;

type ConsentState = Partial<Record<GoogleConsentType, 'granted' | 'denied'>>;

function consentState(
  mapping: GoogleConsentMapping,
  isGranted: (category: string) => boolean,
): ConsentState {
  const state: ConsentState = {};
  Object.keys(mapping).forEach((category) => {
    const granted = isGranted(category);
    mapping[category].forEach((type) => {
      // A type mapped from several categories needs all of them.
      state[type] = granted && state[type] !== 'denied' ? 'granted' : 'denied';
    });
  });
  return state;
}

/**
 * JavaScript that sets every mapped type to `denied`. Only needed when a
 * Google tag loads before consent is given: put it in an inline script in
 * `<head>`, above the tag. Safe to call on a server.
 */
export function googleConsentDefaultSnippet(
  mapping: GoogleConsentMapping = DEFAULT_GOOGLE_CONSENT_MAPPING,
): string {
  const defaults = JSON.stringify({
    ...consentState(mapping, () => false),
    wait_for_update: WAIT_FOR_UPDATE,
  }).replace(/</g, '\\u003c');
  return (
    'window.dataLayer=window.dataLayer||[];' +
    'function gtag(){dataLayer.push(arguments);}' +
    `gtag('consent','default',${defaults});`
  );
}

/**
 * Keep Google Consent Mode in step with the consent in force on this page.
 * Sets denied defaults unless the page already did, then sends an update each
 * time the mapped state changes. Returns a function that stops the updates.
 */
export function connectGoogleConsent(
  mapping: GoogleConsentMapping = DEFAULT_GOOGLE_CONSENT_MAPPING,
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const host = window as unknown as { dataLayer?: unknown[] };
  const dataLayer = (host.dataLayer = host.dataLayer ?? []);

  // Google's tags only recognise an `arguments` object, not an array.
  function gtag(..._args: unknown[]): void {
    (host.dataLayer ?? dataLayer).push(arguments);
  }

  const denied = consentState(mapping, () => false);
  const hasDefault = dataLayer.some((entry) => {
    const command = entry as ArrayLike<unknown> | null | undefined;
    return command?.[0] === 'consent' && command[1] === 'default';
  });
  if (!hasDefault) {
    gtag('consent', 'default', { ...denied, wait_for_update: WAIT_FOR_UPDATE });
  }

  let last = JSON.stringify(denied);
  const update = () => {
    const state = consentState(mapping, hasPublishedConsent);
    const serialized = JSON.stringify(state);
    if (serialized === last) return;
    last = serialized;
    gtag('consent', 'update', state);
  };

  update();
  return subscribeToConsent(update);
}
