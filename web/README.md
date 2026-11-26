# grythyttan.online

Landningssidan för Nexus Grythyttan (ORDER W1). En egen Cloudflare Worker med statiska filer, `grythyttan-online`, skild från spelet i `frontend/`. (Godkänt som Pages-projekt; wrangler 4.168 skapar inte längre nya Pages-projekt utan lämnar över till Workers, så det blev Workers — samma sökvägar, se `wrangler.jsonc`.) Ren HTML, CSS och JS, inga beroenden utöver Node 18+.

## Var saker ligger

| Fil / mapp | Innehåll |
|---|---|
| `content/landing.sv.json`, `content/landing.en.json` | All text på sidan. Samma nycklar i båda; bygget stoppar om en saknas. Ren text, ingen HTML. |
| `site.config.json` | `siteUrl` och `contactEmail` (tom = kontaktlänkarna döljs). |
| `src/` | Sidmallarna. `data-t="nyckel"` fylls med text, `data-t-attr="attribut:nyckel"` fyller attribut. |
| `static/` | Kopieras oförändrat: CSS, JS, teckensnitt (OFL), filmen, affischbilden, favicon. |
| `worker/index.js` | Workerns kod: filmen med Range/206 (statiska filer svarar inte på Range, så Safari/iOS kan inte spela eller spola), och `/api/*` (W1-C, W1-D). Allt annat går direkt till de statiska filerna. |
| `wrangler.jsonc` | Workerns inställningar. |
| `build.mjs` | Bygger till `dist/` och skriver `dist/_headers` (CSP, cache). |
| `dist/` | Bygget. Committas inte. |

## Ändra texter

1. Ändra i `content/landing.sv.json` och `content/landing.en.json`.
2. `node web/build.mjs` (från repots rot) — eller `npm run build` i `web/`.
3. Titta lokalt: `npm run preview` i `web/` och öppna <http://localhost:8788>. Pythons server sätter inte `_headers`, så CSP prövas först på Cloudflare.
4. Driftsätt (nedan).

Språket: svenska om webbläsaren har svenska bland sina språk, annars engelska. Växlaren (SV/EN) går före och sparas i webbläsaren. Utan JavaScript visas sidan på svenska.

## Driftsätta

```bash
cd web
node build.mjs
npx wrangler@4 deploy
```

Kräver `npx wrangler@4 login` en gång. Förhandsadressen är `https://grythyttan-online.4sqf4sj2rr.workers.dev`. Ingen automatisk deploy vid push.

Egen domän, när zonen ligger i Cloudflare: `Workers & Pages → grythyttan-online → Settings → Domains & Routes → Add → Custom domain` → `grythyttan.online`, och igen för `www.grythyttan.online`. Cloudflare lägger själv in DNS-posterna och certifikatet.

## Anmälan (W1-C)

Formuläret postar till `POST /api/notify` i `worker/index.js`, som anropar Brevos `/v3/contacts/doubleOptinConfirmation`.

- **Konfiguration** i `wrangler.jsonc` under `vars`: `BREVO_LIST_ID` (47), `BREVO_TEMPLATE_ID_SV` (44), `BREVO_TEMPLATE_ID_EN` (45). Mallen väljs efter språket. Är de tomma svarar formuläret med ett vänligt fel. Ändra, kör `npx wrangler@4 deploy`.
- **API-nyckeln** är en hemlighet: `npx wrangler@4 secret put BREVO_API_KEY`. Den står aldrig i repot, i klienten eller i loggen.
- **Attribut i Brevo**, alla text: `NEXUS_ROLL` (Student, Lärare, Alumn, Branschen, Forskare, Annan; utelämnas om ingen roll valts), `NEXUS_SPRAK` (sv, en), `NEXUS_INTRESSE` (kommaseparerat i fast ordning, t.ex. `notis, forskning`).
- **Bekräftelselänken** (`redirectionUrl`) går till `/tack` (engelska: `/tack?lang=en`) på samma sajt som formuläret.
- **Robotar:** honungsfältet `website` (en robot får samma besked men inget skickas), samma ursprung, högst 5 anmälningar per IP och timme (KV `RATE_LIMIT`, IP som hash, raderas efter en timme).
- **Besked:** samma neutrala "Kolla din inkorg och bekräfta" oavsett om adressen redan finns.

## Flytta zonen till Cloudflare (Namecheap → Cloudflare)

Gör i den här ordningen, så att e-posten inte tappas.

1. **Skriv upp vidarebefordringarna först.** Namecheap → Domain List → grythyttan.online → *Manage* → fliken *Advanced DNS* (eller *Email Forwarding*): anteckna varje alias och vart det går (t.ex. `info@ → …@gmail.com`). De försvinner när namnservrarna byts.
2. **Lägg till domänen i Cloudflare.** Dashboard → *Add a domain* → `grythyttan.online` → Free-planen. Cloudflare läser in befintliga poster; ta bort parkeringsposterna (`A @ 162.255.119.46`, `CNAME www parkingpage.namecheap.com`) och Namecheaps `MX eforward*` och SPF-`TXT`, de ersätts nedan.
3. **Byt namnservrar hos Namecheap.** Domain List → *Manage* → *Nameservers* → *Custom DNS* → klistra in de två namnservrarna Cloudflare visar (t.ex. `xxx.ns.cloudflare.com`) → spara. Brukar slå igenom inom en timme, ibland upp till 24.
4. **Vänta på "Active"** i Cloudflare (mejl kommer). Kontroll: `dig +short NS grythyttan.online`.
5. **Email Routing.** Cloudflare → grythyttan.online → *Email* → *Email Routing* → *Get started*. Lägg till varje måladress från steg 1 under *Destination addresses* (Cloudflare skickar ett verifieringsmejl till var och en — klicka på länken). Skapa sedan en *Routing rule* per alias från steg 1. Låt Cloudflare lägga in sina MX- och SPF-poster (*Add records and enable*).
6. **Provskicka** till varje alias från en annan adress.
7. **Koppla sajten** (se Egen domän ovan).
8. **Brevo-avsändare** (W1-C): om utskicken ska gå från en adress på domänen — Brevo → *Senders, domains* → lägg till `grythyttan.online` och lägg in Brevos DKIM-/DMARC-poster i Cloudflare-DNS. Email Routing tar bara emot; Brevo skickar.
