# Leverans 2026-12-14 · D14a – start och morgon

ORDER D14 avsnitt 1–2 (startsidan, morgonen och kartan över vägen), med tilläggen från provspelet 9 december (`STARTA_DESIGN_I_CLAUDE_D14.md`) och reglerna i provspelet 11 december del A (`PROVSPEL_2026-12-11_ORDER_384_D15.md`, A1, A2 och A6).

## Innehåll
- `prototyp/D14a - Start och morgon.dc.html` med `d14aStrings.js`, bakgrunderna i `prototyp/d14a/` och spelets rigg för Åsa (`asaFigure.ts`, `figureRig.ts`, `figureClips.ts`, `asaClips.ts` och `figureFace.ts`). Öppnas via en lokal webbserver. Panelen till höger väljer skärm, flik, storlek och språk.
- `d14aStrings.js`: alla nya strängar `{ sv, en }`.
- `png/`: Åsa framifrån, från sidan, bakifrån och i halvfigur, med transparent bakgrund (`asa-*.png`), och hela karaktärsbladet utan bakgrund.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: 15 bilder per storlek.

| Nr | Bild |
|---|---|
| 01 | Startsidan |
| 02–08 | Introts verksamheter: Grillstugan, Torget, Vinbaren, Källaren, Källaren AW, Salongen och Flygeln (glashörnet) |
| 09 | Åsas karaktärsblad |
| 10 | Morgonen före inträdesprovet |
| 11 | Morgonen dag 1 |
| 12 | Morgonen dag 2 |
| 13 | Morgonen efter en förlustkväll |
| 14 | Kartan över vägen |
| 15 | Låst läge (Utrustningen dag 2) |

## 1. Startsidan
- **Bakgrund:** byn i kvällsljus på spelets karta (`byn-3-660m-kvallen`), mörkad åt vänster så att texten bär.
- **Vänster spalt:** rubriken *Nexus*, en mening om spelet, knapparna *Börja säsongen* och *Fortsätt*, länken *Om spelets kunskapsgrund* (A6) och spellägena. *Spela mot byn* är öppet, och *Kampanj* och *Online* är märkta *Kommer*.
- **Höger:** *Vad spelet är*, med Veta, Göra och Bedöma som tre små kort med det grekiska ordet litet bredvid (A6). Sedan *Vad du lär dig*, *Vad du kan vinna* och *Platsen*.
- **Nederkanten:** bilden av vägen, Måltidens hus → Verksamheten → Kvällen → Resultatet → Portföljen.
- **Texten** är kortad ur utkastet i ORDER 360B och fortfarande utkast (märkt på sidan).

## 2. Introts verksamheter
- **Sju scener, en per verksamhet:** Grillstugan (foodtrucken), Torget, Vinbaren, Källaren, Källaren AW, Salongen och Flygeln. Varje scen visar platsen i spelets egen bild med namn, typ, en mening och var den ligger.
- **Åsa** står i varje scen med sitt porträtt och talar repliken, så att hon är tydlig genom hela introt. Det finns *Föregående*, *Nästa* och *Hoppa över*, och spelaren styr själv takten.
- **Introt går vidare** till morgonen före provet (A1: före provet finns bara introt, Måltidens hus, kartan och banken).

## 3. Åsas karaktärsblad
- Åsa ur spelets rigg (`createAsa` och `dressAsa`) i stående vila, framifrån, från sidan, bakifrån och i halvfigur, med samma ljus för alla vyer.
- **Färgerna** läses direkt ur `ASA` i `asaFigure.ts`, och höjden och brättet står med. Klippen `asa.greet`, `asa.point` och `asa.nodApprove` finns i `asaClips.ts`.
- Code bygger henne redan med `createAsa`. Bladet är referensen för den som ska rita henne i andra vyer.

