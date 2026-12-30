# When NOT to use this toolkit — a plain-language guide for DPOs

This page is for data protection officers, counsel, and other non-engineers deciding whether this toolkit fits their organisation. It takes about two minutes to read. Engineers can find the technical version in the README's "When NOT to use this toolkit" section.

## What this toolkit is

The NDPA Toolkit is a set of ready-made building blocks that a development team adds to a website or app to handle everyday Nigeria Data Protection Act (NDPA) 2023 tasks: asking for and recording consent, receiving data-subject requests, reporting breaches, keeping processing records (RoPA), and similar duties.

It was built for the NDPA from the start. The deadlines, section references, and checks follow Nigerian law and NDPC guidance. It is **not** a GDPR product with Nigerian labels pasted on, and it does not pretend to be one.

## Who this is for

- Nigerian organisations whose website or app is built with **React** (the toolkit's screens and forms are React components), or whose team can use its server-side checks from a Node.js backend.
- Teams that need more than a cookie banner — for example consent records plus a data-subject request portal, breach reporting, or processing records in one place.
- DPOs who want their developers to start from components that already reflect NDPA duties, instead of building each form and deadline from scratch.

## Who should use something else

- **Your product is not built with React** (for example Vue, Svelte, or Angular) and you need ready-made screens. The server-side checks can still be used from Node.js, but there are no non-React screens.
- **You only need a cookie banner.** A dedicated consent product (such as Iubenda, OneTrust, Cookiebot, or Osano) will fit better and connect to advertising consent frameworks. This toolkit can show a banner alone, but you would be carrying features you do not use.
- **Your main legal regime is the GDPR, CCPA, or another non-Nigerian law**, and you do not operate under the NDPA. The checks and deadlines here are Nigerian; use a product built for your regime.
- **You need an enterprise consent-management platform** — marketing-team dashboards, regional exports, a vendor support contract (SLA), and formal audit trails as a managed service. That is a different kind of product; this is an open-source library your own team runs.

## One important limit

This toolkit is **implementation support, not legal advice**. It helps a team build NDPA-shaped features correctly; it does not decide whether your organisation is compliant, and it does not replace your DPO's judgement or your lawyers. Before relying on its outputs for a regulatory filing or audit evidence, verify them against current NDPC guidance.

If none of the "use something else" points apply, the toolkit is likely a good fit — share the README with your development team.
