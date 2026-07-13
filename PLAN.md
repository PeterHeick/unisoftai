# PLAN: Ny professionel webside + knowledge base for Unisoft AI

**Handoff-brief.** Alle beslutninger her er allerede truffet i interview med Peter (juli 2026) — spørg ikke om dem igen. Opgaven er ren eksekvering: nyt design, ny tekst, knowledge base-indhold.

## Opgaven

Byg en professionel dansk B2B-webside der sælger Unisoft AI's ydelser, plus 6 knowledge base-dokumenter til den indbyggede chatbot. De nuværende `index.html`/`style.css` er en midlertidig test-template — de skal ERSTATTES helt. `chatbot.js` er en kopi af produktets widget og må ikke ændres.

Brug **frontend-design skill** til designet. Peter er stærk teknisk men dårlig til salg/salgsmateriale — teksten skal bære salget og er mindst lige så vigtig som designet.

## Beslutninger (truffet — følg dem)

1. **Positionering:** Forsiden sælger ÉN ting: den 4-ugers Automations-Sprint (CoreFlow: AI-chatbot + mailbot + SEO-analyse, nøglefærdig, fast pris). "Generel automatisering/skræddersyet udvikling" nævnes kun kort som sekundær ydelse.
2. **Pris — fuld transparens:** 30.000 kr. + moms, fast pris. 50% ved start, 50% ved godkendt accepttest. Kunden ejer selv alle cloud-konti og betaler licenser direkte — 0 kr. løbende til Unisoft. Ingen abonnement.
3. **Om-sektion:** Peter Heick med navn, foto og founder-historie — men holdt GENERELT: 40+ års programmering og systemudvikling, dansk udvikler, har arbejdet med AI-assisteret udvikling siden ChatGPT kom (november 2022). Ingen specifikke karrieredetaljer/CV-punkter. Foto: Peter leverer en fil — brug en pæn pladsholder indtil da og markér det som åben opgave.
4. **Primær CTA:** "Få et gratis teknisk sundhedstjek" — formular med hjemmeside-URL + email, POST til leads-endpointet (se Integration nedenfor). Inline success/fejl-besked. Kort GDPR-samtykketekst ved formularen.
5. **Domæne/kontakt:** unisoft.dk. Kontakt-email: kontakt@unisoft.dk (Peter opretter adressen før go-live — åben opgave). Ingen CVR, intet telefonnummer på siden (findes ikke endnu).
6. **Struktur — 4 sider:** `index.html` (landing: hero → problem → løsning/3 moduler → sådan virker det → pris → om → CTA → footer), `proces.html` ("Sådan foregår det": sprinten uge for uge + de tre garantier), `om.html` (founder-historie), `privatliv.html` (privatlivspolitik inkl. chatbot-databehandling — obligatorisk, siden sælger GDPR/EU-suverænitet).
7. **Design:** Helt nyt, distinkt, seriøst dansk B2B-udtryk. Statisk HTML/CSS, responsivt, semantisk HTML, dansk sprog. Chat-widgetten (`chatbot.js` + config-snippet) skal med på ALLE sider.
8. **Ingen opdigtede kundecases eller testimonials.** Tyngde skabes via konkrethed: proces, garantier, pris, dogfooding.

## Salgsargumenter (fra coreflows forretningsdokumenter — brug dem aktivt)

- **Konkret udbytte, ikke AI-buzz:** "Frigiv 10+ administrative timer om ugen."
- **Fast pris vs. bureauer:** bureauer tager 100.000+ kr. og timeafregning; Unisoft: 30.000 kr. fast, færdigt.
- **EU-suverænitet:** Nhost (EU-hosted backend), Bunny.net (slovensk CDN), Mistral AI (fransk) — GDPR/Schrems II-sikkert, ingen amerikansk vendor lock-in. Data bliver i Europa.
- **Bygget af en rigtig udvikler:** strict TypeScript og deterministisk logik — ikke et no-code/Make.com/Zapier-bureau. 40+ års erfaring.
- **Garantier (tillidsskabere — vær ærlig om dem):**
  - Lukket accepttest: 10 forhåndsaftalte testscenarier, korrekt svar i 3 kørsler i træk = leveret.
  - Managed Cloud Only: alt kører hos etablerede cloud-udbydere — går tjenesten ned, er det udbyderens SLA.
  - 14 dages teknisk garanti efter aflevering.
  - Ærlighed om at AI er probabilistisk — usikre henvendelser flages til mennesket, botten gætter ikke om penge/booking.
