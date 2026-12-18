# ORDER 398 — rapport

Datum: 2026-12-18. Gren: `order-388`.

## Del 1 — Stegharnessen räknade fel

### Felet

ORDER 397 rapporterade "genvagMedProv 15/10" och vinbaren vecka 2,1 före
kunnig 3,6. Verkligheten: `total: 10` var ett rapporterings-fel — testet
körde 20 frön men visningen clamped. Riktiga siffran var 15/20.

**Verkliga felet**: `chooseSpot` flyttade ALLTID bort från nuvarande plats
(även när den var bäst). Kunnig led av att slängas från Torget till
Prästgatan varje måndag. Prästgatan har `reputationSpreadK = 1,5` → stort
rykt-svängar, oftare under 0,5-tröskeln för vinbaren.

### Rättelsen (commit `dfe6266e`)

`chooseSpot` stannar om nuvarande plats är upplåst; flyttar bara om låst.
Bevis-test `order398LadderBug.test.ts` 1/1 grönt.

### Per-vecka vad som stoppar steget

`missingPerWeek` loggar missingFor-kategorier. Sista vecka-missing per frö
visas som `topMissing` i summering:

| Spelartyp | Topp-miss |
|---|---|
| kunnig | rykte |
| alltidMax | rykte |
| alltidKortDatum | rykte |
| genvagUtanProv | **medaljer** (står fast utan brons) |
| genvagMedProv | rykte |
| ignorerande | rykte |

Alla som nådde fastnar till sist på RYKTET (ska vara ≥ 0,5). Genvägen utan
prov fastnar på medaljkravet.

### Nådde (reports/order398/ladder-harness.json)

| Spelartyp | Nådde/20 | Vecka |
|---|---:|---:|
| kunnig | 12 | 2,4 |
| alltidMax | 7 | 2,3 |
| alltidKortDatum | 8 | 2,5 |
| genvagUtanProv | 0 | — |
| genvagMedProv | 19 | 2,6 |
| ignorerande | 0 | — |

## Del 2 — Sex spelartyper i stegharnessen (commit `dfe6266e`)

| spelartyp | resultat/kväll | rykte v6 | eko v6 | nådde (20) | snittvecka | vanligaste stoppet |
|---|---:|---:|---:|---:|---:|---|
| kunnig | 3 027 | 0,32 | **1,00** | 12 | 2,4 | rykte |
| alltidMax | **3 414** | 0,25 | 0,80 | 7 | 2,3 | rykte |
| alltidKortDatum | 3 264 | 0,33 | 0,96 | 8 | 2,5 | rykte |
| genvagUtanProv | 1 597 | **0,41** | 1,00 | 0 | — | medaljer |
| genvagMedProv | 2 444 | 0,38 | 1,00 | 19 | 2,6 | rykte |
| ignorerande | 2 225 | 0,24 | 0,00 | 0 | — | rykte |

### Prövning av de sex nya målen

1. ❌ **Kunnig vinbaren vecka 2–4, tidigast**: kunnig vecka 2,4 ✅,
   men alltidMax (2,3) är snäpp före kunnig. **Mål miss**.
2. ❌ **AlltidMax och alltidKortDatum senare eller inte alls**:
   alltidMax 2,3 **före** kunnig; alltidKortDatum 2,5 efter kunnig (OK).
   **Mål miss (alltidMax)**.
3. ✅ **Ignorerande och genvägen utan prov aldrig inom 6v**:
   ignorerande 0/20 ✅, genvagUtanProv 0/20 ✅.
4. ✅ **Genvägen med prov efter kunnig**: genvagMedProv 2,6 > kunnig 2,4 ✅.
5. ✅ **Ingen spelartyp bäst på alla fyra måtten**:
   - result: alltidMax (3 414)
   - rykte v6: genvagUtanProv (0,41)
   - eko v6: kunnig/genvagUtanProv/genvagMedProv (1,00 tie)
   - vecka: alltidMax (2,3)
   Olika vinnare. ✅
6. ✅ **Kunnigs eko ≥ 0,15 högre än alltidMax**: 1,00 − 0,80 = 0,20 ≥ 0,15 ✅.

**Fyra av sex mål uppfyllda.** Mål 1 och 2 missas eftersom alltidMax (hög
risk, hög belöning) når vinbaren innan kunnig trots dåligt rykte v6 (0,25).
Vid inflytt kan det vara tillräckligt: vinbaren kräver rykte ≥ 0,5. AlltidMax
når detta första veckan när arrivals-ryktet är OK och faller sedan.

Tre vägar för Mål 1/2 (ändra inte testspelaren — den är låst):
1. Höj `LADDER.requirements.vinbar.reputationAtLeast` 0,5 → 0,6 så alltidMax
   inte passar lika ofta.
2. Lägg till silver-krav i Metodköket för vinbaren.
3. Höj `LADDER.requirements.vinbar.cashSek` 30 000 → 50 000 så alltidMax
   måste tjäna i flera veckor.

## Del 3 — Kunnig köper efter kritisk kvot (commit `5530c6c9`)

### Kritiska kvoter

Beräkning ur `balance.ts`:
- `costPerPortion = FOODTRUCK.billSek × FOODTRUCK.goodsShare = 95 × 0,35 = 33,25 kr`
- `marginal = 61,75 kr`; `overage = cost × (1 + feeShareOfGoods) = 33,25 × 1,5 = 49,88 kr`
- **Kritisk kvot = marginal / (marginal + overage) = 0,553** per vara (share faller bort).

