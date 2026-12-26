'use client';

import Link from 'next/link';
import { DocLayout } from '@/components/docs/DocLayout';

export default function ManagingConsentGuide() {
  return (
    <DocLayout
      title="Managing Consent"
      description="Learn how to implement a complete consent management system with the NDPA 2023 Toolkit"
    >
      <div className="flex mb-6 space-x-2">
        <Link
          href="/ndpr-demos/consent"
          className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-border bg-card text-foreground hover:bg-primary/10 transition-colors"
        >
          View Consent Demo
        </Link>
        <Link
          href="/docs/components/consent-management"
          className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-border bg-card text-foreground hover:bg-primary/10 transition-colors"
        >
          Consent Component Docs
        </Link>
      </div>

      <section id="introduction" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Introduction</h2>
        <p className="mb-4">
          Consent is a cornerstone of data protection under the Nigeria Data Protection Act (NDPA) 2023.
          Organizations must obtain valid consent before collecting, processing, or sharing personal data.
          This guide will help you implement a comprehensive consent management system using the NDPR Toolkit.
        </p>
        <div className="bg-primary/10 p-4 rounded-xl border border-border">
          <h4 className="text-primary font-medium mb-2">NDPA 2023 Consent Requirements</h4>
          <p className="text-muted-foreground text-sm mb-0">
            Under the NDPA 2023, valid consent must be:
          </p>
          <ul className="list-disc pl-6 mt-2 text-muted-foreground text-sm">
            <li><strong>Freely given:</strong> Data subjects must have a genuine choice and control</li>
            <li><strong>Specific:</strong> Consent must be granular for different types of processing</li>
            <li><strong>Informed:</strong> Data subjects must understand what they&apos;re consenting to</li>
            <li><strong>Unambiguous:</strong> Consent must be given through a clear affirmative action</li>
            <li><strong>Withdrawable:</strong> Data subjects must be able to withdraw consent easily</li>
          </ul>
        </div>
      </section>

      <section id="consent-lifecycle" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">The Consent Lifecycle</h2>
        <p className="mb-4">
          A complete consent management system covers the entire lifecycle of consent, from collection to withdrawal.
          The NDPR Toolkit provides components for each stage of this lifecycle:
        </p>

        <div className="relative border-l-2 border-primary pl-8 pb-8 space-y-10">
          <div className="relative">
            <div className="absolute -left-10 mt-1.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">1</span>
            </div>
            <h3 className="text-xl font-bold">Consent Collection</h3>
            <p className="text-muted-foreground mt-2">
              The first step is collecting consent from data subjects. This typically happens when users first visit your website
              or when they sign up for your service. The NDPR Toolkit&apos;s ConsentBanner component is designed for this purpose.
            </p>
            <div className="mt-4 bg-card border border-border rounded-xl p-4">
              <h4 className="font-medium mb-2">Code Example</h4>
              <div className="bg-card border border-border rounded-xl p-4 overflow-x-auto">
                <pre className="text-foreground text-sm"><code>{`import { ConsentBanner } from '@tantainnovative/ndpr-toolkit';

function App() {
  const consentOptions = [
    {
      id: 'necessary',
      label: 'Necessary Cookies',
      description: 'These cookies are essential for the website to function properly.',
      required: true
    },
    {
      id: 'analytics',
      label: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website.',
      required: false
    },
    {
      id: 'marketing',
      label: 'Marketing Cookies',
      description: 'These cookies are used to track visitors across websites to display relevant advertisements.',
      required: false
    }
  ];

  const handleSaveConsent = (consents) => {
    // Save consent preferences to your backend or local storage
    console.log('Consent preferences:', consents);

    // Example: Save to localStorage
    localStorage.setItem('userConsents', JSON.stringify(consents));

    // Example: Send to backend API
    fetch('/api/consents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(consents),
    });
  };

  return (
    <div>
      <ConsentBanner
        options={consentOptions}
        onSave={handleSaveConsent}
        position="bottom"
      />
      {/* Rest of your application */}
    </div>
  );
}`}</code></pre>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-10 mt-1.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">2</span>
            </div>
            <h3 className="text-xl font-bold">Consent Storage</h3>
            <p className="text-muted-foreground mt-2">
              Once collected, consent preferences must be securely stored and easily retrievable. The NDPR Toolkit provides
              utilities for storing consent in various formats, including local storage, cookies, and server-side databases.
            </p>
            <div className="mt-4 bg-card border border-border rounded-xl p-4">
              <h4 className="font-medium mb-2">Code Example</h4>
              <div className="bg-card border border-border rounded-xl p-4 overflow-x-auto">
                <pre className="text-foreground text-sm"><code>{`import { ConsentStorage } from '@tantainnovative/ndpr-toolkit';
import type { ConsentSettings } from '@tantainnovative/ndpr-toolkit';

const emptySettings: ConsentSettings = {
  consents: { necessary: true },
  timestamp: Date.now(),
  version: '1.0',
  method: 'explicit',
  hasInteracted: false,
};

// Use the ConsentStorage component with autoLoad and autoSave
function ConsentStorageExample() {
  const [settings, setSettings] = useState<ConsentSettings | null>(null);

  return (
    <ConsentStorage
      settings={settings || emptySettings}
      storageOptions={{
        storageKey: 'my-app-consent',
        storageType: 'localStorage',
      }}
      onLoad={(loaded) => {
        if (loaded) setSettings(loaded);
      }}
      onSave={(saved) => console.log('Saved:', saved)}
      autoLoad={true}
      autoSave={true}
    >
      {({ saveSettings, clearSettings, loaded }) => (
        <div>
          <p>Settings loaded: {loaded ? 'Yes' : 'No'}</p>
          <button onClick={() => saveSettings(settings!)}>Save</button>
          <button onClick={() => clearSettings()}>Clear</button>
        </div>
      )}
    </ConsentStorage>
  );
}`}</code></pre>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-10 mt-1.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">3</span>
            </div>
            <h3 className="text-xl font-bold">Consent Verification</h3>
            <p className="text-muted-foreground mt-2">
              Before processing personal data, you must verify that the user has given consent for the specific processing activity.
              The NDPR Toolkit provides utilities for checking consent status.
            </p>
            <div className="mt-4 bg-card border border-border rounded-xl p-4">
              <h4 className="font-medium mb-2">Code Example</h4>
              <div className="bg-card border border-border rounded-xl p-4 overflow-x-auto">
                <pre className="text-foreground text-sm"><code>{`import { useConsent } from '@tantainnovative/ndpr-toolkit';

// Define your options once, outside the component
const consentOptions = [/* ... */];

function AnalyticsComponent() {
  const { hasConsent, isLoading } = useConsent({ options: consentOptions });

  useEffect(() => {
    if (!isLoading && hasConsent('analytics')) {
      // Initialize analytics only if user has given consent
      initializeAnalytics();
    }
  }, [hasConsent, isLoading]);

  if (isLoading) {
    return <div>Loading consent preferences...</div>;
  }

  if (!hasConsent('analytics')) {
    return (
      <div>
        <p>Analytics are disabled based on your consent preferences.</p>
        <button onClick={() => openConsentManager()}>
          Update Preferences
        </button>
      </div>
    );
  }

  return <div>Analytics are enabled and tracking your usage.</div>;
}

function MarketingComponent() {
  const { hasConsent, isLoading } = useConsent({ options: consentOptions });

  // Similar implementation for marketing features
  // if (!isLoading && hasConsent('marketing')) { ... }
}`}</code></pre>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-10 mt-1.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">4</span>
            </div>
            <h3 className="text-xl font-bold">Consent Management</h3>
            <p className="text-muted-foreground mt-2">
              Data subjects must be able to view and update their consent preferences at any time. The NDPR Toolkit&apos;s
              ConsentManager component provides a user interface for managing consent preferences.
            </p>
            <div className="mt-4 bg-card border border-border rounded-xl p-4">
              <h4 className="font-medium mb-2">Code Example</h4>
              <div className="bg-card border border-border rounded-xl p-4 overflow-x-auto">
                <pre className="text-foreground text-sm"><code>{`import { ConsentManager } from '@tantainnovative/ndpr-toolkit';

function PrivacySettingsPage() {
  const consentOptions = [
    {
      id: 'necessary',
      label: 'Necessary Cookies',
      description: 'These cookies are essential for the website to function properly.',
      required: true
    },
    {
      id: 'analytics',
      label: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website.',
      required: false
    },
    {
      id: 'marketing',
      label: 'Marketing Cookies',
      description: 'These cookies are used to track visitors across websites to display relevant advertisements.',
      required: false
    }
  ];

  const handleSaveConsent = (consents) => {
    // Save updated consent preferences
    console.log('Updated consent preferences:', consents);

    // Example: Save to localStorage
    localStorage.setItem('userConsents', JSON.stringify(consents));

    // Example: Send to backend API
    fetch('/api/consents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(consents),
    });
  };

  return (
    <div>
      <h1>Privacy Settings</h1>
      <p>
        Manage your consent preferences for how we use your data.
        You can change these settings at any time.
      </p>

      <ConsentManager
        options={consentOptions}
        onSave={handleSaveConsent}
      />
    </div>
  );
}`}</code></pre>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-10 mt-1.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">5</span>
            </div>
            <h3 className="text-xl font-bold">Consent Records</h3>
            <p className="text-muted-foreground mt-2">
              For compliance purposes, you must maintain records of consent, including when and how consent was given or withdrawn.
              The NDPR Toolkit provides utilities for maintaining detailed consent records.
            </p>
            <div className="mt-4 bg-card border border-border rounded-xl p-4">
              <h4 className="font-medium mb-2">Code Example</h4>
              <div className="bg-card border border-border rounded-xl p-4 overflow-x-auto">
                <pre className="text-foreground text-sm"><code>{`// Consent records should be maintained server-side.
// When saving consent via the ConsentManager, also record
// the event in your backend for audit compliance.

async function recordConsentEvent(userId, consents, eventType) {
  const consentRecord = {
    userId,
    eventType, // 'given', 'updated', 'withdrawn'
    consents,
    timestamp: new Date().toISOString(),
    source: eventType === 'given' ? 'banner' : 'settings',
    userAgent: navigator.userAgent,
    version: '1.0',
  };

  await fetch('/api/consent-records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(consentRecord),
  });
}

// Use with the ConsentManager onSave callback
<ConsentManager
  options={consentOptions}
  onSave={(settings) => {
    recordConsentEvent(userId, settings.consents, 'given');
  }}
/>`}</code></pre>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-10 mt-1.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">6</span>
            </div>
            <h3 className="text-xl font-bold">Consent Withdrawal</h3>
            <p className="text-muted-foreground mt-2">
              Data subjects must be able to withdraw their consent as easily as they gave it. The NDPR Toolkit provides
              components and utilities for handling consent withdrawal.
            </p>
            <div className="mt-4 bg-card border border-border rounded-xl p-4">
              <h4 className="font-medium mb-2">Implementation Tip</h4>
              <p className="text-sm text-muted-foreground">
                When a user withdraws consent, you must stop processing their data for the purposes they&apos;ve withdrawn consent for.
                This may include deleting data or disabling certain features. Make sure your application architecture supports
                this granular control.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="enforcing-consent" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Enforcing Consent</h2>
        <p className="mb-4">
          Recording a choice does not stop a tracker. Wrap anything that needs consent in <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">ConsentGate</code>, and
          load third-party scripts with <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">ConsentScript</code>. Both deny by default: on the server, before a choice
          is made, and until a save has succeeded.
        </p>
        <pre className="bg-card border border-border text-foreground p-4 rounded-xl overflow-x-auto mb-4"><code>{`import { ConsentGate, ConsentScript } from '@tantainnovative/ndpr-toolkit/consent';

<ConsentScript
  category="analytics"
  src="https://analytics.example.com/script.js"
  onWithdraw={() => window.location.reload()}
/>

<ConsentGate category="marketing" fallback={<p>Allow marketing cookies to watch.</p>}>
  <iframe src="https://www.youtube.com/embed/VIDEO_ID" title="Product demo" />
</ConsentGate>`}</code></pre>
        <ul className="list-disc pl-6 mb-4 space-y-2">
          <li>
            <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">category</code> is the <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">id</code> of a consent option. Pass an array to require several.
          </li>
          <li>
            <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">NDPRConsent</code>, <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">useConsent</code>, and a <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">ConsentBanner</code> that manages its own storage update the gate for you. If you persist
            consent yourself, for example with <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">ConsentManager</code> or <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">{'manageStorage={false}'}</code>, call <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">publishConsent(settings)</code> after loading it and after
            saving it. Until you do, a withdrawal made there does not reach the gate.
          </li>
          <li>
            Removing a script tag does not undo what the script already did. Use <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">onWithdraw</code> to clear its
            cookies or reload the page.
          </li>
          <li>
            For Google tags, add <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">{"<GoogleConsentMode />"}</code>. It maps <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">analytics</code>, <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">marketing</code> and <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">preferences</code> to Google&apos;s
            Consent Mode v2 types; pass <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">mapping</code> if your categories differ. Make your usual gtag config calls as
            normal. If a Google tag loads before consent, put <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">googleConsentDefaultSnippet()</code> in an inline script above it so it starts
            denied.
          </li>
          <li>
            Outside React, use <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">hasPublishedConsent(category)</code> and <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">subscribeToConsent(listener)</code> from <code className="bg-card border border-border px-1.5 py-0.5 rounded text-sm">/core</code>.
          </li>
        </ul>
      </section>

      <section id="complete-implementation" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Complete Implementation Example</h2>
        <p className="mb-4">
          Here&apos;s a complete example of how to implement a consent management system using the NDPR Toolkit:
        </p>
        <div className="bg-card border border-border rounded-xl p-4 overflow-x-auto">
          <pre className="text-foreground text-sm"><code>{`import { useEffect } from 'react';
import {
  ConsentBanner,
  ConsentManager,
  useConsent,
} from '@tantainnovative/ndpr-toolkit';
import { localStorageAdapter } from '@tantainnovative/ndpr-toolkit/adapters';

// Define consent options once, outside components
const consentOptions = [
  {
    id: 'necessary',
    label: 'Necessary Cookies',
    description: 'These cookies are essential for the website to function properly.',
    required: true,
    purpose: 'Core website functionality',
  },
  {
    id: 'analytics',
    label: 'Analytics Cookies',
    description: 'These cookies help us understand how visitors interact with our website.',
    required: false,
    purpose: 'Usage analytics',
  },
  {
    id: 'marketing',
    label: 'Marketing Cookies',
    description: 'These cookies are used to track visitors across websites.',
    required: false,
    purpose: 'Marketing and advertising',
  },
];

// Main application with consent management
function App() {
  // v3 approach (recommended): use an adapter for storage
  const consent = useConsent({
    options: consentOptions,
    adapter: localStorageAdapter('my-app-consent'),
  });

  // v2 approach (deprecated, still works):
  // const consent = useConsent({
  //   options: consentOptions,
  //   storageOptions: { storageKey: 'my-app-consent' },
  // });

  return (
    <div>
      <header>
        <h1>My NDPA-Compliant Website</h1>
      </header>

      <main>
        <HomePage consent={consent} />
      </main>

      {/* Consent banner appears automatically for new visitors */}
      {consent.shouldShowBanner && (
        <ConsentBanner
          options={consentOptions}
          onSave={(settings) => consent.updateConsent(settings.consents)}
          position="bottom"
        />
      )}
    </div>
  );
}

// Example component that uses consent
function HomePage({ consent }) {
  const { hasConsent } = consent;

  useEffect(() => {
    if (hasConsent('analytics')) {
      console.log('Initializing analytics...');
    }
  }, [hasConsent]);

  useEffect(() => {
    if (hasConsent('marketing')) {
      console.log('Initializing marketing tools...');
    }
  }, [hasConsent]);

  return (
    <div>
      <h2>Welcome to our website</h2>
    </div>
  );
}`}</code></pre>
        </div>
      </section>

      <section id="best-practices" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Best Practices</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">No Pre-checked Boxes</h3>
            <p className="text-muted-foreground text-sm">
              Never use pre-checked boxes for optional consent options. The NDPA 2023 requires that consent be given through
              a clear affirmative action, and pre-checked boxes do not meet this requirement.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">Clear Language</h3>
            <p className="text-muted-foreground text-sm">
              Use clear, plain language to explain what data you&apos;re collecting, why you&apos;re collecting it, and how it will be used.
              Avoid legal jargon that may confuse users.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">Granular Consent</h3>
            <p className="text-muted-foreground text-sm">
              Provide granular consent options for different types of processing. Do not bundle multiple purposes into a single
              consent option. This allows users to consent to some types of processing but not others.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">Easy Withdrawal</h3>
            <p className="text-muted-foreground text-sm">
              Make it as easy to withdraw consent as it is to give it. Provide a clear, accessible way for users to
              update their consent preferences at any time.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">Record Keeping</h3>
            <p className="text-muted-foreground text-sm">
              Maintain detailed records of consent, including when and how consent was given or withdrawn. This is essential
              for demonstrating compliance with the NDPA 2023.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">Regular Review</h3>
            <p className="text-muted-foreground text-sm">
              Regularly review and update your consent mechanisms to ensure they remain compliant with the NDPA 2023 and
              effective for your users. Consider conducting user testing to ensure your consent mechanisms are clear and usable.
            </p>
          </div>
        </div>
      </section>

      <section id="common-pitfalls" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Common Pitfalls to Avoid</h2>
        <ul className="list-disc pl-6 space-y-2 text-foreground">
          <li>
            <strong>Cookie Walls:</strong> Blocking access to your website unless users accept all cookies is generally not
            considered valid consent under the NDPA 2023, as it doesn&apos;t give users a genuine choice.
          </li>
          <li>
            <strong>Bundling Consent:</strong> Requiring users to consent to multiple unrelated purposes as a package deal
            is not compliant with the NDPA 2023&apos;s requirement for specific consent.
          </li>
          <li>
            <strong>Ignoring Consent:</strong> Loading tracking scripts or cookies before obtaining consent is a common
            mistake that violates the NDPA 2023&apos;s requirement for valid consent.
          </li>
          <li>
            <strong>Unclear Language:</strong> Using vague or technical language that users may not understand undermines
            the &apos;informed&apos; aspect of valid consent.
          </li>
          <li>
            <strong>Difficult Withdrawal:</strong> Making it difficult for users to withdraw consent, such as by hiding
            the option in a complex settings menu, is not compliant with the NDPA 2023&apos;s requirement for withdrawable consent.
          </li>
          <li>
            <strong>Inadequate Records:</strong> Failing to maintain adequate records of consent can make it difficult to
            demonstrate compliance with the NDPA 2023&apos;s requirement for record-keeping.
          </li>
        </ul>
      </section>

      <section id="resources" className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Additional Resources</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-medium text-foreground mb-2">NDPA 2023 Official Text</h3>
            <p className="text-muted-foreground text-sm mb-3">
              Official text of the Nigeria Data Protection Act 2023, including consent requirements.
            </p>
            <a
              href="https://ndpc.gov.ng/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-border bg-card text-foreground hover:bg-primary/10 transition-colors"
            >
              View Act
            </a>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-medium text-foreground mb-2">Consent Component Documentation</h3>
            <p className="text-muted-foreground text-sm mb-3">
              Technical documentation for the Consent Management components.
            </p>
            <Link
              href="/docs/components/consent-management"
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-border bg-card text-foreground hover:bg-primary/10 transition-colors"
            >
              View Documentation
            </Link>
          </div>
        </div>
      </section>
    </DocLayout>
  );
}
