/**
 * Consent Management module
 * NDPA Section 25-26 compliant consent collection and management
 */
export { ConsentBanner } from './components/consent/ConsentBanner';
export { ConsentManager } from './components/consent/ConsentManager';
export { ConsentStorage } from './components/consent/ConsentStorage';
export { ConsentGate, ConsentScript, GoogleConsentMode } from './components/consent/ConsentGate';
export type {
  ConsentGateProps,
  ConsentScriptProps,
  GoogleConsentModeProps,
} from './components/consent/ConsentGate';
export { useConsentGranted } from './hooks/useConsentGranted';
export {
  publishConsent,
  getPublishedConsent,
  hasPublishedConsent,
  subscribeToConsent,
} from './utils/consent-store';
export {
  connectGoogleConsent,
  googleConsentDefaultSnippet,
  DEFAULT_GOOGLE_CONSENT_MAPPING,
} from './utils/google-consent';
export type { GoogleConsentMapping, GoogleConsentType } from './utils/google-consent';
export type { ConsentBannerClassNames, ConsentAnalyticsEvent } from './components/consent/ConsentBanner';
export type { ConsentManagerClassNames } from './components/consent/ConsentManager';
export type { ConsentStorageClassNames } from './components/consent/ConsentStorage';
export { useConsent } from './hooks/useConsent';
export { resolveClass } from './utils/styling';
export { validateConsentStructured, validateConsentOptionsStructured } from './utils/consent';
export type { StructuredValidationError, StructuredValidationResult } from './utils/consent';
export { createAuditEntry, getAuditLog, appendAuditEntry } from './utils/consent-audit';
export type { ConsentAuditEntry } from './utils/consent-audit';
export { scanCookies, KNOWN_COOKIES } from './utils/cookie-scanner';
export type {
  DeclaredCookie,
  CookieScanOptions,
  CookieScanResult,
  ScannedCookie,
  CookieMatchSource,
} from './utils/cookie-scanner';
export type { ConsentOption, ConsentSettings, ConsentStorageOptions, LawfulBasisType } from './types/consent';

// Compound components (v3)
export { Consent } from './components/consent/compound';
export { ConsentProvider } from './components/consent/Provider';
export type { ConsentProviderProps } from './components/consent/Provider';
export { OptionList as ConsentOptionList } from './components/consent/OptionList';
export { AcceptButton as ConsentAcceptButton } from './components/consent/AcceptButton';
export { RejectButton as ConsentRejectButton } from './components/consent/RejectButton';
export { SaveButton as ConsentSaveButton } from './components/consent/SaveButton';
export { useConsentCompound } from './components/consent/context';

// Re-export adapter types for convenience
export type { StorageAdapter } from './adapters/types';
