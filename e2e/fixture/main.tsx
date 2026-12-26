import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  ConsentGate,
  ConsentScript,
  GoogleConsentMode,
  type ConsentSettings,
} from '@tantainnovative/ndpr-toolkit/consent';
import { NDPRConsent, NDPRSubjectRights } from '@tantainnovative/ndpr-toolkit/presets';
import { apiAdapter, cookieAdapter } from '@tantainnovative/ndpr-toolkit/adapters';
import '@tantainnovative/ndpr-toolkit/styles';

const params = new URLSearchParams(location.search);

function createAdapter() {
  switch (params.get('adapter')) {
    case 'cookie': return cookieAdapter<ConsentSettings>('ndpr_consent');
    case 'api': return apiAdapter<ConsentSettings>('/api/consent');
    default: return undefined;
  }
}
const adapter = createAdapter();

function App() {
  if (params.get('view') === 'dsr') return <NDPRSubjectRights submitTo="/api/dsr" />;
  return (
    <>
      <h1>Fixture</h1>
      <GoogleConsentMode />
      <ConsentScript category="analytics" src="/tracker.js" />
      <ConsentGate category="marketing" fallback={<p>Marketing blocked</p>}>
        <p>Marketing allowed</p>
      </ConsentGate>
      <NDPRConsent adapter={adapter} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <main>
      <App />
    </main>
  </React.StrictMode>,
);
