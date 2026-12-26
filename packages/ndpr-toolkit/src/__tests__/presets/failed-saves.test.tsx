/**
 * The DSR and breach forms used to confirm a submission even when nothing was
 * recorded, and presets dropped the result of `adapter.save()`.
 */
import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DSRRequestForm } from '../../components/dsr/DSRRequestForm';
import { NDPRBreachReport, NDPRSubjectRights } from '../../presets';
import { saveToAdapter } from '../../presets/save-to-adapter';
import type { StorageAdapter } from '../../adapters/types';

const FAILED = /has not been recorded/i;

function submitRequest() {
  fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Ada Lovelace' } });
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'ada@example.com' } });
  fireEvent.change(screen.getByLabelText(/request type/i), { target: { value: 'access' } });
  fireEvent.change(screen.getByLabelText(/identifier value/i), { target: { value: 'NIN-123' } });
  fireEvent.click(screen.getByRole('button', { name: /submit request/i }));
}

function submitBreach(container: HTMLElement) {
  const fill = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fill(/breach title/i, 'Lost backup drive');
  fill(/description/i, 'A portable backup drive was misplaced during transit.');
  fill(/category/i, 'data_loss');
  fireEvent.change(container.querySelector('input[type="datetime-local"]')!, {
    target: { value: '2025-01-15T10:00' },
  });
  fill(/your name/i, 'Ada Lovelace');
  fill(/your email/i, 'ada@example.com');
  fill(/your department/i, 'Security');
  fill(/affected systems/i, 'backup-server-01');
  fireEvent.click(container.querySelector('input[type="checkbox"]')!);
  fireEvent.submit(container.querySelector('form')!);
}

function savingWith<T>(save: StorageAdapter<T>['save']): StorageAdapter<T> {
  return { load: () => null, save, remove: () => undefined };
}

describe('failed submissions', () => {
  const originalFetch = global.fetch;
  let warn: jest.SpyInstance;

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    warn.mockRestore();
  });

  it('does not confirm a request the server refused, and keeps what was typed', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;
    render(<NDPRSubjectRights submitTo="/api/dsr" />);
    submitRequest();
    expect(await screen.findByText(FAILED)).toHaveAttribute('role', 'alert');
    expect(screen.queryByText('Request Submitted')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Ada Lovelace');
  });

  it.each([
    ['rejects', () => Promise.reject(new Error('offline'))],
    ['throws', () => { throw new Error('quota'); }],
  ])('reports an adapter save that %s', async (_label, save) => {
    const onSubmitError = jest.fn();
    const { container } = render(
      <NDPRBreachReport adapter={savingWith(save)} onSubmitError={onSubmitError} />,
    );
    submitBreach(container);
    expect(await screen.findByText(FAILED)).toBeInTheDocument();
    expect(screen.queryByText('Report Submitted')).not.toBeInTheDocument();
    expect(onSubmitError).toHaveBeenCalledWith({ error: expect.any(Error) });
  });

  it('still confirms when the server accepted but a success callback throws', async () => {
    const response = { ok: true, status: 200, text: async () => '', clone() { return this; } };
    global.fetch = jest.fn().mockResolvedValue(response) as unknown as typeof fetch;
    render(
      <NDPRSubjectRights
        submitTo="/api/dsr"
        onSubmitSuccess={() => { throw new Error('router'); }}
      />,
    );
    submitRequest();
    expect(await screen.findByText('Request Submitted')).toBeInTheDocument();
  });

  it('waits for a promise, blocks double submission, then confirms', async () => {
    let resolve!: () => void;
    const onSubmit = jest.fn(() => new Promise<void>((r) => { resolve = r; }));
    render(
      <DSRRequestForm
        requestTypes={[{
          id: 'access', name: 'Access', description: 'Access', estimatedCompletionTime: 30, requiresAdditionalInfo: false,
        }]}
        onSubmit={onSubmit}
      />,
    );
    submitRequest();
    expect(screen.getByRole('button', { name: /submitting/i })).toBeDisabled();
    expect(screen.queryByText('Request Submitted')).not.toBeInTheDocument();
    await act(async () => resolve());
    expect(screen.getByText('Request Submitted')).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('logs an unhandled adapter failure without the error, which can carry personal data', async () => {
    const adapter = savingWith<string>(() => Promise.reject(new Error('ada@example.com')));
    expect(await saveToAdapter('NDPRROPA', adapter, 'x')).toBe(false);
    await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
    expect(warn.mock.calls[0].join(' ')).not.toContain('ada@');
  });
});