## 4. Morgonen
- **Bakgrunden** är spelarens egen lokal, nu Grillstugan, aldrig inspektionsköket. Före provet har spelaren ingen lokal, så byn visas.
- **Överst** står tiden (*Vecka {w} av {weeks} · {date} · kvällsservice*) och målraden ur A2 (*Nästa: Vinbar · {cost} kr · du har {have} kr · värdet på din verksamhet är {value} kr*). Kartknappen ligger uppe till höger.
- **Dagens två val** ligger på en egen rad längst ned: *Måltidens hus* (*Gå dit*) och *Din verksamhet* (*Förbered kvällen*). Kamerans knappar står lodrätt vid högerkanten ovanför raden, så de krockar aldrig med varken kartan eller valen.
- **Din verksamhet** har flikarna *Laget*, *Platsen* och *Utrustningen* (A1). Vid foodtrucken består laget av spelaren och en medhjälpare, och extra personal kan ringas in. Värd, servitör och sommelier finns inte här.
  - **Dag 1:** laget utan *Säg upp*, utbildningen med *Grundnivå* vald, *I kväll* med högst tre val och inget *Skala ner*.
  - **Dag 2:** medhjälparen har *Säg upp*. *Skala ner* står grått med *Öppnas efter en förlustkväll*.
  - **Efter en förlustkväll:** en ruta med gårdagens förlust, och *Skala ner* är valbart (i bilden valt).
  - **Före provet:** bara Åsa med vad spelaren kan göra, Måltidens hus och banken, plus kartan. Inget lag, inget rum och inga satsningar (A1).
- **Låst** visas grått och streckat med *Öppnas med …* (Fördjupning, Anställ, Markis över kön och Ekologiska råvaror).

## 5. Kartan över vägen
- Från Måltidens hus till foodtrucken går två vägar (A1): *Kunskapsvägen* (bronsprovet, heldragen) och *Genvägen* (utan medalj, streckad), med vad var och en ger.
- **Foodtrucken** är spelarens verksamhet i guld. **Vinbaren** är nästa steg och står i skugga med sitt krav. Bortom den står tre *?* och längst bort stjärnan, som målet.
- **Verktygen längs vägen:** *Utbildning av laget* är öppen, och *Ekologiska råvaror* står i skugga med sitt krav. Resten ligger bakom *?* enligt A1.
- *Tillbaka till dagens val* står alltid uppe till höger och aldrig under kamerans knappar.

## 6. Flaggat (kräver data eller regler som inte finns)
- **Tal i bilderna:** 60 000 kr, 41 300 kr, 18 000 kr, 2 140 kr, *2 silvermedaljer* och 20/44/35/36 platser är exempel för prototypen (exemplet i A1 och A2, och platserna ur D15 och vinbaren i huset). Strängarna har platshållare (`{cost}`, `{have}`, `{value}`, `{loss}`, `{medals}`, `{fee}`), och talen hämtas ur `balance.ts`.
- **Kraven på låsta saker** är exempel: *Fördjupning* kräver silver i Metodköket och *Ekologiska råvaror* brons i Måltidsbiblioteket. Bara att laget växer i vinbaren och bistron (A1) och att markisen köps i butiken (D13) är beslutat.
- **Säg upp från dag 2:** att knappen visas från dag 2 är min tolkning av briefen, som bara säger att den inte finns dag 1.
- **Valen i *I kväll*** (Korta menyn, Bjud på smakbitar och Skylt vid vägen) är exempel. Vilka val som finns vid foodtrucken och vad de gör behöver komma ur spelet.
- **Källaren AW** har ingen egen bild. Scenen är källaren från D15 i varmare tidigt kvällsljus. En egen bild med ståbord och afterwork-gäster behöver ritas om den ska skilja sig mer.
- **Glashörnet heter Flygeln** i spelet sedan beslutet 2026-10-13 (`venue.glashornet.name`). Scenen säger *Flygeln* med *Glashörnet vid campus* under.
- **Ingen SVG i lager:** ikonerna och kartans vägar är inline-SVG i prototypen. Åsa levereras som PNG ur modellen, eftersom Code bygger henne med `createAsa`.
- **Kartan i Zelda-stil** (D15 C2) och den fasta raden med Kartan, Måltidens hus, Din verksamhet, Byn och Portfolion (D15 C1) ingår i D15. Morgonen här har därför bara kartknappen.
- **Startsidans text** och *Om spelets kunskapsgrund* väntar på Anders godkännande. Sidan *Om spelets kunskapsgrund* ritas i D15 (C7).
