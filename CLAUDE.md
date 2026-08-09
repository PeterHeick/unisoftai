# Unisoft AI — websiden (kunde-repo)

Marketing-webside for Unisoft AI (unisoft.dk). Dette repo er **kundens ejendom** i CoreFlow-arkitekturen — her bor webside og knowledge base-indhold. Selve CoreFlow-produktet (functions, dashboard, widget-kilde) bor i `~/Projects/coreflow`.

# Claude Code Guidelines

## Core Principles
- **No Silent Assumptions:** Never guess. If requirements, API contracts, or types are ambiguous, stop and ask for clarification.
- **Simplicity First (KISS):** Avoid over-engineering, unnecessary abstractions, or tactical refactoring. Implement the most direct, standard, and robust solution.
- **Surgical Changes:** Modify only the code necessary to fulfill the request. Do not rewrite surrounding code or alter style unless explicitly instructed.
- **Explicit Verification:** Validate changes via testing or execution before declaring a task complete.

## Rollefordeling i systemkomplekset

| Sted | Rolle |
|------|-------|
| `~/Projects/coreflow/` | Produktet (kilde til alt CoreFlow-kode, inkl. widget) |
| `~/Projects/coreflow/customers/unisoftai/` | Deployment-konfig (hvad CoreFlow skal vide om kunden) |
| `~/customers/unisoftai/` | Genereret runtime/testsystem — engangskopi, aldrig kilde |
| `~/Projects/unisoftai/` (dette repo) | Websiden + knowledge base-indhold |

## Teknologi

Statisk HTML/CSS/vanilla JS — intet framework, intet build-step. Dansk sprog. Hostes senere på Bunny.net; lokalt serveres med:

```bash
python3 -m http.server 8080 --directory ~/Projects/unisoftai
```

## Regler

1. **`chatbot.js` er en KOPI** — kilden er `coreflow/widget/chatbot.js`. Ret den ALDRIG her; ved opdatering hentes en frisk kopi fra coreflow.
2. Integrationskontrakten mod CoreFlow (widget-snippet, leads-endpoint, CORS) er beskrevet i `~/Projects/coreflow/INTEGRATION.md` — følg den, opfind ikke egne payloads.
3. Chat-endpointet kræver INTET clientId — deployment er single-tenant, backend slår selv kunden op.
4. Knowledge base: markdown-filer i `knowledge/` uploades til chatbotten via admin-dashboardet (Knowledge-siden) eller `POST /v1/ai-core/doc-ingestor`. Filerne her er kilden; det der ligger i databasen er en kopi.

## Lokal test mod testsystemet

Backend er testsystemet i `~/customers/unisoftai` (startes/geninstalleres KUN med `bash ~/Projects/coreflow/scripts/test-customer.sh --fresh`). Endpoints:
- Chat: `https://local.functions.local.nhost.run/v1/chat`
- Leads: `https://local.functions.local.nhost.run/v1/leads`

NB: Efter `--fresh` skal AI-API-nøglen (Gemini) gentastes i admin-dashboardet før chatbotten svarer, og knowledge-filerne skal re-uploades.
