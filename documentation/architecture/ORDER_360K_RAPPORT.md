# ORDER 360K — Orienteringen

**Datum:** 2026-12-08
**Gren:** `order-360k`
**Status:** Klart. Alla fyra punkter byggda och provbara.

---

## Vad som gjordes

### §1 Låsta saker syns som låsta med sitt krav (klart)

`DinVag`-komponenten (karta över vägen) renderar varje steg med sitt tillstånd `done | here | next | later`. Varje `later`-steg visas streckat ("Kommer senare"). För nästa steg (`next`) listar `din-vag-req` kraven per rad:
- Kassa (have/need, progressbar, "Klart"/"Inte klart")
- Rykte (have/need)
- Medaljer (vilka, progress)
- Situationer och kvällar (bara för vinbaren, FOODTRUCK.offerMinSituations/offerMinEvenings)

### §2 Vägen tillbaka till dagens val (klart)

Ny komponent `BackToDay` (`src/strategic/ui/BackToDay.tsx`) — en flytande knapp "← Till dagens val" som visas på morgonen i hörnet. Klick ger `jumpToPreset('district')` som flyger kameran till district-nivån, där DayActionBar ligger överst. Monterad i `StrategicApp` under `.gb-root`. Testid: `data-testid="back-to-day"`.

### §3 Satsningarna flyttade till förberedelsen (klart)

- `DayActionBar`:s vänsterspalt visar nu **Din väg** (karta) i stället för **Satsningar i dag**.
- `MorningBuyScreen` har en ny block `buy-activities` som innehåller `MorningActivityPanel` under potential-rutan.
- `MorningActivityPanel` tas bort från `DayActionBar`:s imports.

### §4 Kartan över vägen (klart)

`DinVag` ligger nu i morgonens vänsterspalt (`morning-path-scroll`-divisionen), inte bara bakom `DinVagButton`. Spelaren ser hela karriärstegen direkt: vad som är öppet (här), vad som öppnas härnäst (med krav), vad som ligger längre bort (streckat).

---

## Filer

- `src/strategic/ui/BackToDay.tsx` — ny komponent
- `src/strategic/StrategicApp.tsx` — mount BackToDay
- `src/strategic/scenario/DayActionBar.tsx` — DinVag i vänsterspalten, MorningActivityPanel bort
- `src/strategic/business/MorningBuyScreen.tsx` — MorningActivityPanel i ny buy-activities-block
- `src/content/nexusStrings.ts` — `screens.morning.pathTitle`, `screens.morning.backToDay`
- `scripts/order360k-snap.mjs`

## Bilder

- `reports/order360k/01-morgon-med-karta.png`
- `reports/order360k/02-satsningar-i-forbered.png`

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (262 passed).
