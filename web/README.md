# grythyttan.online

Landningssidan för Nexus Grythyttan (ORDER W1). Eget Cloudflare Pages-projekt, `grythyttan-online`, skilt från spelet i `frontend/`. Ren HTML, CSS och JS, inga beroenden utöver Node 18+.

## Var saker ligger

| Fil / mapp | Innehåll |
|---|---|
| `content/landing.sv.json`, `content/landing.en.json` | All text på sidan. Samma nycklar i båda; bygget stoppar om en saknas. Ren text, ingen HTML. |
| `site.config.json` | `siteUrl` och `contactEmail` (tom = kontaktlänkarna döljs). |
| `src/` | Sidmallarna. `data-t="nyckel"` fylls med text, `data-t-attr="attribut:nyckel"` fyller attribut. |
| `static/` | Kopieras oförändrat: CSS, JS, teckensnitt (OFL), filmen, affischbilden, favicon. |
| `build.mjs` | Bygger till `dist/` och skriver `dist/_headers` (CSP, cache). |
| `dist/` | Bygget. Committas inte. |

## Ändra texter

1. Ändra i `content/landing.sv.json` och `content/landing.en.json`.
2. `node web/build.mjs` (från repots rot) — eller `npm run build` i `web/`.
3. Titta lokalt: `npm run preview` i `web/` och öppna <http://localhost:8788>. Pythons server sätter inte `_headers`, så CSP prövas först på Cloudflare.
4. Driftsätt (nedan).

Språket: svenska om webbläsaren har svenska bland sina språk, annars engelska. Växlaren (SV/EN) går före och sparas i webbläsaren. Utan JavaScript visas sidan på svenska.

## Driftsätta

Direktuppladdning med wrangler från den här mappen (ingen Git-koppling, ingen automatisk deploy):

```bash
cd web
node build.mjs
npx wrangler@4 pages deploy dist --project-name grythyttan-online --branch main
```

Första gången: `npx wrangler@4 login` och `npx wrangler@4 pages project create grythyttan-online --production-branch main`. Adressen blir `https://grythyttan-online.pages.dev`; en förhandsversion utan att röra produktion fås med `--branch forhand` → `https://forhand.grythyttan-online.pages.dev`.

Egen domän: `Workers & Pages → grythyttan-online → Custom domains → Set up a domain → grythyttan.online` (och `www.grythyttan.online`), när zonen ligger i Cloudflare.

## Flytta zonen till Cloudflare (Namecheap → Cloudflare)

Gör i den här ordningen, så att e-posten inte tappas.

1. **Skriv upp vidarebefordringarna först.** Namecheap → Domain List → grythyttan.online → *Manage* → fliken *Advanced DNS* (eller *Email Forwarding*): anteckna varje alias och vart det går (t.ex. `info@ → …@gmail.com`). De försvinner när namnservrarna byts.
2. **Lägg till domänen i Cloudflare.** Dashboard → *Add a domain* → `grythyttan.online` → Free-planen. Cloudflare läser in befintliga poster; ta bort parkeringsposterna (`A @ 162.255.119.46`, `CNAME www parkingpage.namecheap.com`) och Namecheaps `MX eforward*` och SPF-`TXT`, de ersätts nedan.
3. **Byt namnservrar hos Namecheap.** Domain List → *Manage* → *Nameservers* → *Custom DNS* → klistra in de två namnservrarna Cloudflare visar (t.ex. `xxx.ns.cloudflare.com`) → spara. Brukar slå igenom inom en timme, ibland upp till 24.
4. **Vänta på "Active"** i Cloudflare (mejl kommer). Kontroll: `dig +short NS grythyttan.online`.
5. **Email Routing.** Cloudflare → grythyttan.online → *Email* → *Email Routing* → *Get started*. Lägg till varje måladress från steg 1 under *Destination addresses* (Cloudflare skickar ett verifieringsmejl till var och en — klicka på länken). Skapa sedan en *Routing rule* per alias från steg 1. Låt Cloudflare lägga in sina MX- och SPF-poster (*Add records and enable*).
6. **Provskicka** till varje alias från en annan adress.
7. **Koppla sajten** (se Egen domän ovan). Cloudflare lägger själv in CNAME för `grythyttan.online` och `www`.
8. **Brevo-avsändare** (W1-C): om utskicken ska gå från en adress på domänen — Brevo → *Senders, domains* → lägg till `grythyttan.online` och lägg in Brevos DKIM-/DMARC-poster i Cloudflare-DNS. Email Routing tar bara emot; Brevo skickar.
