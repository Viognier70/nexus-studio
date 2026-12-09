# ORDER 360B — Startsidan och inramningen

**Datum:** 2026-12-07
**Gren:** `order-360b`
**Status:** Startsidan utökad med sex avsnitt (vad, lär dig, så spelar du, vinst, platsen, spellägen), texten är **utkast**. Sidan Spelets regler utökad med prov och övning, medaljerna, menyraderna, avgifterna och säsongen.

---

## Vad som gjordes

### 1. Startsidan som ramar in spelet

Före "Nytt spel" visas nu en helsida med:

- **Kicker:** `Grythyttan · digital tvilling · utkast` — den tydliga utkastmärkningen står kvar tills Anders godkänner.
- **Rubrik:** `Nexus`
- **Tagline:** *En säsong i Grythyttan. Du lär dig, prövar och driver en krog på en digital tvilling av byn. Kunskapen är ditt kapital.*
- **Sex avsnitt i två spalter:**
  - *Vad spelet är* — episteme, techne, phronesis (ur konstitutionen ORDER 100)
  - *Vad du lär dig* — råvaror, dryck, matsäkerhet, ekonomi, bemötande, hållbarhet, omdöme
  - *Så spelar du* — Måltidens hus → verksamhet → kväll → bokslut
  - *Vad du kan vinna* — foodtruck → krog, rykte, portfölj
  - *Platsen* — Grythyttan, Måltidens hus, Campus
  - *Spellägen* — Spela mot byn (öppet), Kampanj (kommande), Online (kommande)
- **Knappar:** Nytt spel, Fortsätt sparat spel (om sparfil finns)

Texten ligger som utkast i `nexusStrings.ts` under `introduction.framing` och är skriven av Code utifrån konstitutionen. Anders godkänner före texten tas ur utkast.

Bild: `reports/order360b/01-startsidan-framing.png` (SV), `01b-startsidan-en.png` (EN).

### 2. Sidan Spelets regler samlar reglerna

`RulesPanel` (menyn → Spelets regler) har fått fem nya avsnitt utöver det befintliga:

- **Prov och övning** — ett provförsök per nivå och paviljong per dag; övningen ger krediter första gången.
- **Medaljerna** — öppnar menyrader, satsningar, verksamheter.
- **Menyraderna** — tre rader för vagnen, fyra för vinbaren.
- **Tillståndet och platsavgifterna** — 1 500 kr/vecka, plats per kväll.
- **Säsongen** — åtta veckor från midsommar till kräftskiva, söndagar stängda.

Regelkortet dag 1 (`rules-card`) är oförändrat — bara **sidan** i menyn fick de nya sektionerna, så dag 1-kortet förblir kort.

### 3. Utkastmarkeringen syns tydligt

"utkast" står i kickern på startsidan (`.business-name-draft`). Alla framing-strängar ligger i `nexusStrings.ts` under `introduction.framing` och ändras på ett ställe när Anders godkänt.

---

## Filer

- `src/strategic/business/NameEntryOverlay.tsx` — ny ramningsvy på start-screen
- `src/strategic/business/name-entry.css` — `.business-name-card--framing`, `.business-name-sections`, `.business-name-modes`, responsiv
- `src/content/nexusStrings.ts` — `introduction.framing.*`, `rules.examsHeading`/`examsOnePerDay`/`examsCreditsOnce`/`medalsHeading`/`medalsBody`/`menuHeading`/`menuBody`/`feesHeading`/`feesBody`/`seasonHeading`/`seasonBody`
- `src/strategic/ui/RulesPanel.tsx` — fem nya rubriker i menysidan
- `scripts/order360b-snap.mjs` — Playwright-script som sparar startsidan
- `reports/order360b/01-startsidan-framing.png` — svensk vy

## Vad som inte är gjort

- **Anders godkännande av texten** — all text är utkast i väntan på godkännande. Byt bort `draftLabel` (eller tysta den) när texten är godkänd.
- **Faktakoll:** jag skriver att Campus Grythyttan lär ut sedan 1993 — jag tog det ur allmän kännedom; kolla det före publicering.
- **Språkbyte** — knappen för att byta språk ligger redan i meny (Språk), så ingen förändring här.

---

## Verifiering

- `npm run typecheck` grön.
- Hela testsviten grön (258 passed, 18 skipped).
- Startsidan renderas: bild `01-startsidan-framing.png`.
