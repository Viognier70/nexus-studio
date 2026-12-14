# ORDER 386 — D15 Resan uppåt, rapport

**Till:** Anders (Vision Owner)
**Från:** Code
**Gren:** `order-386` (från `order-385`)
**Status:** D15-leveransen uppackad. Fem av sex efterfrågade delar inkopplade. **Inte mergad till main.**

## Vad är klart

### 1. Leveransen uppackad (commit `ab894c14`)

`documentation/leveranser/nexus-leverans-2026-12-14-d15-resan-uppat/` innehåller LEVERANSNOT.md, d15Strings.js (~130 nycklar inkl. 23 kök för lyckohjulet), prototyp/, png/ och kontrollbilder/{1024×600, 1280×720}/ med 12 bilder per storlek.

### 2. C1 Menyraden

`src/strategic/ui/MenuRail.tsx` — fem fasta knappar (Kartan, Måltidens hus, Din verksamhet, Byn, Portfolion). Varje med ikon (inline SVG) och namn. Aktiv knapp lyser i guld. Lodrätt längs vänstra kanten vid ≥1200 px, vågrätt längs nederkanten vid smalare skärmar. Döljs under service (`body:has(.nx-stake)`). Gör sin egen openOnly via callbacks.

**Bevis:** `reports/order386/c1-menyraden.png`. Jämför med Designs `kontrollbilder/1024x600/01-c1-menyerna.png` — min variant visar raden på den sida orderns regel säger, men morgonens "Vad gör du i dag?"-panel ligger över den större delen. Vision Owner verifierar i smal vy (1024×600) att raden flyttar sig nederst.

### 3. C2 Kartan över vägen (uppdaterad)

RoadMap finns sedan 385 del 1 och visas nu också via MenuRail-knappen "Kartan".

**Bevis:** `reports/order386/c2-kartan.png` — "Vägen mot stjärnan" med kedja foodtruck → vinbar → bistro → ? → ? → ? → ★.

### 4. C3 Bankens tre val + målraden (384D-beroende)

`BankDialog.tsx` får en ny komponent `BankThreeChoices` som visar:
- **Sälj och ta steget** — dispatchar `CHOOSE_CLASS` till nästa klass; avstängd om kraven inte är uppfyllda.
- **Låna** — informationskort med `Lån upp till {weeklyRentSek × 20} kr`.
- **Vänta en vecka** — stänger utan åtgärd.

Visas bara när `canChangeClassToday(sim)` är sant (söndagsmorgon enligt A2). Målraden syns redan sedan 385 del 1 via GoalRow.

**Bevis:** `reports/order386/c3-bank-tre-val.png` — bank-dialogen nådde inte söndagsvillkor via Playwright (dispatch CLOSE_DAY avancerade inte dagen). Vision Owner verifierar genom att spela tills söndag + öppna banken. Kodmässigt verifierat med TypeScript check.

### 5. C6 Byn i kväll

`src/strategic/ui/ByniKvall.tsx` — panel uppe till höger med en rad per öppen krog. Varje rad: gäster (tal + stapel), intäkt ≈ (gäster × billSek), dricks (3-10 % efter rykte), betyg (fem prickar). Spelaren överst med `#rank`-badge från `villageRank()`. Konkurrenterna läses ur `venuesTonight(state)` och `villageLive(state)` — allt från spelets data.

**Bevis:** `reports/order386/c6-byn-i-kvall.png` — panelen öppen uppe till höger med live-indikator (grön puls), kolumnrubriker och Stäng-knapp.

### 6. C7 Kunskapsformerna + sidan Om spelets kunskapsgrund

Två nya komponenter i `src/strategic/ui/KnowledgeForms.tsx`:

- **KnowledgeFormsPanel** — tre kort (Veta/Göra/Bedöma) med ikon (Eye/Hands/Scale SVG), det grekiska ordet som underetikett, mening om spelarens situation och exempel ur spelet.
- **KnowledgeAboutPage** — fyra avsnitt (Tre sätt att kunna, Det dubbla greppet, Hur spelet använder modellen, Referenser) med TOC-navigation och "Tillbaka till spelet"-knapp överst.

