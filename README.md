# Mesa de Suporte — bilingual IT support assistant

**Live demo:** https://luisritton.github.io/bilingual-it-support-assistant/

A one-page React + TypeScript demo of an IT helpdesk assistant that answers
common support questions in **Portuguese and English**, and — when it cannot
resolve a question — automatically triages it into a ticket (category,
urgency, ready-to-paste summary).

Built by **Luis Ritton** ([@Luisritton](https://github.com/Luisritton)), IT
Coordinator at a city hall in Brazil, English C2 (EF SET 81/100), software
engineering student. This project is **AI-assisted**, like my other projects:
I define the problem and rules, review, run and test before trusting output.
I am not a professional software developer and this is not production code —
it is a working demo of support + automation.

## Problem

Helpdesks answer the same questions every day (printer, password, Wi-Fi,
formatting…) in two languages, and unresolved requests arrive as vague
messages with no category or urgency. First-line answers should be instant,
and what reaches a human should already be triaged.

## What it does

- Chat UI with PT/EN toggle and a ranked list of the most common questions
- Knowledge base of **31 bilingual answers** across Windows, formatting,
  network, printer, access/password, email and hardware (`src/kb.ts`)
- Accent-insensitive keyword matching (`src/engine.ts`)
- Fallback triage: category + urgency guess + ticket summary with copy button
- **17 Vitest tests** covering matching, triage and i18n (`npm test`)

## AI Connect integration — honest status

[TensorPass AI Connect](https://github.com/tensorpass/aiconnect) adds an AI
chat to a website that answers on each visitor's own ChatGPT/Claude/Gemini
plan (via the AI Wallet extension/app); the site holds no provider key. It
needs a **TensorPass site key** for the domain:

```bash
npx @tensorpass/aiconnect site-key your-domain
```

then one script tag and one element:

```html
<script src="https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1/dist/aiconnect-elements.js"
  data-site-key="tpk_..." defer></script>
<aiconnect-chat variant="popup"
  system="You are a bilingual IT support assistant. Answer in the user's language."></aiconnect-chat>
```

This demo was built **without a site key/account**, so it does not fake that
integration. It runs a local knowledge engine behind a clean adapter
(`src/aiconnect.ts`): set `VITE_AICONNECT_SITE_KEY` (see `.env.example`) and
render `<aiconnect-chat>` in place of the local chat to swap in the real
thing. The local engine stays useful as the offline/no-wallet fallback and
as the triage layer.

## Run it

```bash
npm install
npm run dev     # local demo
npm test        # 17 tests
npm run build   # production build
```

## Limitations

- Keyword matching, not semantic search — paraphrases can miss and fall back
  to triage (by design: a wrong answer is worse than a triaged ticket).
- Knowledge base is generic helpdesk content, not connected to any real
  ticketing system; the summary is copy-paste, not an API call.
- No auth, no persistence, no analytics.
- AI Connect path is documented but untested without a site key.

## What I learned

Designing the fallback first: in support, the quality of the ticket you hand
to a human matters as much as the answer you give the user.
