import React, { useEffect, useRef } from 'react';
import { useConsentGranted } from '../../hooks/useConsentGranted';
import { connectGoogleConsent } from '../../utils/google-consent';
import type { GoogleConsentMapping } from '../../utils/google-consent';

export interface ConsentGateProps {
  /** Category id, or several that must all be granted. */
  category: string | readonly string[];
  /** Rendered only while consent is granted. */
  children: React.ReactNode;
  /** Rendered otherwise, including on the server. */
  fallback?: React.ReactNode;
}

/**
 * Renders `children` only while the visitor's consent covers `category`.
 *
 * @example
 *   <ConsentGate category="marketing" fallback={<p>Allow marketing cookies to watch.</p>}>
 *     <iframe src="https://www.youtube.com/embed/..." title="Demo" />
 *   </ConsentGate>
 */
export const ConsentGate: React.FC<ConsentGateProps> = ({
  category,
  children,
  fallback = null,
}) => <>{useConsentGranted(category) ? children : fallback}</>;

export interface ConsentScriptProps {
  /** Category id, or several that must all be granted. */
  category: string | readonly string[];
  /** Script URL. Nothing is requested from it before consent. */
  src: string;
  /** Extra attributes, e.g. `{ nonce, integrity, 'data-domain': 'example.ng' }`. */
  attributes?: Record<string, string>;
  onLoad?: () => void;
  /**
   * Called when consent is withdrawn after the script was added. Removing a
   * script tag does not undo what the script already did, so clear its cookies
   * or reload the page here.
   */
  onWithdraw?: () => void;
}

const SCRIPT_ATTRIBUTE = 'data-ndpr-consent-script';

function findScript(src: string): HTMLScriptElement | undefined {
  return Array.from(
    document.querySelectorAll<HTMLScriptElement>(`script[${SCRIPT_ATTRIBUTE}]`),
  ).find((script) => script.getAttribute('src') === src);
}

/**
 * Adds a third-party script to the page once consent covers `category`.
 * The script runs once per page load, even if this component remounts.
 */
export const ConsentScript: React.FC<ConsentScriptProps> = ({
  category,
  src,
  attributes,
  onLoad,
  onWithdraw,
}) => {
  const granted = useConsentGranted(category);
  const latest = useRef({ attributes, onLoad, onWithdraw });
  latest.current = { attributes, onLoad, onWithdraw };

  useEffect(() => {
    const existing = findScript(src);
    if (!granted) {
      if (existing) {
        existing.remove();
        latest.current.onWithdraw?.();
      }
      return;
    }
    if (existing) return;

    const script = document.createElement('script');
    const extra = latest.current.attributes ?? {};
    Object.keys(extra).forEach((name) => script.setAttribute(name, extra[name]));
    script.setAttribute(SCRIPT_ATTRIBUTE, '');
    script.async = true;
    script.src = src;
    script.addEventListener('load', () => latest.current.onLoad?.());
    document.head.appendChild(script);
  }, [granted, src]);

  return null;
};

export interface GoogleConsentModeProps {
  /**
   * Which Google consent types each of your categories controls. Defaults to
   * the `analytics`, `marketing` and `preferences` categories of `NDPRConsent`.
   */
  mapping?: GoogleConsentMapping;
}

/** Keeps Google Consent Mode v2 in step with the visitor's consent. */
export const GoogleConsentMode: React.FC<GoogleConsentModeProps> = ({ mapping }) => {
  // Compared by value, so an inline mapping does not reconnect on each render.
  const key = mapping ? JSON.stringify(mapping) : undefined;
  useEffect(
    () => connectGoogleConsent(key ? (JSON.parse(key) as GoogleConsentMapping) : undefined),
    [key],
  );
  return null;
};
