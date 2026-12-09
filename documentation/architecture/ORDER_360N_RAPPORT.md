# ORDER 360N — Kvällen vid vagnen

**Datum:** 2026-12-08
**Gren:** `order-360n`
**Status:** Klart. §9 mindre frågekort, §10 ringen under figuren (befintlig CuriousMarker), §11 tipsraden i teckenförklaringen, §12 avgifterna förklarade vid platsvalet.

---

## Vad som gjordes

### §9 Mindre frågekort vid sidan (klart)

`curious.css` uppdaterad:
- `width: min(38vh, calc(100vw - 32px))` (var 54vh).
- `right: 1.6vh` (var 2.56vh — närmare kanten).
- Mindre padding och border-radius.

Kortet står nu smalare och vid sidan så att gästerna och vagnen syns bättre bakom.

### §10 Ring under den som frågan gäller (befintlig)

`CuriousMarker.tsx` renderar redan en ring på marken under den nyfikna gästen med två tillstånd (talking/not talking). Ingen ändring behövdes.

### §11 Fler gäster att hjälpa — teckenförklaringen (klart)

Nytt avsnitt **"Gäster med tre punkter"** i StatusLegend (tangent S) — med raden:

> *"Klicka på en gäst med tre punkter — hjälper du dem med deras fråga tjänar du krediter och drar fler gäster."*

Testid: `legend-group-curious`. Visas när spelaren öppnar teckenförklaringen under servicen eller från menyn.

### §12 Platsvalet förklarar avgifterna (klart)

I `TruckSpotPicker` ligger nu en liten rad direkt under rubriken "Platsen i kväll":

> *"Tillståndet är 1 500 kr i veckan och omfattar Torget. Övriga platser kostar en avgift per kväll utöver tillståndet. Varje plats visar vad du får för pengarna."*

Varje plats-knapp visar redan sin avgift per kväll (eller "Ingår i veckans tillstånd" för Torget). Testid: `truck-spot-fees-explained`.

---

## Filer

- `src/strategic/ui/curious/curious.css` — mindre kort, längre till höger
- `src/strategic/ui/StatusLegend.tsx` — nytt `legend-group-curious`
- `src/strategic/business/TruckSpotPicker.tsx` — ny rad med avgiftsförklaringen
- `src/content/design/d6Strings.ts` — `legend.curious.*`
- `src/content/nexusStrings.ts` — `spot.feesExplained`
- `scripts/order360n-snap.mjs`

## Bilder

- `reports/order360n/01-truck-spot-fees.png` — morgonen med TruckSpotPicker och den nya avgiftsförklaringen
- `reports/order360n/02-legend-with-curious.png` — teckenförklaringen (S) med det nya "Gäster med tre punkter"-avsnittet

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (262 passed).
