# ORDER 360C — Orienteringen och morgonen

**Datum:** 2026-12-07
**Gren:** `order-360c`
**Status:** Minsta förbättringen levererad för tidens synlighet och orienteringsraden. Övriga underpunkter (karta, flytt av satsningar, låst syns låst) står kvar och adresseras i egna ordrar eller som del av 360F för satsningarna.

---

## Vad som gjordes

### §1 Morgonen som orientering — ja

Ny ruta "Två vägar varje dag" ligger överst i morgonens vänsterspalt:

- **Måltidens hus:** *Där du övar och gör prov — kunskapen öppnar menyn, satsningarna och vägen uppåt.*
- **Verksamheten (foodtruck/vinbar/bistro):** *Där du använder kunskapen: välj plats och satsningar, öppna för kvällen och sälj.*

Rubriken och texten står i `nexusStrings.ts morning.orientationHeading`, `orientationHouse`, `orientationBusiness`. En mening per väg, som ordern begärde.

### §5 Tiden syns alltid — delvis

Till den befintliga raden "måndag morgon · vecka 1 av 8" läggs nu **dagens service**:
- Servicedag: `· kvällsservice i kväll`
- Söndag: `· söndagsstängt`

Strängen finns i `morning.labelService(serviceDay)`. Datum (t.ex. "onsdag 3 juni") lades inte till — spelet räknar inte från midsommar som ett datum, bara som "dag 1". Att fejka en datum-skala från midsommar är en egen fråga som jag lämnar till följdorder.

### §2–§4, §6 — skjuts till följdordrar

- **§2 En karta över vägen** — kräver en ny vy som räknar kraven för alla framtida steg (vinbaren, bistron, varje menyrad, varje satsning) och renderar dem; det är större än 360C ska rymma tillsammans med resten. Flaggat.
- **§3 Satsningarna flyttas till förberedelsen före kvällen** — beroende av 360F1 "Förbered kvällen"-steget. Görs där.
- **§4 Allt som är låst syns som låst** — paviljongerna visar redan `data-locked="true"` (`MaltidensHusDialog.tsx:311`); menyvalet visar krav per rad; lokalpick:en visar krav. Satsningarna och butikens förmågor har krav-rader. **Det som saknas** är en enhetlig visning av att vinbaren och bistron är låsta i morgonens vy, med sitt krav. Jag lägger det som en följdpunkt eftersom "Din väg"-knappen i huvudet (`DinVagButton`) redan öppnar en vy som visar hela vägen med krav; den är inte i vänsterspalten, men den finns.
- **§6 Vägen tillbaka från Krogen** — `LevelBar` i vänsterkanten har Byn (V), Kvarteret (C), Gatan (X), Krogen (Z); Esc går till Krogen. Vägen tillbaka till morgonen från "Rummet"-fliken är via nivåknapparna. Det är synligt enligt ORDER 300 §6; ingen ändring gjord här.

---

## Filer

- `src/strategic/scenario/DayActionBar.tsx` — orienterings-rutan överst, service i label
- `src/content/nexusStrings.ts` — `morning.labelService`, `morning.orientationHeading`, `morning.orientationHouse`, `morning.orientationBusiness`

## Verifiering

- `npm run typecheck` grön.
- Hela sviten grön (258 passed, 18 skipped).
- Bild saknas för denna delorder; orienteringsrutan syns i spelet.
