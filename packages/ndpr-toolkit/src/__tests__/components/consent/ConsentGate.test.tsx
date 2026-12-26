import React from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ConsentBanner } from '../../../components/consent/ConsentBanner';
import {
  ConsentGate,
  ConsentScript,
  GoogleConsentMode,
} from '../../../components/consent/ConsentGate';
import { memoryAdapter } from '../../../adapters/memory';
import { useConsent } from '../../../hooks/useConsent';
import {
  getPublishedConsent,
  hasPublishedConsent,
  publishConsent,
  subscribeToConsent,
  withholdConsent,
} from '../../../utils/consent-store';
import { googleConsentDefaultSnippet } from '../../../utils/google-consent';
import type { ConsentSettings } from '../../../types/consent';

const SRC = 'https://tracker.example.ng/a.js';

function choice(
  consents: Record<string, boolean>,
  overrides: Partial<ConsentSettings> = {},
): ConsentSettings {
  return {
    consents,
    timestamp: Date.now(),
    version: '1.0',
    method: 'banner',
    hasInteracted: true,
    ...overrides,
  };
}

const publish = (settings: ConsentSettings | null) => act(() => publishConsent(settings));
const tags = () => document.querySelectorAll(`script[src="${SRC}"]`);

type GoogleWindow = { dataLayer?: ArrayLike<unknown>[] };
const googleCalls = () =>
  ((window as unknown as GoogleWindow).dataLayer ?? []).map((entry) => Array.from(entry));

beforeEach(() => {
  publishConsent(null);
  localStorage.clear();
  document.head.innerHTML = '';
  delete (window as unknown as GoogleWindow).dataLayer;
});

