# Unisoft AI — websiden

Marketing-webside for [Unisoft AI](https://unisoft.dk). Statisk HTML/CSS/vanilla JS — intet framework, intet build-step. Dansk sprog.

Sælger den 4-ugers **Automations-Sprint** (CoreFlow: AI-chatbot + mailbot + SEO-analyse, nøglefærdig, fast pris) til danske klinikker og webshops. Siden har en indbygget chatbot (widget-kopi fra CoreFlow-produktet) drevet af indholdet i `knowledge/`.

## Struktur

```
index.html          Forside (hero → problem → løsning → pris → om → CTA)
proces.html          "Sådan foregår det" — sprinten uge for uge + garantier
om.html               Founder-historie
privatliv.html        Privatlivspolitik (inkl. chatbot-databehandling)
style.css             Fælles styling for alle sider
main.js               Sidespecifik JS (formular, interaktion)
chatbot.js            Chat-widget — KOPI, se note nedenfor
assets/               Billeder/logo
knowledge/            Markdown-kilder til chatbottens vidensbase
upload-knowledge.sh   Uploader knowledge/*.md til doc-ingestor
```

## Vigtige regler

- **`chatbot.js` er en kopi.** Kilden er `coreflow/widget/chatbot.js`. Ret den ALDRIG her — hent en frisk kopi fra CoreFlow ved opdatering.
- **`knowledge/*.md` er kilden** til chatbottens viden. Det der ligger i databasen er en kopi. Efter ændringer her, kør `upload-knowledge.sh` for at synce.
- Integrationskontrakten mod CoreFlow-backend (widget-snippet, leads-endpoint, CORS) er beskrevet i CoreFlow-repoets `INTEGRATION.md` — følg den.
- Chat-endpointet kræver intet `clientId` — single-tenant deployment, backend slår selv kunden op.

Se `CLAUDE.md` for fuld kontekst om rollefordeling i systemkomplekset og lokal test mod backend.

## Kør lokalt

```bash
python3 -m http.server 8080 --directory .
```

Åbn `http://localhost:8080`.

## Upload knowledge base

Efter ændringer i `knowledge/*.md`, upload til chatbottens vidensbase (kræver kørende testsystem og AI-nøgle tastet i admin-dashboard):

```bash
./upload-knowledge.sh
```

## Hosting

Deployes til [Bunny.net](https://bunny.net).
