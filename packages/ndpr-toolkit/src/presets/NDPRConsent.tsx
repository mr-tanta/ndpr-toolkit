import React, { useEffect, useRef, useState } from 'react';
import { ConsentBanner } from '../components/consent/ConsentBanner';
import type { ConsentBannerClassNames } from '../components/consent/ConsentBanner';
import type { ConsentOption, ConsentSettings } from '../types/consent';
import type { StorageAdapter } from '../adapters/types';
import { isConsentCurrent, publishConsent, withholdConsent } from '../utils/consent-store';
import { isPromiseLike } from '../utils/promise';

/** Passed to the banner so saved and restored choices compare like for like. */
const CONSENT_VERSION = '1.0';

const DEFAULT_OPTIONS: ConsentOption[] = [
  { id: 'essential', label: 'Essential Cookies', description: 'Required for basic site functionality. Cannot be disabled.', required: true, purpose: 'Site operation' },
  { id: 'analytics', label: 'Analytics', description: 'Help us understand how visitors use our site to improve the experience.', required: false, purpose: 'Usage analytics' },
  { id: 'marketing', label: 'Marketing', description: 'Used to deliver relevant advertisements and track campaign effectiveness.', required: false, purpose: 'Targeted advertising' },
  { id: 'preferences', label: 'Preferences', description: 'Remember your settings and preferences for a personalised experience.', required: false, purpose: 'Personalisation' },
];

/**
 * UX copy overrides for the NDPRConsent preset. Pass any subset to
 * replace the default text without dropping to the lower-level
 * `<ConsentBanner>` API. Strings you omit fall back to the toolkit
 * defaults (which already cite NDPA Section 26).
 *
 * @example
 *   <NDPRConsent copy={{
 *     title: 'Cookie preferences',
 *     description: 'Acme uses cookies to keep you signed in and improve our store.',
 *     acceptAll: 'Allow all',
 *     rejectAll: 'Only essentials',
 *   }} />
 */
export interface NDPRConsentCopy {
  /** Banner heading. Default: "We Value Your Privacy" */
  title?: string;
  /** Body paragraph under the heading. Default cites NDPA Section 26. */
  description?: string;
  /** Primary CTA — accepts all categories. Default: "Accept All" */
  acceptAll?: string;
  /** Secondary CTA — rejects all non-essential categories. Default: "Reject All" */
  rejectAll?: string;
  /** Tertiary CTA — opens the per-category controls. Default: "Customize" */
  customize?: string;
  /** Submit button on the per-category panel. Default: "Save Preferences" */
  save?: string;
}

export interface NDPRConsentProps {
  /**
   * Consent categories to present. When omitted, the toolkit's
   * default options are used. (4.0: legacy `extraOptions` was removed —
   * pass the full options array here instead.)
   */
  options?: ConsentOption[];
  /**
   * Where consent is stored. `load()` runs once on mount, and the banner stays
   * hidden until it settles; a current choice keeps it hidden. If an async
   * `save()` rejects, the banner reopens so the visitor can try again.
   * When omitted, the banner uses `localStorage` under `ndpr_consent`.
   */
  adapter?: StorageAdapter<ConsentSettings>;
  position?: 'top' | 'bottom' | 'center' | 'inline';
  classNames?: ConsentBannerClassNames;
  unstyled?: boolean;
  onSave?: (settings: ConsentSettings) => void;
  /**
   * UX copy overrides — see {@link NDPRConsentCopy}. Lets you brand the
   * banner without dropping to the lower-level `<ConsentBanner>` API.
   */
  copy?: NDPRConsentCopy;
}

export const NDPRConsent: React.FC<NDPRConsentProps> = ({
  options, adapter, position = 'bottom',
  classNames, unstyled, onSave, copy,
}) => {
  const resolvedOptions = options ?? DEFAULT_OPTIONS;
  const hasAdapter = Boolean(adapter);
  const adapterRef = useRef(adapter);
  adapterRef.current = adapter;
  // Only used with an adapter; otherwise the banner manages its own visibility.
  const [show, setShow] = useState(false);

  // Reads through a ref, so an adapter created inline does not reload per render.
  useEffect(() => {
    if (!hasAdapter) return;
    let cancelled = false;
    const finish = (saved: ConsentSettings | null | undefined) => {
      if (cancelled) return;
      const current = isConsentCurrent(saved, CONSENT_VERSION);
      if (current) publishConsent(saved);
      setShow(!current);
    };
    try {
      const result = adapterRef.current?.load();
      if (isPromiseLike(result)) {
        Promise.resolve(result).then(finish, () => finish(null));
      } else {
        finish(result);
      }
    } catch {
      finish(null);
    }
    return () => { cancelled = true; };
  }, [hasAdapter]);

  const handleSave = (settings: ConsentSettings) => {
    if (adapter) {
      withholdConsent(settings);
      // A synchronous throw propagates, which leaves the banner open.
      const result: unknown = adapter.save(settings);
      // Close before subscribing, so a rejection is always a later update.
      setShow(false);
      if (isPromiseLike(result)) {
        result.then(
          () => publishConsent(settings),
          () => {
            // The error is not logged: it can carry the consent payload.
            console.warn('[ndpr-toolkit] NDPRConsent could not save consent; the banner was reopened.');
            setShow(true);
          },
        );
      } else {
        publishConsent(settings);
      }
    }
    onSave?.(settings);
  };
  return (
    <ConsentBanner
      options={resolvedOptions}
      onSave={handleSave}
      position={position}
      classNames={classNames}
      unstyled={unstyled}
      manageStorage={!hasAdapter}
      show={hasAdapter ? show : undefined}
      version={CONSENT_VERSION}
      title={copy?.title}
      description={copy?.description}
      acceptAllButtonText={copy?.acceptAll}
      rejectAllButtonText={copy?.rejectAll}
      customizeButtonText={copy?.customize}
      saveButtonText={copy?.save}
    />
  );
};
