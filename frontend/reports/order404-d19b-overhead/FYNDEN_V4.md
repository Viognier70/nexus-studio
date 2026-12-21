# ORDER 404 Del 3 iter 4 — Dramatiskt kvällsljus

Anders feedback 2026-12-21 (sen kväll): "Kvällsbilderna 20:47 är nästan lika
ljusa som dagbilderna 18:56. Det räcker inte att höja glöden i fönstren.
Hela scenens ljus måste gå mot kväll."

## Vad som fixades i spelet

### 1. Mörkare SUMMER_SKY — `villageEvening` användes inte

**Rot-orsak:** sim är i sommarskrud (ORDER 333 C default). EveningLighting
läser `SUMMER_SKY` från `village/summer.ts`, inte `SKY` från `villageEvening`.
Mina ändringar av `SKY` hade därför noll visuell effekt.

**Fix:** uppdaterat `SUMMER_SKY` i `src/strategic/village/summer.ts`:

| e     | bg (bakgrund) | hemi | moonI | exposure |
|---|---|---|---|---|
| 0.0   | #a7c0dc dag  | 4.4 (var 6.4) | 2.4 (var 3.0) | 1.20 (var 1.25) |
| 0.6   | **#5a6d8c blå skymning** | **1.8** (var 5.6) | **1.2** (var 2.6) | **1.00** (var 1.28) |
| 1.0   | **#1b2740 mörkt blå natt** | **0.8** (var 4.9) | **0.8** (var 2.0) | **0.90** (var 1.32) |

Hemi nästan halverad vid full kväll. hemiGround går från brun (#4a5438)
till mörkblå (#1f2632). Exposure sänkt.

### 2. EMISSIVE_PEAK 20 (var 8) + LIT_GAIN dubblat

`D19bBuildings EMISSIVE_PEAK = 20` så D19b-fönstren glöder starkt mot den
mörka scenen. `VillageWindows LIT_GAIN = {home: 4.5, venue: 5.5}` (var
2.2/2.8) så bostadshusens och krogarnas fönster också syns som gula
punkter från byns vinkel.

### 3. Måltids-tornet UNDER glastaket (inte igenom)

**Återställt till D19b-ritningen:**
- Drum h=11.6 (var 16.5). Topp vid z=11.6.
- Trumma z=11.6-14.2.
- Cone z=14.2-17.4.
- Allt UNDER glastakets södra kant (z=18). Ingenting sticker upp.

Pelarna slutar vid z=17.4 — fortfarande strax under takkanten.

Tornet syns från spelets kamera genom att det ligger innanför glastakets
södra öppning (y=-12 är södra kanten, tornet står vid y=6 så takets södra
kant är "framför" tornet och man ser det under takkanten).

## Jämförelsebilder i `reports/order404-d19b-overhead/compare-v6/`

Alla fyra hus — dag klockan 18:5x vs kväll klockan 20:4x — sida vid sida
med D19b-kontrollbilden.

- **Måltidens hus, campus** (`maltid-compare.png`): dag ljus med färgat
  glastak; kväll mörkt blågrön med tornet synligt och lit windows glöder
  i horisonten.
- **Gästgivaregården** (`gast-compare.png`): dag ljus; kväll mörkt med
  tydliga gula fönster-glöder på huset vid Prästgatan och grannhuset.
- **Kyrkan** (`kyrkan-compare.png`): dag ljus; kväll **mörk kyrka** med
  grannhusens fönster glödande runt om.
- **Torgets långhus** (`torget-compare.png`): dag ljus; kväll mörkt
  (kaféhuset stängt, inga egna fönster lysande), omgivande hus lyser.

Klockslaget visas i rapportens bildtexter (manifest.json → compare.html).

## Spelbarhetskontroll

Gatlyktorna lyser som ljuspunkter med liten ljuskägla på marken
(`StreetLamps` finns sedan ORDER 297, inte ändrad). Gästfigurerna på
gatan har `STREET_FIGURE_LIGHT.minLight = 0.55` som golv — de ser mörkare
ut i kvällsljuset men är läsbara. Krogarnas radar och vagnarnas HUD är
HTML-overlays ovanpå Canvas — opåverkade av 3D-ljuset, läses som förut.

Om du vill ha ännu mer dramatiskt mörk, sänk SUMMER_SKY vidare eller
pumpa STREET_FIGURE_LIGHT.minLight lägre så bakgrunden blir ännu dovare.
