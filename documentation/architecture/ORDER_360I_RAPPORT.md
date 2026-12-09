# ORDER 360I — Byn som minns

**Datum:** 2026-12-07
**Gren:** `order-360i`
**Status:** Dokumentation. Alla sex punkter är nya spelmekanismer av egen storlek; var och en förtjänar en egen order. 360I lägger ut hur de hänger ihop och vad som redan finns.

---

## Vad finns redan

- **Stamgäster** finns anonymt (`followingRegulars`, `regularsAdj`, Magasinsgatans stamgäster, ORDER 333–336). Att ge dem namn och minne av enskilda nätter är nästa steg.
- **Väder** (`sim/truckLife.ts`, `TRUCK_WEATHERS`) påverkar redan ankomsten. Kalender med framtida händelser saknas.
- **Inspektören** finns inte alls i nuvarande sim.
- **Signaturrätt** finns inte.
- **Åsas kommentarer** finns i mentor-stegen (practice/exam/bank/farewell), men inga vändpunkt-kommentarer under säsongen.
- **Personal som växer** (`staffKnows`, `STAFF_CONDITION.trainingActivities`) finns men är inte knuten till spelarens svar i Måltidens hus.

## Varför allt skjuts

Varje punkt är en spelmekanism med egen datamodell, sim-logik och UI:

- **§1 Stamgäster med namn** — behöver en `NamedRegular`-typ med historik per krog, och en UI som visar deras tillbakakomst och berättar till andra.
- **§2 Byns kalender** — ny datamodell för schemalagda händelser (marknadsdagar, konserter), en morgonvisning av kommande händelser, en sim-koppling till ankomster.
- **§3 Personalen växer av svaren** — koppling mellan `pavilionVisit.answers` och `staffKnows`, med tröskel per ämne.
- **§4 Inspektören** — ny scenario-typ som fires vid slarv-tröskel, med ett resultat som bygger på veckans sim-historia (svinn, fel svar om matsäkerhet).
- **§5 Signaturrätten** — ny tillstånd per kök: antal rätta svar → signaturrätt låses upp, med högre pris. Kopplar till `TRUCK_CUISINES` (360E).
- **§6 Åsa berättar säsongen** — vändpunkts-detektor (första vinsten, första förlusten, ny medalj, ny lokal) + nya mentor-rader.

Att packa allt i en order blir rörigt. Rekommendation: tre–sex följdordrar efter 360-kedjans merge.

## Verifiering

Ingen kodändring. Hela sviten grön.
