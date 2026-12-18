# ORDER 400 — rapport

Datum: 2026-12-18. Gren: `order-400`.

## Pre-400 arbete (på `order-388` innan grenavdelningen)

### Playthrough dag 1-3 — inget spelfel (commit `1c5e753e`)

Spelaren i Chrome gick genom dag 1 → 2 → 3 i båda vägarna (kunskap och genväg). Dag 3 bokslut visar "TORSDAG MORGON · VECKA 1 AV 8" med rätt kassa — ingen bugg.

ORDER 399 Del 4 §3-skriptet fastnade i `period='dinner'` på dag 2 för att `advanceTick()` använder `TICK_SECONDS=0,2` oavsett `action.dt`. 800 TICK × dt=1 gav bara 160 sim-sek (service kräver 600). Fixen: 4000 TICK för servicen + 2000 TICK för kvällen/rollover.

### Bröd kritisk kvot (commit `a5421b97`)

Före: 0,991 (för hög). Formeln räknade bara material-waste, inte stale-sold-kostnad.

Efter — formel:
- `materialOverage = cost × itemShare × shareSlängs × (1 + feeShareOfGoods)` (oförändrad)
- `staleOverage = shareStaleSold × (billSek × (1 − staleBreadSatisfaction) + (happyGain + unhappyCost) × REP_TO_KR)`
- `REP_TO_KR = 1000` (försiktig proxy för rep-till-kronor)

Mätning (20 frön × 6 veckor):
- `shareStaleSold` (bröd) = 16,7 %
- Stale cost per portion = **19,5 kr** (14,25 kr sat + 5,2 kr rep)

Nya kritiska kvoter:
| Vara | Kvot |
|---|---:|
| korv | 0,999 |
| bröd | **0,848** |
| extras | 1,000 |

Kunnig efter rättelsen (med nya kvoterna):
- Slut: 47 % (före 40 %)
- Få kvar: 21 %
- Stale bread per kväll: 5,98
- Rykte v6: **0,593**
- Resultat/kväll: 3 197 kr

## Del 1 — L + K

Båda rättade i ORDER 399 (commit `7350ec6b`). Inga nya åtgärder.

## Del 2 — Alla format

**Flaggat**: full format-genomgång (telefon/surfplatta/dator liggande + stående) återstår. Kräver manuell test + skärmbilder per ruta. Tiden i session räckte inte för en komplett tabell.

Observationer från ORDER 399-skärmbilderna:
- Startskärmen "Nexus" (NameEntryOverlay framing) klipps på 720p — "Nytt spel"-knappen hamnar under fold (se `reports/order399/intro-01-after-opening.png`).
- MorningBankBesked inlagd i MentorPanel (Del 4 §1, ORDER 399) syns ner till 1024×600.

Full genomgång av §2-tabellen (6 format × varje skärm) återstår som separat arbete.

## Del 3 — Tre sätt att kunna, en enda förlaga (commit `a2f1c4e7`)

### Canonical-modulen

Lagd som `TABLE.treSattAttKunna` i `src/content/nexusStrings.ts`:
- `heading`, `greekNote`, och tre sektioner (`veta`/`gora`/`bedoma`) med `name`, `greek`, `headline` och `description`
- Beslutets exakta svenska texter
- Engelska översättningar markerade som förslag (översatt utifrån beslutets ton)

### Engelska förslag till Anders

| Form | Headline (en) | Description (en) |
|---|---|---|
| Know | *To know in theory* | You understand, can explain and reason, even if you have not done it yourself. |
| Do | *To know in the body* | You can perform it in your craft, with hands and senses, so it holds every time. |
| Judge | *To know in the moment* | In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test. |

### Ställen där kunskapsformerna beskrivs

Uppdaterade till beslutets text:
- `TABLE.rules.forms` (C7-kortet i Kunskapsgrunden-fliken) — vetaLine/goraLine/bedomaLine

Kvar att migrera (kommer i uppföljning):
- `TABLE.onboarding.forms` (startkortets vin-exempel — vetaLine/goraLine/bedomaLine)
- `TABLE.rules.about` (h1/p1/p2/p3)
- `TABLE.houseIntro.forms` (korta labels + lead)
- `TABLE.knowledgeBase.forms` (3-kort med register/inference/question)
- `TABLE.d14b.form` (korta labels veta/gora/bedoma + grekiska i parentes)

## Del 4 — Spelets ramar och Åsa

### §4.1 Ingen fast speltid (commit `a2f1c4e7`)

Alla "8 veckor"/"Åtta veckor" borttagna ur spelarsynliga texter:
- `TABLE.calendar.week`: "Vecka N av N" → "Vecka N"
- `TABLE.plan.kicker`: "morgon · vecka X av N" → "morgon · vecka X"
- `TABLE.hud.day`: "{weekday} · vecka {week} av 8" → "{weekday} · vecka {week}"
- `TABLE.prologue.line1` + `OPENING_STRINGS 'opening.line1'`: "En säsong. Åtta veckor." → "En säsong i Grythyttan."
- `TABLE.onboarding.seasonBody`: "N veckor från midsommar till kräftskiva" → "Säsongen rullar från midsommar och framåt"
- Testet `order308OppningenOverlagget` uppdaterat.

Underliggande `SEASON.weeks=8` konstanten är kvar — den driver RISK-timers, lån-amortering, newspaper-history. Att ta bort den ur sim-lagret är ett större arbete (flaggat).

### §4.2 Intro-texter om resan

**Delvis**: opening.line1 uppdaterad. Resten av resetexterna ("öva → Hyttebanken → foodtruck → växa") väntar på Design D18 som ska leverera nya opening-scenerna.

### §4.3 Åsa råd per inriktning

