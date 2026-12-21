# Byggnader-inventering (ORDER 404 Del 1)

Datum: 2026-12-20, uppdaterad 2026-12-21 efter D19b-leveransen. Gren: `order-400`.

**Uppdatering 2026-12-21 (D19b-leveransen):**
- Fem ritade hus från D19b (`d19b/bygg.js`) har kopplats in i 3D-renderingen via `OsmBuildings.tsx > D19B_HANDCRAFTED_HEIGHT + d19bOverride`: Måltidens hus (`w193810975`, 11,2 m, vit/mörk), Gästgivaregården (`w869907964`, 11,4 m, röd), Kyrkan (`w869907961`, 12,5 m, röd), Campus-paviljongen (`w193810921`, 6,2 m, ljus/mörk), Industribyggnaden Lokavägen (`w1239628613`, 8,0 m neutral).
- Fotavtrycket för Industribyggnaden vid Lokavägen respekteras via den existerande OBB-logiken (`orientedBbox(poly)` i `OsmBuildings.tsx:430`), som ger ≈117,6 × 76,1 m enligt ORDER 164:s mätning.
- Företagsnamn i visible UI-text: inga. OSM-namn (Swedecote, Icopal, Takskifferspecialisten, Tempo, Ingo, Pizzans Hus) finns i `grythyttan-world.json` som rådata; de renderas INTE som labels i spelet (verifierat: ingen `b.name`-rendering i `strategic/` bortsett från `Hyttebanken` som är ett egennamn för ett påhittat företag).
- Hus vid torget (`vw-torget-*` eller Skolgatan 4/5 + Torget 4) är ritade i D19b men inte kopplade till specifika OSM-id:er i denna commit — ligger kvar som flaggat för D19c.



Inventering av varje byggnad i Grythyttan-byn som renderas i spelet, med
status (riktig modell eller platshållare) och referensbilder. Underlag till
Design för D19b (Del 1 av D19 som väntar på denna fil, inte tvärtom).

Källa:
- **Kartdata**: `frontend/src/strategic/data/grythyttan-world.json` — 316 byggnader + 25 landmärken + 6 vattendrag från OSM-exporten.
- **Landmärkesnamn**: `grythyttan-world.json > landmarks[]` (de 25 namngivna platserna).
- **Byggnadsmodell**: `frontend/src/strategic/content/world.ts > LANDMARK_BUILDING_IDS` (handcrafted modeller) + `PLAYER_BUSINESS_BUILDING_IDS`.

**Nuvarande status**: endast en handfull byggnader har egna tecknade modeller eller riktig takform. Resten renderas som enkla lådor med OSM-polygon + genomsnittlig höjd — det vi kallar **platshållare** i den här inventeringen.

---

## 1. Namngivna byggnader (24 st från OSM + handcrafted)

Alla 24 har ett namn från OSM eller lagt till för hand. Modell-statusen är "platshållare" tills D19b levererar en riktig teckning.

| # | id | Namn | Kind | Modell | Referensbild i repot |
|---|---|---|---|---|---|
| 1 | `w193810921` | **Kärnhuset** | university | 🧱 platshållare | `documentation/references/grythyttan bilder/` — flera skärmdumpar från juli 2026 |
| 2 | `w193810975` | **Måltidens hus** | university | 🧱 platshållare (enkel låda; D13 har tecknad skiss men ej i 3D) | Design D13a + `documentation/game-design/MALTIDENS_HUS_EDUCATIONAL_ARCHITECTURE.md` |
| 3 | `w598989255` | **Pizzerian** (OSM-namn *Pizzans Hus* behålls i data; visas i spelet som *pizzerian* utan skylt per D19b) | yes (amenity=restaurant) | 🧱 platshållare | `grythyttan bilder/` |
| 4 | `w611766160` | **Herrgården Grythyttan** | yes | 🧱 platshållare | `grythyttan bilder/` |
| 5 | `w614554207` | **Bensinmacken** (OSM-namn *Ingo* behålls i data; visas utan skylt per D19b) | roof (amenity=fuel) | 🧱 platshållare | `grythyttan bilder/` |
| 6 | `w869907961` | **Grythyttans Kyrka** | church (place_of_worship) | 🧱 platshållare | `grythyttan bilder/` — kyrkans röda tegel + torn syns på bilder |
| 7 | `w869907964` | **Grythyttans Gästgivaregård** | hotel | 🧱 platshållare | `grythyttan bilder/` |
| 8 | `w870510841` | **Grythyttans Gamla Järnvägsstation** | train_station | 🧱 platshållare | `grythyttan bilder/` |
| 9 | `w1239628613` | **Industribyggnaden vid Lokavägen** (OSM-namn *Swedecote* behålls i data; i spelet visas den utan företagsskylt per D19b LEVERANSNOT öppen fråga 2) | industrial | 🏗 D19b ritad fotavtryck (117,6 × 76,1 m), höjd 8 m neutral placeholder | — (se §3 nedan) |
| 10 | `w1250001245` | **Lanthandeln** (OSM-namn *Tempo* behålls i data; visas utan skylt per D19b) | yes | 🧱 platshållare | `grythyttan bilder/` |
| 11 | `w1422743880` | **Länsmansgården** | yes | 🧱 platshållare | `grythyttan bilder/` |
| 12 | `r17025286` | **Grythyttans Reningsverk** | industrial | 🧱 platshållare | — |
| 13 | `vw-qvarn` | **Grythytte Qvarn** | historic | 🧱 platshållare | `grythyttan bilder/` — kvarnen med vattenränna |
| 14 | `vw-stalmobler` | **Stålmöbler-byggnaden** (OSM-namn *Grythyttan Stålmöbler* behålls i data; visas utan skylt per D19b) | house | 🧱 platshållare | — |
| 15 | `vw-solidfeet` | **Fabrikshuset vid Prästgatan** (OSM-namn *SolidFeet* behålls i data; visas utan skylt per D19b) | house | 🧱 platshållare | — |
| 16 | `vw-icopal` | **Skifferverket** (OSM-namn *Icopal Skifferverk* behålls i data; visas utan skylt per D19b) | industrial | 🧱 platshållare | — |
| 17 | `vw-takskiffer` | **Takskifferverkstaden** (OSM-namn *Takskifferspecialisten AB* behålls i data; visas utan skylt per D19b) | industrial | 🧱 platshållare | — |
| 18 | `vw-grythyttevikens-skiffertak` | **Skiffertaksfabriken** (OSM-namn *Grythyttevikens Skiffertak AB* behålls i data; visas utan skylt per D19b) | industrial | 🧱 platshållare | — |
| 19–24 | `vw-bv-*` | **Badvägens hus** (6 st, bostad + boathouse + tree-cluster) | house/outbuilding | 🧱 platshållare | `grythyttan bilder/` |