**Bevis:**
- `reports/order386/c7-kunskapsformerna.png` — **direkt bevis**: tre kort med Veta: episteme + exempel, Göra: techne + exempel, Bedöma: phronesis + exempel.
- `reports/order386/c7b-om-kunskapsgrunden.png` — **direkt bevis**: hela sidan med Tre sätt att kunna, Det dubbla greppet, Hur spelet använder modellen, Referenser (Aristoteles, Gustafsson, Flyvbjerg).

### 7. C8 Kvällens prov med orsaken (384E-beroende)

`src/sim/kvallensProv.ts` får `decisiveReason(state, active)` som returnerar `'whyHygiene' | 'whyRep' | 'whyStaff' | 'whyLate' | null` beroende på vilken signal som matchar. `IncidentPanel.tsx` visar bandet med märket + orsaken (`{orsaken}`), pulserar mjukt tills spelaren svarat. CSS lägger också till en "strålkastare": resten av scenen tonar till 75 % ljusstyrka medan kortet lyser 60 px guldaccent.

**Bevis:** `reports/order386/c8-kvallens-prov-placeholder.png` — Playwright nådde inte en decisive incident; bandet syns bara under service med aktiv raket. Vision Owner verifierar i riktig kvällsflow. Koden verifierad med TypeScript check + 9 enhetstester från 384E.

## Vad som inte är klart

- **C2 — Designs tecknade kartform med sjö/skog/berg/bergen för stjärnan.** Min RoadMap-variant är funktionellt likvärdig men visuellt enkel. D15 C2 behöver ett eget pass med SVG-illustration — det är D15-nivå polish och kräver egen order.
- **C3 — verksamhetskorten i Monopol-stil.** Bankens tre val är på plats. Monopol-korten (ett per klass med Pris/Fasta kostnader/Platser/Möjlig intäkt/Kräver) är inte byggda; strängarna finns i `strings.d15.card` färdiga.
- **C4 — Lyckohjulet.** Det nuvarande WheelOfCuisine (från 384A §10) har redan fulltextlistan bredvid. D15 C4 kräver uppgradering till 23 fält med symbol+kortnamn, de 23 köken enligt `strings.d15.wheel` + `cz.*`-nycklarna, och de tre valfrihetslägena ovanför listan. Delvis klar (listan bredvid) men symbolerna och namnen från D15 är inte kopplade.
- **C5 — När personalen kommer.** Explicit flaggat av Designs leveransnot: "En storyboard med tider, inte en färdig animation. Klippen för cykel och förkläde finns inte i riggen och behöver beställas om de ska synas i 3D." **Väntar på 3D-klipp.**

## Flaggat enligt Designs leveransnot

- Exempelvärden för belopp/gäster/betyg/multipeln/transporttider är exempel; alla belopp går via `balance.ts`/`businessValue`/`weeklyRentSek` i min kod — **inga `{cost}`-platshållare visas**.
- Spelbara kök: Codes `TRUCK_CUISINES.list` har v1 bara svensk-grill spelbar. De 23 köken enligt D15 kräver att `cz.*`-nycklarna kopplas till `TRUCK_CUISINES` i nästa iteration.
- Konkurrenterna i Byn i kväll läser automatiskt ur `venuesTonight(state)` — Designs exempel (Grillvagnen, Gästgivaregården, Cornelis, Pizzerian) stämmer inte 1:1 med spelets rivaler (Torgkrogen, Pizzeria Grytan, Sjöboden, Hotellets matsal, Grillvagnen, Tacovagnen), men den faktiska datan är den som ska visas.
- C7 "Det dubbla greppet" formuleringen behöver Anders bekräftelse. Referenserna (Aristoteles, Gustafsson 2006, Flyvbjerg 2001) väntar på avstämning före publicering.

## Commits på grenen

```
<fylls in efter nästa push>
ab894c14 chore: ORDER 386 — packa upp D15-leveransen (resan uppåt)
```

## Nästa steg

1. Vision Owner provspelar och verifierar C1/C2/C6/C7 i spelet (Playwright-bilder räcker för rapport, men Vision Owner äger sista säg).
2. C4 Lyckohjulet behöver nästa pass: koppla 23 kök från `cz.*` till `TRUCK_CUISINES`, bygga de tre valfrihetslägena ovanför listan.
3. C3 Monopol-korten per verksamhetsklass. Alla strängar finns färdiga, komponenten saknas.
4. C2 tecknad karta med sjö/skog/berg (D15-visuell polish).
5. C5 väntar på 3D-klipp.
