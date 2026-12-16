# ORDER 391 till Code – satsningar: marknadsföring, aktiviteter, gästspel och menyer

Från: Anders (Vision Owner), 16 december 2026.

**Underlag:**
- konstitutionen ("investeringen görs innan man vet; förberedelsen avgör motståndskraften"; "ingen optimal strategi, bara avvägningar");
- A1 (det låsta syns som siluett med krav), A3 (kvällens prov) och A4 (möjligheter efter kvällen) i `PROVSPEL_2026-12-11_ORDER_384_D15.md`;
- ORDER 389 (radarn, lagret och kapaciteten), ORDER 390 (kylen och korta datum) och ORDER 388 (kvarterens kapital);
- brief D17 till Design (formen; Code bygger i D14c:s stil tills D17 kommer).

**Gren:** `order-391` från `order-390`.
- Börja när ORDER 390 är klar och rapporterad.
- Varje delorder bekräftas med en skärmbild från synlig Chrome i 1280 × 720 och 1024 × 600.
- Slå inte ihop med main utan mitt ja.
- Alla nya tal läggs i `balance.ts` under `CAMPAIGNS`, `EVENTS_PLAYER` och `GUEST_CHEF` med en kommentar ("ORDER 391 … Anders 2026-12-16"). De är startvärden som kalibreras i harnessen.
- Om något kräver regler eller data som inte finns, flagga det i rapporten i stället för att hitta på.

---

## Tanken

Spelaren kan före kvällen satsa pengar på att dra fler eller andra gäster. Satsningarna finns på tre nivåer:
- **små och dagliga:** marknadsföring och provsmakning;
- **medelstora:** temakvällar, pop-up och menyer;
- **stora och planerade:** gästspel.

Ju större satsningen är, desto mer måste allt annat stämma: inköpet, personalen och marknadsföringen. Effekten syns på radarn som prickar i gästgruppens färg, och kunskapen avgör hur väl satsningen träffar.

**Spelet varnar inte** (Anders, 16 december). Korten visar fakta: kostnad, gästgrupp och tid. Ingenting pekar ut vad spelaren borde göra. Avtagande effekt, nyhetsvärde, förväntan och följderna av ett oförberett gästspel lär sig spelaren genom utfallet i bokslutet och historiken, som i den hårda världen.

## Beslut efter D17 (Anders, 16 december)

1. **Tidningens namn är *Grythyttans Dagblad*** på svenska och ***Grythyttan Daily*** på engelska. Kort: *Dagbladet* / *The Daily*. Gör bytet i den gren du arbetar i nu.
2. **Raden *Väntade gäster i kväll 55–70*** i förberedelsens sidopanel tas bort. I stället: *Samma dag förra veckan: 58 ville äta · 6 blev utan* och väderprognosen. Gör det i den gren du arbetar i nu.
3. Stamgästkortet är ett beslut som gäller tills det sägs upp (ingen kvällsaktivitet).
4. D14b:s lås för DJ och Gästkock vid foodtrucken stryks. Stjärnkocken öppnas i vinbaren.
5. Gästspelskvällen räknas som kvällens aktivitet. Avbokning fram till 2 kvällar före mot halva arvodet (`GUEST_CHEF.cancelFeeShare` 0,5).
6. Räkna: snitt och varor per gäst ur `eveningResults`; break-even över hela satsningens period.
7. Bokslut *Satsningen*: gäster den gav = kvällens − snitt samma veckodag 3 veckor utan satsning.
8. Nyhetsvärde och förväntan enligt 391A §4 och 391B §3.
9. Helgmenyn tar en av vagnens 3 menyplatser. Avsmakning kräver bistron. Foodtrucken säljer bara alkoholfritt.
10. Kalastorget för pop-up (flagga om DISTRICTS saknar stöd).
11. Godkänt påhittat: gästkocken Saga Lindvret, Rökeriet Granlunda, röding från Granlunda.
12. Kostnader, tider och steg i D17 är exempel.

## 391A. Satsningar som ett ställe

Panelen *Satsningar* samlar DJ, Provsmakning, AW, springaren och gästkocken. Regler: en aktivitet per kväll + marknadsföring. Siluetter visar låsta med krav. Kalkylen är ett verktyg (öppna *Räkna* för break-even), inte ett råd. Nyhetsvärde `EVENTS_PLAYER.noveltyDecay` 0,7. Bokslutet får raden *Satsningen*.

## 391B. Marknadsföringen

Fyra kanaler: affischer (alla, 3-5 kvällar, 200 kr), korta videor (studenter, 2 kvällar, 300 kr), bildflödet (medel, 2-3 kvällar, 400 kr), Grythyttans Dagblad (hög, 3-5 kvällar, 900 kr).
Avtagande effekt: `effekt = maxLyft × (1 − e^(−belopp/skala))`.
Förväntan höjs (`CAMPAIGNS.expectationK` 1,3 på missnöje).
Effekt på radarn (fler walkers i gästgruppen).

## 391C. Aktiviteterna vid foodtrucken

Provsmakning, temakväll, samarbete med producent, stamgästkort, studentkväll, pop-up på Kalastorget, musik vid vagnen.
Senare (siluett): vinprovning, middag med producent, DJ i vinbaren, matlagningskurs, AW.

## 391D. Gästspel

Gästkock Måltidens hus/Campus: 3 kvällar förväg, `GUEST_CHEF.campusFeeSek` 3 000 kr, drar fler hög.
Stjärnkock (vinbaren): `GUEST_CHEF.starFeeSek` 15 000 kr, kräver rykte + silver Metodköket.
Utfall slår starkt åt båda håll.
Mål i harness: oförberett → förlust ≥80 % av fröna; förberett → lönar sig ≥60 %.

## 391E. Menyerna

Helgmeny (`MENU_ROWS`, fre+lör, högre pris, brons Metodköket).
Paket mat + dryck (foodtruck alkoholfritt; *Alkohol kräver serveringstillstånd*).
Avsmakningsmeny (silhouette, öppnas i bistron, silver Metodköket).
Specialen vid vagnen kopplas till temakvällen.

## 391F. Harness och kalibrering

20 frön × 4 veckor + två nya spelartyper: **alltid max marknadsföring** och **aldrig marknadsföring**.
Mål:
- Ingen strategi vinner alltid.
- Alltid max → tjänar mindre än kunnig (effekten avtar, förväntan stiger).
- Gästspel mål per §391D §5.
- Nyhetsvärde: samma aktivitet varje kväll → sämre än att variera.
- Kör M1-M9 + 389-harness. Lagrets spänning får inte försvinna.

## Vänta med
Fler än fyra kanaler, flerveckors-kampanjer utöver stamgästkortet, spelarsamarbeten.

## Rapporten
Skärmbilder per delorder, harness-tabell, föreslagna trösklar (stjärnkocken rykte, helgmenyns krav), namn på producent och gästkockar, flagga-lista.
