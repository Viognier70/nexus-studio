# ORDER 413 Rapport — Beslut om de fyra flaggorna i ORDER 412

**Datum:** 2026-12-28
**Gren:** `order-409` (ska INTE slås ihop med `main` per briefens instruktion)
**Brief:** ORDER 413 (Anders 2026-12-28) i chatt — fyra beslut:
1. Koppla D18Inledning + D18Hyttebanken till spelflödet, ta bort FÖRSLAG.
2. Prestanda: minst 30 fps i byn, kvällen, jordgloben.
3. De 18 röda testerna: rätta eller radera, flytta harness till test:harness.
4. Lägg in Australiens GI-data (Wine Australia, CC BY 4.0).

---

## Punkt 1 — D18Inledning + D18Hyttebanken i spelflödet

### Ändringar i `src/strategic/StrategicApp.tsx`

- **OpeningSequence ersatt av D18Inledning** (rad 153):
  `{opening && <D18Inledning onDone={() => onOpeningDone?.()} onSkip={() => onOpeningDone?.()} />}`
  D18Inledning spelar nu spelets riktiga startsekvens (fem steg: Åsa över
  Grythyttan, Måltidens hus, Tre sätt att kunna, Hyttebanken, Vägen).
- **BankDialog ersatt av D18Hyttebanken** (rad 599):
  `{bankOpen && <D18Hyttebanken onClose={() => setBankOpen(false)} />}`
  Samma `bankOpen`-state så alla ingångar (NoBusinessBox, MorningBankBesked,
  FirstEveningPrepGate, `__nxOpenBank`-hook) landar i D18.
- **FirstEveningPrepGate.onOpenBank** ändrad från `setD18Demo('bank')` till
  `openOnly(() => setBankOpen(true))` så prep-nav-bank följer samma kanal.
- **Imports av OpeningSequence och BankDialog borttagna** — kommentarer kvar
  om att komponenterna står kvar i källan tills tester städas i ORDER 414.
- **Dev-hookarna `__nxShowD18` och `__nxOpenBank`** finns kvar så shots-script
  fortfarande kan öppna D18-vyerna direkt utan att starta ett nytt spel.

### Ändring i `src/strategic/business/D18Hyttebanken.tsx`

- **"FÖRSLAG"-märket borttaget** (rad 94–96 i original): den gul-ringade
  "Förslag"-badgen på första bank-sidan är borta nu när D18Hyttebanken är
  den riktiga bankvyn, inte en förhandsvisning. Strängnyckeln `d18.bank.proposal`
  i `nexusStrings.ts` står kvar men används inte längre.

### Ändring i `src/strategic/business/forbered.css`

Prep-overlayns nav-knappar ("Till Måltidens hus", "Till Hyttebanken") låg
tidigare i topbarens flex-flöde och hamnade UNDER `.gb-topright` (z 10050)
där spelartestets klick fångades av hamburger-menyn — testet blev rött med
"locator.click: Timeout exceeded... resolved to <button class="nx-prep-nav-btn">"
(klicket resolvade elementet men det var inte klickbart).

**Fix (spel, inte test):** `.nx-prep-nav` är nu absolut-positionerad vid
`left: 2.6cqh; top: 8.4cqh; z-index: 2` — ur topbarens flex-flöde,
under tabs-raden, över `.nx-prep-left`. `.nx-prep-left.top` flyttad från
11 cqh till 15.5 cqh för att göra plats.

### Spelartest `scripts/order413-punkt1-d18-koppling.mjs`

Två scener × två viewports = 4 körningar. **Alla `click()` utan `force: true`**
(ORDER 413-regel: ett klick som fångas av fel element ska göra testet rött,
inte tryckas igenom). 

**D18Inledning (Nytt spel-flödet):**
1. `new-game` → `register-name` + `register-next` → `register-research-no`
   + `register-next-sign` → `register-sign`
2. Vänta på `d18-inledning`.
3. Klicka `d18-next` fyra gånger → ta shot efter varje steg.
4. Klicka `d18-start` → bekräfta att `d18-inledning` försvinner.

**D18Hyttebanken (prep-overlayn "Till Hyttebanken"):**
1. Starta med `#playtest=1&business=foodtrucken`.
2. Klicka `prep-nav-bank` → vänta på `d18-hyttebanken`.
3. Verifiera att "FÖRSLAG"/"Förslag" INTE finns i bankens text.
4. Klicka flikarna `d18-bank-tab-{board,offer,again,sell}`.
5. Klicka `d18-bank-close` → bekräfta att banken försvinner.

**Resultat:** **4/4 OK i båda storlekarna** (1280×720 + 1200×650).

Skärmbilder tittade igenom:
- `reports/order413/punkt1-d18-koppling/1280x720-inledning-01-start.png` — D18 Åsa över Grythyttan.
- `*-inledning-02…05-step.png` — stegen 2–5.
- `*-inledning-06-efter-start.png` — spelets regel-kort efter D18 stängt.
- `*-bank-01-intro.png` — "Hyttebanken" header + "Kunskapsgrunden"-text, INGEN "FÖRSLAG"-badge.
- `*-bank-02-board.png` — Kreditnämnden-flik med fem examinatorer.
- `*-bank-03-offer.png` — Erbjudandet.
- `*-bank-04-again.png` — Tillbaka.
- `*-bank-05-sell.png` — Sälja.

---

## Punkt 2 — (nästa commit)

## Punkt 3 — (nästa commit)

## Punkt 4 — (nästa commit)