describe('consent store', () => {
  it('denies everything until a valid choice is published', () => {
    expect(hasPublishedConsent('analytics')).toBe(false);
    publishConsent(choice({ analytics: true }, { hasInteracted: false }));
    expect(getPublishedConsent()).toBeNull();
    publishConsent(choice({ analytics: true }, { timestamp: Date.now() - 500 * 86_400_000 }));
    expect(getPublishedConsent()).toBeNull();
    publishConsent(choice({ analytics: true }));
    expect(hasPublishedConsent('analytics')).toBe(true);
  });

  it('requires every listed category, and denies an empty list or unknown id', () => {
    publishConsent(choice({ analytics: true, marketing: false }));
    expect(hasPublishedConsent(['analytics', 'marketing'])).toBe(false);
    expect(hasPublishedConsent([])).toBe(false);
    expect(hasPublishedConsent('toString')).toBe(false);
  });

  it('applies a withdrawal at once but holds back a new grant', () => {
    publishConsent(choice({ analytics: true, marketing: false }));
    withholdConsent(choice({ analytics: false, marketing: true }));
    expect(hasPublishedConsent('analytics')).toBe(false);
    expect(hasPublishedConsent('marketing')).toBe(false);
  });

  it('stops notifying after unsubscribe', () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToConsent(listener);
    publishConsent(choice({ analytics: true }));
    unsubscribe();
    publishConsent(null);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('ConsentGate', () => {
  const gate = (
    <ConsentGate category="analytics" fallback={<p>blocked</p>}>
      <p>tracking</p>
    </ConsentGate>
  );

  it('follows the consent in force', () => {
    render(gate);
    expect(screen.getByText('blocked')).toBeInTheDocument();
    publish(choice({ analytics: true }));
    expect(screen.getByText('tracking')).toBeInTheDocument();
    publish(choice({ analytics: false }));
    expect(screen.queryByText('tracking')).not.toBeInTheDocument();
  });

  it('renders the fallback on the server', () => {
    publishConsent(choice({ analytics: true }));
    expect(renderToString(gate)).toContain('blocked');
  });

  it('opens from ConsentBanner, and again on the next visit', () => {
    const options = [
      { id: 'analytics', label: 'Analytics', description: 'Usage', purpose: 'Analytics', required: false },
    ];
    const page = <>{gate}<ConsentBanner options={options} onSave={() => undefined} /></>;
    const first = render(page);
    fireEvent.click(screen.getByText('Accept All'));
    expect(screen.getByText('tracking')).toBeInTheDocument();
    first.unmount();

    publishConsent(null);
    render(page);
    expect(screen.getByText('tracking')).toBeInTheDocument();
    expect(screen.queryByText('Accept All')).not.toBeInTheDocument();
  });

  it('follows useConsent through accept, reject and reset', () => {
    const options = [
      { id: 'analytics', label: 'Analytics', description: 'Usage', purpose: 'Analytics', required: false },
    ];
    const adapter = memoryAdapter<ConsentSettings>();
    const { result } = renderHook(() => useConsent({ options, adapter }));
    act(() => { void result.current.acceptAll(); });
    expect(hasPublishedConsent('analytics')).toBe(true);
    act(() => { void result.current.rejectAll(); });
    expect(hasPublishedConsent('analytics')).toBe(false);
    act(() => { void result.current.acceptAll(); });
    act(() => { void result.current.resetConsent(); });
    expect(hasPublishedConsent('analytics')).toBe(false);
  });

  it('is not closed by a useConsent that finds nothing in its own storage', () => {
    publishConsent(choice({ analytics: true }));
    renderHook(() => useConsent({ options: [], adapter: memoryAdapter<ConsentSettings>() }));
    expect(hasPublishedConsent('analytics')).toBe(true);
  });
});

describe('ConsentScript', () => {
  it('adds the script once, only after consent, with its attributes', () => {
    const element = (
      <ConsentScript category="analytics" src={SRC} attributes={{ nonce: 'n1', 'data-domain': 'example.ng' }} />
    );
    const first = render(element);
    expect(tags()).toHaveLength(0);
    publish(choice({ analytics: true }));
    expect(tags()).toHaveLength(1);
    expect(tags()[0].getAttribute('data-domain')).toBe('example.ng');

    first.unmount();
    render(<React.StrictMode>{element}</React.StrictMode>);
    expect(tags()).toHaveLength(1);
  });

  it('removes the tag and reports a withdrawal', () => {
    const onWithdraw = jest.fn();
    render(<ConsentScript category="analytics" src={SRC} onWithdraw={onWithdraw} />);
    expect(onWithdraw).not.toHaveBeenCalled();
    publish(choice({ analytics: true }));
    publish(choice({ analytics: false }));
    expect(tags()).toHaveLength(0);
    expect(onWithdraw).toHaveBeenCalledTimes(1);
  });
});

describe('GoogleConsentMode', () => {
  it('denies by default and updates on each change', () => {
    render(<GoogleConsentMode />);
    expect(googleCalls()).toEqual([
      ['consent', 'default', expect.objectContaining({ ad_storage: 'denied', analytics_storage: 'denied' })],
    ]);

    publish(choice({ analytics: true, marketing: false }));
    expect(googleCalls()[1]).toEqual([
      'consent', 'update',
      expect.objectContaining({ ad_storage: 'denied', ad_user_data: 'denied', analytics_storage: 'granted' }),
    ]);

    publish(null);
    expect(googleCalls()[2][2]).toEqual(expect.objectContaining({ analytics_storage: 'denied' }));
  });

  it('pushes arguments objects, which is all Google tags recognise', () => {
    render(<GoogleConsentMode />);
    const [entry] = (window as unknown as { dataLayer: unknown[] }).dataLayer;
    expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]');
  });

  it('does not repeat defaults the head snippet already set', () => {
    new Function(googleConsentDefaultSnippet())();
    render(<GoogleConsentMode />);
    expect(googleCalls().filter((call) => call[1] === 'default')).toHaveLength(1);
  });

  it('needs every category that maps to a shared type', () => {
    render(<GoogleConsentMode mapping={{ a: ['ad_storage'], b: ['ad_storage'] }} />);
    publish(choice({ a: true, b: false }));
    expect(googleCalls()).toHaveLength(1);
    publish(choice({ a: true, b: true }));
    expect(googleCalls()[1][2]).toEqual({ ad_storage: 'granted' });
  });
});