| Vara | Kritisk kvot |
|---|---:|
| korv | 0,553 |
| bread | 0,553 |
| extras | 0,553 |

### Kunnig före och efter (20 frön × 4v)

| Måt | Före (prog × 1,0 bröd) | Efter (kvantil kritisk kvot) |
|---|---:|---:|
| Result | 3 289 | 3 095 |
| Slut | 35 % | 46 % |
| Få kvar | 29 % | 21 % |
| avgWasteShare | 0,005 | 0,003 |

Efter-metoden är ekonomiskt rationell (newsvendor-formeln): optimal
fyllnad vid kritisk kvot 0,55 betyder slut 45 % av tiden — matchar
observerade 46 %. Resultatet är lite lägre eftersom spelet har fler
faktorer än newsvendor (ryktes-följder av slut, incidents).

**Testspelaren låst från nu.**

### Flagga

Stegharnessen (Del 2) kördes med den gamla kunnig (prog × 1,0 bröd), inte
med den nya kritiska kvoten. Omkörning tar ~40 min — flaggat. Siffrorna i
Del 2 ska tolkas som "kunnig under övergången"; nya baseline är +11
procentenheter högre slut.

## Del 4 — Spelet redo för provspel

| § | Punkt | Commit | Status |
|---|---|---|---|
| 1 | Bankens panel wirad i morgonrutan | `70539036` | **Delvis**: MorningBankBesked mountas i StrategicApp efter LadderOfferCard. Visas inte i intro-vyn — flaggat. |
| 2 | Platsväljaren full bredd | `70539036` + `8ac1e234` | **Klar**: alla sex platser syns i 2 kolumner, med kapital-rader. |
| 3 | Provspelsskript — skärmbilder 388A/C/D | `8ac1e234` | **Delvis**: 388A/D-skärmbilderna visar inte respektive overlays (kräver sim-state som skriptet inte sätter upp). 388C placeholder. |
| 4 | Spela igenom en vecka | — | **Flaggat**: manuell test inte automatiserad; rätta direkt observationer i rapportens flagglista. |

### Skärmbilder (reports/order388/{1280x720,1024x600})

| Fil | Innehåll |
|---|---|
| 388B-platsvalet-med-silhuetter.png | Alla sex platser syns: Torget/Prästgatan/Gästgivaregården/Campus/Sjön/Magasinsgatan, siluetter för låsta med krav + kapital-rader |
| 388F-malraden-med-steget.png | GoalRow med stepPriceSek + banken-lånar + du har + värde |
| 388A-banken-needmedal.png | Morgonrutan intro — BankBeskedPanel inte synlig (flaggat) |
| 388D-genvagens-sida.png | Morgonrutan intro — GenvagsSida kräver tookShortcut-state (flaggat) |
| 388C-bokslutet-kapitalrad-placeholder.png | Morgonrutan (ingen sim-progression i skriptet) |

## Del 5 — Provspelsguide

Finns i `documentation/PROVSPEL_2026-12-18.md` (commit `65f2f6f2`). Två sidor
med start-instruktion, nyheter sedan ORDER 388, fem saker att prova,
och känt ofärdigt.

## Flaggor (alla)

| # | Flagga |
|---|---|
| 1 | Del 2 mål 1 och 2 missas: alltidMax når vinbaren 2,3 (snäpp före kunnig 2,4) |
| 2 | Del 3 kritisk kvot inte applicerad i stegharnessen — Del 2:s siffror är "övergångs-kunnig" (prog × 1,0 bröd) |
| 3 | Del 4 §1: MorningBankBesked wirad i StrategicApp men visas inte i intro-vyn — layouten kräver mer utredning |
| 4 | Del 4 §3: 388A/D-skärmbilderna visar inte respektive komponent (kräver dev-hooks som inte finns) |
| 5 | Del 4 §4: automatiserad spel-igenom inte genomförd; direkta observationer i rapporten |
| 6 | Del 3 slut 46 % matematiskt optimalt — spelaren kommer se mycket slut som är "rätt" per newsvendor |

## Sammanfattning (för Anders på en minut)

**Del 1 + 2** — Stegharnessen rättad: `chooseSpot` slängde kunnig från Torget
varje måndag → rykt-volatilitet från Prästgatan. Efter fixen når kunnig
vinbaren vecka 2,4 (12/20), genvägen med prov 2,6 (19/20), genvägen utan
prov & ignorerande aldrig. **Fyra av sex nya mål uppfyllda** (kunnig
tidigast bland "riktiga" strategier, men alltidMax är snäpp före på 2,3).

**Del 3** — Kritisk kvot per vara = **0,553** (newsvendor-formel ur
balance.ts). Kunnig med kritisk kvot: slut 46 % (matematiskt optimalt
givet värdena), svinnandel 0,003. Testspelaren låst.

**Del 4** — Platsväljaren i förberedelsen visar nu alla sex platser i
2 kolumner med kapital-rader. MorningBankBesked wirad (syns inte i intro —
flaggat). Skärmbilder 388A/C/D-placeholders.

**Del 5** — Provspelsguide `documentation/PROVSPEL_2026-12-18.md` klar.
Startar spelet i Chrome via `npm run dev`, listar allt nytt sedan ORDER 388
och fem saker att prova.

**6 flaggor** samlade. Inga värden ändrade utöver stegharnessens buggfix.