**Playarens foodtruck-plats** (ej en byggnad med namn): `w869907975` i `PLAYER_BUSINESS_BUILDING_IDS` — det 2D-kafé-förlag som skulle bli spelarens krog i framtiden. Byggnaden nämns utan namn i OSM men har en fotavtryck på torget.

## 2. Övriga 292 byggnader utan namn

Fördelning per kind (OSM-tagg):

| kind | antal | status |
|---|---|---|
| `yes` | 156 | 🧱 platshållare, kind är OSM-default för "det är en byggnad" |
| `house` | 80 | 🧱 platshållare (privata bostäder) |
| `residential` | 26 | 🧱 platshållare |
| `industrial` | 20 | 🧱 platshållare (bl.a. Swedecote) |
| `school` | 9 | 🧱 platshållare (skolkomplexet söder) |
| `apartments` | 8 | 🧱 platshållare |
| `outbuilding` | 6 | 🧱 platshållare |
| `university` | 2 | 🧱 platshållare (Måltidens hus + Kärnhuset) |
| `detached` | 2 | 🧱 platshållare |
| `shed`, `roof`, `church`, `hotel`, `train_station`, `historic` | 6 totalt | 🧱 platshållare (de flesta namngivna i §1) |

Alla 292 renderas med samma procedurella metod: polygon-extrudering till en genomsnittlig taknivå (ingen specifik takform, inga fönster).

## 3. Den stora bruna lådan vid Lokavägen och sjön

**Anders skärmbild 2026-12-20 kl. 11.55**: en brun låda med röd kant vid Lokavägen och sjön.

**Svar enligt kartdatan**: det är med största sannolikhet **Swedecote** (`w1239628613`, OSM-namn *Swedecote*, kind `industrial`).

Bevisunderlag:
- **Center-koordinater (OSM-lokalt koordinatsystem)**: `(24.8, 283.8)`. Lokavägen passerar precis förbi — vägen kör `(378, 51) → (-471, 472)` med en gren till `(-436, 821)`. Swedecotes nord-sydliga position ligger mitt på Lokavägens nordvästliga färd.
- **Yta**: bbox-arean är `117,6 × 76,1 m ≈ 8 950 m²` enligt OBB-mätningen i `ORDER_164_BYGGNAD_PER_KLASS_KARTLAGGNING.md` §3 — den **enda** byggnaden i Grythyttan som rymmer gästgiveriets fulla mått (51,85 × 51,5 m).
- **"Brun låda med röd kant"**: den procedurella extruderingen använder en varm beige-brun färg för generiska byggnader + en mörkröd linje vid taket; industriell kind ger en större/plattare form än bostäder, därav "stor låda".
- **Nära sjön**: det närmaste större vattendraget i spelets kartdata är `Torrvarpen` (center `-1206, 2579`) — långt bort. Men ett mindre, onamngivet vatten finns vid `(370.6, 268.1)` i world-datan; det ligger **90 m sydost om Swedecote**. Det är sannolikt det "sjön" i skärmbilden refererar till.

**Alternativ-kandidat** om det inte är Swedecote: **Grythyttans Reningsverk** (`r17025286`, kind `industrial`) vid `(365.3, 329.3)`, längre norr längs Lokavägen. Mindre men också industriell och nära det onamngivna vattnet.

**Rekommendation**: D19b bör skilja Swedecote från Reningsverket med egna skisser eftersom båda ligger inom samma kvartets synfält och båda renderas som anonyma bruna lådor idag.

