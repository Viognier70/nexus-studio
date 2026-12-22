# ORDER 406: D19b profilering + Herrgård/kvarn/station-rättelser

Datum: 2026-12-22. Gren: `order-400`. Från: Anders (Vision Owner), via Claude.
Förutsättning: ORDER 405 är pushad (Del 5 väntar separat beslut — inget av
mina förslag passade, huset i D19b är mycket längre än 17 m).

Pelarnas färg är bestämd: **rött och orange** (D19b v5-öppen fråga 4 avslutas).

Pusha efter varje del. **Inga nya hus byggs förrän bildhastigheten är minst 30.**

## Del 1 — Bildhastigheten först
Profilera byns vy (900 m-förinställning) på dator och telefon. Ta reda på
vad som kostar: de 118 upplysta materialen per hus som uppdateras i
`useFrame`, pelarnas balkar, skuggorna och antalet anrop.

1. **Uppdatera fönsterljuset en gång per speltimme**, inte varje bildruta.
2. **Låt alla upplysta fönster dela ett material.**
3. **Slå ihop varje D19b-hus till ett fåtal geometrier.**
4. **Visa förenklade hus på håll (LOD).**

Målet: minst 30 bilder per sekund i byns vy på dator, och redovisat på telefon.
Lägg en tabell före och efter i rapporten.

## Del 2 — Herrgården
Fasaden ska vara vit och taket mörkgrått som i D19b. Kontrollera om det är
ljussättningen eller materialet som gör huset grönt. På kvällen ska alla
fönster lysa, eftersom huset är öppet. Flytta kameran så att granarna inte
skymmer huset.

## Del 3 — Kvarnen
Leta efter älven i kartdatan som `waterway=river` eller `stream`, alltså som
en linje och inte en yta. Rita den som vattenyta med rimlig bredd mellan
kvarnen och huset mittemot. Lägg sedan dammluckan och gångbron över den.
Hittar du ingen sådan linje, flagga det och rita inget.

## Del 4 — Stationen
Leta efter spåret som `railway=rail`, `disused` eller `abandoned`. Lägg
plattformen och de två spåren efter det. Kontrollera att mittgaveln,
kryssfrisen och urtavlan syns från spelets vinkel, och jämför med
kontrollbild 08.

## Del 5 — Bilder
Ta jämförelsebilder dag och kväll bredvid D19b:s kontrollbild för Herrgården,
kvarnen och stationen. **Inga träd framför kameran.**