- **Dogfooding:** "Chatbotten i hjørnet af denne side ER produktet — prøv den."
- **Målgruppe:** klinikker, behandlere, lokale håndværkere, mindre webshops — etablerede virksomheder med webtrafik og administrative flaskehalse.

## Integration mod CoreFlow (kontrakt — se også ~/Projects/coreflow/INTEGRATION.md)

- **Chat-widget på alle sider:**
  ```html
  <script>
    window.CoreFlowConfig = { endpoint: "https://local.functions.local.nhost.run/v1/chat" };
  </script>
  <script src="chatbot.js"></script>
  ```
  (Produktions-endpoint skiftes ved go-live. Intet clientId — single-tenant.)
- **Lead-formular:** `POST https://local.functions.local.nhost.run/v1/leads` med JSON `{ "websiteUrl": "...", "email": "..." }` → `200 { "ok": true }`. Valideringsfejl → 400 med `{ "ok": false, "error": "..." }`.

## Knowledge base — 6 filer i `knowledge/`

Skriv til RAG: korte selvbærende afsnit, gerne spørgsmål-svar-form, ingen krydshenvisninger der kræver kontekst. Chatbotten skal kunne svare kunder ud fra dem alene. Booking/kontakt-ønsker skal botten henvise til formular/email (backend flager selv til menneske).

1. `ydelser.md` — hvad Unisoft AI leverer (sprinten, de tre moduler, sekundært: skræddersyet automatisering).
2. `priser.md` — pris, betalingsmodel, hvad der er inkluderet, hvad kunden selv betaler (cloud/API-licenser).
3. `proces.md` — sprintens forløb uge for uge, accepttesten, hvad kunden skal levere.
4. `teknologi-eu.md` — EU-suverænitet, GDPR, hvor data bor, teknologistack i ikke-tekniske termer.
5. `om-os.md` — virksomheden og Peter (samme generelle niveau som websiden).
6. `faq.md` — inkl. indvendinger: "Hvad hvis AI'en svarer forkert?", "Hvad sker der efter de 14 dage?", "Hvorfor ikke bare Zapier/Make?", "Kan I integrere med mit bookingsystem?", "Hvor lang tid tager det?".

Genbrug brugbart indhold fra `~/Projects/coreflow/documents/knowledge-base-unisoft-ai.md` (u-refereret, må gerne kannibaliseres) samt `Ydelseskatalog.md`, `Prisstruktur.md`, `Virksomhedsbeskrivelse.md` sammesteds.

## Verifikation

1. Servér: `python3 -m http.server 8080 --directory ~/Projects/unisoftai` (testsystemet skal køre; ellers `bash ~/Projects/coreflow/scripts/test-customer.sh --fresh` + gentast Gemini-nøgle i dashboardet).
2. Alle 4 sider renderer responsivt (test med webapp-testing/Playwright), logo og navigation virker.
3. Lead-formular: udfyld → 200, success-besked; tjek række i DB: `docker exec unisoftai-postgres-1 psql -U postgres -d local -c "SELECT * FROM leads;"`.
4. Chatbot åbner og svarer (SSE) på alle sider.
5. Upload de 6 knowledge-filer via dashboardets Knowledge-side, stil chatbotten 3-4 spørgsmål (pris, proces, GDPR, indvending) og verificér fornuftige svar.

## Åbne opgaver til Peter (bloker ikke på dem)

- Oprette kontakt@unisoft.dk før go-live.
- Levere fotofil til om-siden.
- Pege unisoft.dk på hosting (Bunny-deploy er out of scope for denne opgave).