## 4. Referensbilder i repot (från sommarens tvilling-arbete)

92 skärmbilder i `documentation/references/grythyttan bilder/` (från 2026-07-20 till ~2026-07-26), och Design D13 (Måltidens hus) + arkiv under `documentation/archive/world-wp02/`. Fotografi-kataloger per byggnad:

| Byggnad | Referensbild/katalog |
|---|---|
| Måltidens hus | Gatubilder `grythyttan bilder/Skärmavbild 2026-07-26 kl. 15.57.24.png` (5 Kvarnvägen) + 15.56.43 (2 Sörälgsvägen), 15.57.12 (Kvarnvägen), 15.56.25 (Lokavägen på avstånd). *(D19b LEVERANSNOT rättelse: inventeringen hänvisade fel till D13; gatubilderna visar den riktiga byggnaden)* |
| Kärnhuset | **Ingen bild identifierar Kärnhuset** *(D19b LEVERANSNOT rättelse: campus-paviljongen på bild 07-26 15.56.59 är inte bekräftat Kärnhuset)* |
| Kyrkan | `grythyttan bilder/Skärmavbild 2026-07-26 kl. 15.53.31.png` (slutet av Skolgatan, på långt håll). *(D19b LEVERANSNOT rättelse: 15.56.* visar Lokavägen/campus/Måltidens hus, inte kyrkan; nya närbilder behövs från alla sidor)* |
| Gästgivaregården | `grythyttan bilder/Skärmavbild 2026-07-26 kl. 16.00.26.png` (1 Prästgatan, mot torget), 16.00.16 (3 Prästgatan), 15.59.26, 15.59.53. *(D19b LEVERANSNOT rättelse: 07-23 13.00.06 var en skärmbild från annat verktyg; gatubilderna 16.00.*-serien är rätt)* |
| Grythytte Qvarn | **Ingen bild identifierar Qvarn säkert** *(D19b LEVERANSNOT: 07-24 17.06.51 är en skärmbild från vårt eget spel (TRIAGE kategori B), inte foto av byggnaden; nytt foto behövs)* |
| Järnvägsstationen | `grythyttan bilder/` — bara spåret och röda hus på avstånd (16.02.33, 16.11.23); inga närbilder av stationshuset |
| Herrgården | `grythyttan bilder/` — 8 Skolgatan (16.01.34) visar en vit herrgårdsliknande villa, **men inte bekräftat att det är Herrgården** |
| Lanthandeln (f.d. Tempo) | `grythyttan bilder/Skärmavbild 2026-07-26 kl. 16.10.10.png` (Skolgatan 4) — ortsbilder från torget |
| Pizzerian (f.d. Pizzans Hus) | `grythyttan bilder/` — ortsbilder från torgets norra del; inga närbilder bekräftade |
| Bensinmacken (f.d. Ingo) | `grythyttan bilder/` — tak + pump synligt |
| Länsmansgården | `grythyttan bilder/` — historisk träbyggnad |
| Badvägens hus | `grythyttan bilder/` — flera lakeshore + tree-cluster-vyer (16.12.06 och 16.29.01–16.31.11) |
| Industribyggnaden vid Lokavägen (f.d. Swedecote) | **Foto saknas** — bara kartan (`grythyttan bilder/Skärmavbild 2026-07-26 kl. 15.26.52.png`). D19b ritade bara fotavtrycket (117,6 × 76,1 m); fasad + höjd är okända, placeholder 8 m tills fotona finns från Lokavägen och sjön |
| Reningsverket | **Foto saknas** — Design behöver nytt foto |

**Flaggat**: 24 namngivna byggnader har bilder; de 292 övriga (anonyma `yes`/`house`/`residential`-kinds) har inga referensbilder eftersom Design inte behöver skissa dem individuellt — de utgör byns backgrund och kan stanna som platshållare tills Design vill skilja dem.

## 5. Sammanfattning för Anders

- **316 byggnader totalt**, varav **24 namngivna** och **292 anonyma**.
- **Alla** renderas idag som platshållare (procedurell extrudering). Ingen byggnad har en specifik tecknad modell.
- **Prioritet för D19b (förslag)**: Måltidens hus, Grythyttans Kyrka, Grythyttans Gästgivaregård, Kärnhuset, Grythytte Qvarn, Grythyttans Gästgivaregård, Grythyttans Gamla Järnvägsstation, Länsmansgården, Pizzans Hus, Herrgården — 10 landmärken som styr visuellt "Grythyttan" på nivå Byn.
- **Den stora bruna lådan vid Lokavägen och sjön** = **Swedecote** (industrial, 8950 m², största byggnaden i hela kartdatan) — i andra hand Grythyttans Reningsverk som sitter 60 m nord.
- **Referensbilder** finns i `documentation/references/grythyttan bilder/` (92 st från sommaren 2026) för de flesta namngivna byggnader. Undantag: Swedecote + Reningsverket — Design behöver ta nya foton.
- **ORDER 404 Del 2+3** (människorna) kan köra i parallel med D19b; byggnaderna påverkar inte människornas flöde.
