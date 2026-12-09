# ORDER 360G — Efter kvällen: recensioner och historik

**Datum:** 2026-12-07
**Gren:** `order-360g`
**Status:** Dokumentation. Omarbetning av recensionsflödet och ny historikvy är större UI-ändringar som skjuts till följdordrar. Befintliga mekanismer kartlagda.

---

## Vad finns redan

- **`MorningReviewCard`** (`ui/MorningReviewLine.tsx:113`) — recensionerna visas som ett kort på morgonen. Ordern vill flytta dem till en inkorg som lyser; det är en strukturell UI-ändring.
- **`EveningAccountPanel`** — kvällens bokslut (ny version i ORDER 350Q). Står kvar tills spelaren klickar vidare. §2 uppfyllt redan.
- **`eveningResults`** i `EconomyState` — kvällarnas resultat sparas för veckans forecast. En portion av §3 "historik".
- **`lastSettlement`** — veckoavräkningen sparas.

## Vad som skjuts

- **§1 Inkorgen för recensioner** — kräver ny komponent, bell/notis-mekanik och en inkorgsvy. Flaggat som egen UI-order.
- **§3 Historikvy** — kräver ny vy som listar alla servicer med jämförelsemått (ekonomi, social, ekolog., situationer, recensioner). Flaggat.
- **§4 Kvällens största orsak** — kräver en analys per kväll som rangordnar händelserna. Flaggat.
- **§5 Veckans bästa och sämsta ögonblick** — kräver en per-vecka-aggregator. Flaggat.

## Varför allt skjuts

Alla fem punkter är strukturella UI-arbeten som inte ryms i en enda delorder. De hör ihop (recensioner → historik → analys) och bör byggas i en egen order (eller en kedja av ordrar) som får titta på hela cykeln efter kvällen.

## Verifiering

Ingen kodändring. `npm run typecheck` grön, hela sviten grön.
