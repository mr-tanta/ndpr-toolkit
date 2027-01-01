import type { ConsentSettings } from '../types/consent';
import { validateConsentStructured } from './consent';

/**
 * The consent currently in force on this page, shared by whatever records
 * consent (banner, `useConsent`, your own code) and whatever depends on it
 * (`ConsentGate`, `ConsentScript`, Google Consent Mode).
 *
 * Everything is denied until a choice is published. The store lives on
 * `window` under a registered symbol because the CommonJS build gives each
 * entry point its own module scope. It is never created on a server, where it
 * would be shared between visitors.
 */
interface ConsentStore {
  settings: ConsentSettings | null;
  listeners: Set<() => void>;
}

const STORE_KEY = Symbol.for('@tantainnovative/ndpr-toolkit/consent');

function getStore(): ConsentStore | null {
  if (typeof window === 'undefined') return null;
  const host = window as unknown as Record<symbol, ConsentStore | undefined>;
  let store = host[STORE_KEY];
  if (!store) {
    store = { settings: null, listeners: new Set() };
    host[STORE_KEY] = store;
  }
  return store;
}

function setSettings(settings: ConsentSettings | null): void {
  const store = getStore();
  if (!store || store.settings === settings) return;
  store.settings = settings;
  // Copy first: a listener may unsubscribe while being notified.
  Array.from(store.listeners).forEach((listener) => listener());
}

/**
 * Whether stored settings are a real, current choice. Omit `version` to skip
 * the version check.
 */
export function isConsentCurrent(
  settings: ConsentSettings | null | undefined,
  version?: string,
): settings is ConsentSettings {
  return (
    !!settings &&
    validateConsentStructured(settings).valid &&
    settings.hasInteracted === true &&
    (version === undefined || settings.version === version)
  );
}

/**
 * Put a consent choice into force on this page. Call it after your own save
 * succeeds, and after you load a stored choice. `NDPRConsent`, `useConsent`
 * and a `ConsentBanner` that manages its own storage already do this.
 *
 * Passing `null`, or settings that are invalid or older than 13 months,
 * denies every category.
 */
export function publishConsent(settings: ConsentSettings | null): void {
  setSettings(isConsentCurrent(settings) ? settings : null);
}

/**
 * Apply only the withdrawals in `next`. Used while a save is pending: a
 * withdrawal takes effect at once, a new grant waits for the save.
 */
export function withholdConsent(next: ConsentSettings): void {
  const current = getStore()?.settings;
  if (!current) return;
  const consents: Record<string, boolean> = {};
  Object.keys(current.consents).forEach((id) => {
    consents[id] = current.consents[id] === true && next.consents[id] === true;
  });
  setSettings({ ...current, consents });
}

/** The consent in force on this page, or `null` when there is none. */
export function getPublishedConsent(): ConsentSettings | null {
  return getStore()?.settings ?? null;
}

/** Whether every given category is granted. Always `false` on a server. */
export function hasPublishedConsent(category: string | readonly string[]): boolean {
  const consents = getPublishedConsent()?.consents;
  const categories = typeof category === 'string' ? [category] : category;
  return (
    !!consents &&
    categories.length > 0 &&
    categories.every((id) => consents[id] === true)
  );
}

/** Run `listener` whenever the consent in force changes. Returns an unsubscribe function. */
export function subscribeToConsent(listener: () => void): () => void {
  const store = getStore();
  if (!store) return () => undefined;
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
}
