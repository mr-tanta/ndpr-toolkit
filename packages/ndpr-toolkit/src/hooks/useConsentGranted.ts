import { useSyncExternalStore } from 'react';
import { hasPublishedConsent, subscribeToConsent } from '../utils/consent-store';

const deniedOnServer = () => false;

/**
 * Whether every given category is granted by the consent in force on this
 * page. Re-renders when that changes. `false` on the server, during
 * hydration, and until a choice has been restored or saved.
 */
export function useConsentGranted(category: string | readonly string[]): boolean {
  return useSyncExternalStore(
    subscribeToConsent,
    () => hasPublishedConsent(category),
    deniedOnServer,
  );
}
