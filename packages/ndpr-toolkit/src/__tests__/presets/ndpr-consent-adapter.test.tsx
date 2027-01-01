/**
 * NDPRConsent used to write to its adapter but never read from it, so every
 * page load asked for consent again. A rejected save also left the banner
 * closed, as though the choice had been recorded.
 */
import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NDPRConsent } from '../../presets/NDPRConsent';
import { cookieAdapter } from '../../adapters/cookie';
import { memoryAdapter } from '../../adapters/memory';
import { hasPublishedConsent, publishConsent } from '../../utils/consent-store';
import type { StorageAdapter } from '../../adapters/types';
import type { ConsentSettings } from '../../types/consent';

const TITLE = 'We Value Your Privacy';

function saved(overrides: Partial<ConsentSettings> = {}): ConsentSettings {
  return {
    consents: { essential: true, analytics: true, marketing: false },
    timestamp: Date.now() - 86_400_000,
    version: '1.0',
    method: 'banner',
    hasInteracted: true,
    ...overrides,
  };
}

function adapterWith(
  overrides: Partial<StorageAdapter<ConsentSettings>>,
): StorageAdapter<ConsentSettings> {
  return { load: () => null, save: () => undefined, remove: () => undefined, ...overrides };
}

describe('NDPRConsent with an adapter', () => {
  let warn: jest.SpyInstance;

  beforeEach(() => {
    publishConsent(null);
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('does not ask again after a remount once a choice is saved', () => {
    const adapter = memoryAdapter<ConsentSettings>();
    const first = render(<NDPRConsent adapter={adapter} />);
    fireEvent.click(screen.getByText('Reject All'));
    first.unmount();

    render(<NDPRConsent adapter={adapter} />);
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
  });

  it('restores a choice through cookieAdapter', () => {
    const make = () => cookieAdapter<ConsentSettings>('ndpr_consent', { secure: false });
    const first = render(<NDPRConsent adapter={make()} />);
    fireEvent.click(screen.getByText('Accept All'));
    first.unmount();

    render(<NDPRConsent adapter={make()} />);
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
    make().remove();
  });

  it('puts a restored choice into force', () => {
    render(<NDPRConsent adapter={adapterWith({ load: () => saved() })} />);
    expect(hasPublishedConsent('analytics')).toBe(true);
    expect(hasPublishedConsent('marketing')).toBe(false);
  });

  it('stays hidden while an async load is pending, then hides or shows on the result', async () => {
    let resolve!: (value: ConsentSettings | null) => void;
    const adapter = adapterWith({ load: () => new Promise((r) => { resolve = r; }) });

    const first = render(<NDPRConsent adapter={adapter} />);
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
    await act(async () => resolve(saved()));
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
    first.unmount();

    render(<NDPRConsent adapter={adapter} />);
    await act(async () => resolve(null));
    expect(screen.getByText(TITLE)).toBeInTheDocument();
  });

  it.each([
    ['an older consent version', saved({ version: '0.9' })],
    ['consent older than 13 months', saved({ timestamp: Date.now() - 500 * 86_400_000 })],
    ['a record without an interaction', saved({ hasInteracted: false })],
    ['a malformed record', { ok: true } as unknown as ConsentSettings],
  ])('asks again for %s', (_label, record) => {
    render(<NDPRConsent adapter={adapterWith({ load: () => record })} />);
    expect(screen.getByText(TITLE)).toBeInTheDocument();
    expect(hasPublishedConsent('analytics')).toBe(false);
  });

  it.each([
    ['throws', () => { throw new Error('blocked'); }],
    ['rejects', () => Promise.reject(new Error('offline'))],
  ])('asks when load %s', async (_label, load) => {
    render(<NDPRConsent adapter={adapterWith({ load })} />);
    expect(await screen.findByText(TITLE)).toBeInTheDocument();
  });

  it('loads once even when the adapter is created inline on every render', () => {
    const load = jest.fn(() => saved());
    const view = render(<NDPRConsent adapter={adapterWith({ load })} />);
    view.rerender(<NDPRConsent adapter={adapterWith({ load })} />);
    view.rerender(<NDPRConsent adapter={adapterWith({ load })} />);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('stays closed after a save when the parent re-renders with new options', () => {
    const adapter = memoryAdapter<ConsentSettings>();
    const options = () => [
      { id: 'essential', label: 'Essential', description: 'Required', purpose: 'Operation', required: true },
    ];
    const view = render(<NDPRConsent adapter={adapter} options={options()} />);
    fireEvent.click(screen.getByText('Accept All'));
    view.rerender(<NDPRConsent adapter={adapter} options={options()} />);
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
  });

  it('grants nothing and reopens when an async save rejects, then recovers on retry', async () => {
    const save = jest
      .fn<Promise<void>, [ConsentSettings]>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(undefined);
    render(<NDPRConsent adapter={adapterWith({ save })} />);

    fireEvent.click(screen.getByText('Accept All'));
    expect(hasPublishedConsent('analytics')).toBe(false);
    expect(await screen.findByText(TITLE)).toBeInTheDocument();
    expect(hasPublishedConsent('analytics')).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Accept All'));
    await waitFor(() => expect(hasPublishedConsent('analytics')).toBe(true));
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(2);
  });
});