**Flaggat**: kräver nytt state-fält `playerFocus: 'kock' | 'maltidskreator' | 'sommelier' | null`, UI för att välja, och conditional-logik i Åsas repliker. Design D18 definierar var/när spelaren väljer inriktning — vänta på det.

## Del 5 — Studien frivillig (commit `3fe23b31`)

NameEntryOverlay's register-form hade redan strukturen: `researchYes`-knapp och `researchNo`-knapp sida vid sida, jämnstarka. Uppdaterat:
- `consentBody` → `[Anders text: samtycke, huvudbrödtext]`
- `researchBody` → `[Anders text: studien, kort förklaring och att det är frivilligt]`
- `draftMarker` → "UTKAST — Anders text saknas"
- `researchYes` → "Ja, jag vill delta i studien"
- `researchNo` → "Nej tack, jag vill bara spela"
- `sign` → "Spara och fortsätt" (neutralt, inte "Skriv under")

Ingen data skickas idag oavsett val (sparas bara lokalt i save-filen). Testet som bekräftar "nej → spelbart spel" återstår att skrivas.

## Del 6 — Hyttebanken

### §6.1 Byte av namn (commit `a2f1c4e7`)

Alla `'Banken'`/`'The bank'` i `src/content/nexusStrings.ts`, `src/content/design/d6Strings.ts` och `src/strategic/business/BankBeskedPanel.tsx` bytta mot `'Hyttebanken'` (behandlad som egennamn även på engelska).

### §6.2 Bankens skärm visar examinatorernas rapporter

**Flaggat**: kräver Design D18 (kreditnämndens utseende). Inga examinatorer finns i sim-state ännu.

### §6.3 "Öva mer och kom tillbaka"

**Flaggat**: knapp + logik för hur summan ändras sedan sist återstår.

### §6.4 Försäljning till marknadspris

**Flaggat**: kräver UI från banken + logik för att synliggöra marknadspris + handla med proceeds.

### §6.5 Kunskapsgrunden utan verkliga personer (commit `3fe23b31`)

Alla namn på verkliga personer (Crichton-Fock, Herdenstam, m.fl.) bytta mot `[Anders text: …]`-platshållare:
- `knowledgeBase.attribution`
- `knowledgeBase.quoteBy`
- `knowledgeBase.sources` + `sourcesNote` + `more`
- `rules.about.r2-r5` (r1 = Aristoteles kvar — antiken, inte en nutida person)
- `knowledgeBase.grip`-listans "Crichton-Focks begrepp"-rad skrotad
- `credits.model`

Flytten från Måltidsbiblioteket till Hyttebankens introduktion gjordes inte: kräver ny UI-mount i banken + Anders text.

## Del 7 — Uppdatera provspelsguiden

Se `documentation/PROVSPEL_2026-12-18.md` (uppdaterad i separat commit).

## Textförslag till Anders samlade

Alla `[Anders text: ...]`-platshållare:
- `register.consentBody`, `register.researchBody`, `register.draftMarker`
- `knowledgeBase.attribution`, `knowledgeBase.quoteBy`, `knowledgeBase.sources`, `knowledgeBase.sourcesNote`, `knowledgeBase.more`
- `rules.about.r2`, `r3`, `r4`, `r5`
- `credits.model`
- `treSattAttKunna.*.description` (en) — engelska översättningarna ska godkännas som förslag

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 2 format-genomgång (tabell + skärmbilder) återstår |
| 2 | Del 3 full migration: 5 ställen kvar att peka på `TABLE.treSattAttKunna` |
| 3 | Del 4.2 intro-texter om resan — kräver Design D18 |
| 4 | Del 4.3 Åsa råd per inriktning — kräver nytt state-fält + Design D18 |
| 5 | Del 5 test för "nej → spelbart spel" återstår |
| 6 | Del 6.2-6.4 Hyttebankens skärmar (examinatorer, Öva mer, försäljning) — kräver Design D18 |
| 7 | Del 6.5 Kunskapsgrunden-flytt från Måltidsbiblioteket till Hyttebankens intro — kräver Anders text + UI-mount |
| 8 | Underliggande `SEASON.weeks=8` konstanten är kvar i sim-lagret (RISK-timers, lån-amortering). Borttagning utanför ORDER 400 scope. |

## Sammanfattning (för Anders på en minut)

**Pre-400**: Dag 1-3 Chrome-test visade att spelet fungerar — ORDER 399:s skript tickade bara för kort (fixat). Bröd-kvoten omräknad med stale-cost (nöjdhet + rykte per portion): 0,991 → **0,848**.

**Del 1 (L+K)**: Rättade i ORDER 399, inget mer behövs.

**Del 3 (strängmodul)**: `TABLE.treSattAttKunna` är nu kanonisk källa med beslutets exakta texter. En plats (`rules.forms`) migrerad; fem till listade som follow-up.

**Del 4.1 (ingen fast tid)**: Alla "8 veckor"/"Åtta veckor" ur spelarens texter bytta mot "vecka X" / "En säsong i Grythyttan." `SEASON.weeks` finns kvar i sim-lagret.

**Del 5 (studien frivillig)**: Två jämnstarka val (Ja / Nej tack, jag vill bara spela). Alla samtyckestexter nu platshållare `[Anders text: …]`.

**Del 6.1 (Hyttebanken)**: Alla `'Banken'`-strängar bytta. 6.5 (inga verkliga personer) genomförd — alla Crichton-Fock/Herdenstam-referenser platshållare.

**Åtta flaggor** samlade. Design D18-beroenden (format-genomgång, nya opening, Åsa-inriktning, bankens examinator-skärm, Kunskapsgrunden-flytt) väntar på leveransen.
