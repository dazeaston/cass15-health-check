# CASS 15 Safeguarding Health Check

A browser-only self-assessment for payments and e-money firms that are already subject to CASS 15 (in force since 7 May 2026). It asks whether current safeguarding practice meets the rules, then shows an overall level, an area summary, and practical next steps.

The result is one of four levels: Ready, Nearly ready, Gaps to close, or Urgent attention. A health score shows how far the answers sit from a fully met check. Questions that do not apply to the firm are left out.

This is a portfolio demonstration for Easton Operations. It is not a commercial product and it is not legal or regulatory advice.

## Privacy

The site is a static export. There is no backend, no API, no database, and no analytics. It does not use cookies, local storage, or session storage, and it does not load third-party scripts, fonts, or CDNs.

Your answers are held in memory in the page. They are lost if you refresh, and they are not sent anywhere. Rule links go only to the FCA Handbook, and they do not include your answers.

Security headers are set in `vercel.json`, including Content-Security-Policy, Referrer-Policy, Permissions-Policy, and X-Content-Type-Options.

## Run locally

Install dependencies, then run the tests and the app:

```bash
npm install
npm test
npm run dev
```

Open the address shown in the terminal.

To build the static site:

```bash
npm run build
```

The exported files are written to `out/`.

## Copyright

Copyright (c) Easton Operations. All rights reserved.
