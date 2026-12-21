# Byggnader-inventering (ORDER 404 Del 1)

Datum: 2026-12-20, uppdaterad 2026-12-21 efter D19b-leveransen. Gren: `order-400`.

**Uppdatering 2026-12-21 (D19b v3 — ritningen i 3D, inte lådorna):**

Tidigare commits bytte bara höjd och fasadfärg på OSM-lådorna. Det räknas inte som att "bygga D19b". Den här revideringen ersätter lådorna med en Three.js-översättare av `bygg.js`-primitiverna (`src/strategic/scene/d19b/`):

- **`models.ts`** — port av `M.maltid`, `M.gast`, `M.kyrkan` till TypeScript (samma siffror som leveransens `bygg.js`, inte gissade).
- **`translate.ts`** — varje primitiv har sin Three.js-motsvarighet: `box` → `BoxGeometry` + per-vägg fönster, `gable` → takfall + gavlar via `BufferGeometry`, `hip` → fyra takytor, `pyr` → spetsigt torntak, `cyl` → `CylinderGeometry` med fönsterrader, `cone` → spire, `slab` → lutande skiva, `mansard` → brutet tak, `tiles` → mosaik för glastaket, `beam` → lutande stolpar (Sevillapaviljongens träd-pelare), plus `tree`/`lamp`/`parasol`/`stone`/`ball` som enkla formelprops.
- **`D19bBuildings.tsx`** — React-komponent som monteras i `StrategicScene.tsx`. Varje modell översätts till en `THREE.Group`, centreras på OSM-polygonens centroid och roteras efter polygonens längsta kant (OBB-vinkeln). Fotavtrycket följer alltid kartdatan.
- **Kärnhuset** (`w193810921`) är inte ritat i D19b (foton saknas), så den ligger kvar som `KarnhusetD2Pass5` i `CraftedLandmarksD2.tsx`. Tidigare kommits höjdoverride är ångrad.
- **Industribyggnaden vid Lokavägen** (`w1239628613`) — `unknown: true` i D19b v3. Renderas som en neutral grå box via `OsmBuildings.tsx > d19bOverride` tills fotona finns. Fotavtrycket 117,6 × 76,1 m följer OSM.

**Mappning OSM-id → D19b-modell (i D19bBuildings `PLACEMENTS`):**
| OSM-id | Byggnad | Fil |
|---|---|---|
| `w193810975` | Måltidens hus / Sevillapaviljongen | `models.ts > MALTID` |
| `w869907964` | Gästgivaregården | `models.ts > GAST` |
| `w869907961` | Kyrkan | `models.ts > KYRKAN` |

De tidigare `ChurchLandmark`, `MaltidensHusPass2` och `GastgivaregardPass2` (i `CraftedLandmarks.tsx`) är inte längre monterade — D19b ersätter dem.

**Campus-paviljongen och husen vid torget** är ritade i `bygg.js` men inte mappade till specifika OSM-id:er än. LEVERANSNOT v3 öppen fråga: "Campus-paviljongen heter *campus-paviljongen* tills den är bekräftad. Den är inte Kärnhuset." Torgets fyra hus ska enligt LEVERANSNOT "följa kartdatan"; mappningen kräver att vi plockar OSM-id:erna per hus. Flaggat för D19c.

- **Kvällsljus** (`VillageWindows.tsx`): fönstren tänds bara i hus som är öppna eller där någon bor. `D19B_DARK_IDS` släcker campus-paviljongen (w193810921), lanthandeln (w1250001245), torgets långhus (w869907962) och Guldkringlans del (w869907963). Kyrkan (kind=church) och Industribyggnaden (kind=industrial) är redan automatiskt mörka — de saknar `HOME_KINDS`/`VENUE_BUILDINGS`/skol-matchning. Måltidens hus (university) och Gästgivaregården (hotellets-matsal-venue + rum) lyser.
- Företagsnamn i visible UI-text: inga. OSM-namn (Swedecote, Icopal, Takskifferspecialisten, Tempo, Ingo, Pizzans Hus) finns i `grythyttan-world.json` som rådata; de renderas INTE som labels i spelet.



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
| 1 | `w193810921` | **Kärnhuset** | university | 🧱 platshållare | `documentation/references/district-2/karnhuset/` — bara text, inga foton (D19b v2 ritar inte Kärnhuset) |
| 2 | `w193810975` | **Måltidens hus / Sevillapaviljongen** | university | 🏗 D19b v2 ritad | `documentation/references/district-1/maltidenshus/uploaded/` |
| 3 | `w598989255` | **Pizzerian** (OSM-namn *Pizzans Hus* behålls i data; visas i spelet utan skylt per D19b) | yes (amenity=restaurant) | 🧱 platshållare | `documentation/references/grythyttan bilder/` — foto saknas enligt D19b v2 |
| 4 | `w611766160` | **Herrgården Grythyttan** | yes | 🧱 platshållare | `documentation/references/grythyttan bilder/` — foto saknas enligt D19b v2 |
| 5 | `w614554207` | **Bensinmacken** (OSM-namn *Ingo* behålls i data; visas utan skylt per D19b) | roof (amenity=fuel) | 🧱 platshållare | `documentation/references/grythyttan bilder/` |
| 6 | `w869907961` | **Grythyttans Kyrka** | church (place_of_worship) | 🏗 D19b v2 ritad | `documentation/references/district-1/kyrka/uploaded/` |
| 7 | `w869907964` | **Grythyttans Gästgivaregård** | hotel | 🏗 D19b v2 ritad | `documentation/references/district-1/gastgivaregard/uploaded/` |
| 8 | `w870510841` | **Grythyttans Gamla Järnvägsstation** | train_station | 🧱 platshållare | `documentation/references/grythyttan bilder/` |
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

## 4. Referensbilder i repot

Per D19b v2-leveransen (2026-12-21) har Anders laddat upp nya foton i
`documentation/references/district-1/`. D19b-ritningarna följer dessa foton.
`grythyttan bilder/` kvarstår som sekundär källa för de hus som ännu saknar
district-1-foton. Allt i D19b v2 är ritat från grunden — museibilder och
vykort (`torget 3.jpg` m.fl.) är bara förlagor.

| Byggnad | Referensbild/katalog |
|---|---|
| Måltidens hus / Sevillapaviljongen | `documentation/references/district-1/maltidenshus/uploaded/` — `maltidens-hus-i-norden 1.jpg`, `2.jpg`, `3.jpg`. Kompletterande gatubilder i `grythyttan bilder/` (07-26 15.57.24, 15.56.43, 15.57.12) |
| Kyrkan | `documentation/references/district-1/kyrka/uploaded/` — `kyrkan.jpg`, `kyrkan.jpeg`, `kyrkan2.jpeg`. Kompletterande gatubild `grythyttan bilder/07-26 15.53.31` (Skolgatans slut, på avstånd) |
| Gästgivaregården | `documentation/references/district-1/gastgivaregard/uploaded/` — `gästgiveriet.jpeg`, `gästgiveriet 4.jpeg`, `gästgiveriet3.jpeg` (innergården), `gästgibveriet på prästgatan.jpeg` (vinter). Kompletterande gatubilder `grythyttan bilder/07-26 16.00.26`, `16.00.16`, `15.59.26`, `15.59.53` |
| Husen vid torget | `documentation/references/district-1/torget/uploaded/` — `torget.jpeg`, `torget2.jpeg`, `torget 3.jpg` (museum/vykort, förlaga). Kaféhuset Guldkringlan separat: `documentation/references/district-1/guldkringlan/uploaded/guldkringlan2.jpg`, `guldkringlan vid torget.jpg`. Kompletterande gatubilder `grythyttan bilder/07-26 16.10.00`, `16.10.10`, `16.00.38` |
| Campus-paviljongen | Bara gatubild `grythyttan bilder/07-26 15.56.59`. D19b: namnet är "campus-paviljongen" (inte bekräftat Kärnhuset). Inga foton i district-1 ännu |
| Kärnhuset | `documentation/references/district-2/karnhuset/` har text men inga foton. D19b v2 ritar inte Kärnhuset (följer anteckningarna, gissar inte) |
| Grythytte Qvarn | **Foto saknas** — `grythyttan bilder/07-24 17.06.51` var skärmbild från vårt eget spel (TRIAGE kategori B), inte foto av byggnaden |
| Järnvägsstationen | `grythyttan bilder/` — bara spåret och röda hus på avstånd (16.02.33, 16.11.23); inga närbilder av stationshuset |
| Herrgården | **Foto saknas** — `grythyttan bilder/08 Skolgatan (16.01.34)` visar en vit villa men inte bekräftat Herrgården |
| Lanthandeln (Skolgatan 4) | `grythyttan bilder/07-26 16.10.10` (ortsbilder från torget). Ingen skylt eller företagsnamn i spelet |
| Pizzerian | **Foto saknas** — `grythyttan bilder/` har bara ortsbilder från torgets norra del |
| Bensinmacken | `grythyttan bilder/` — tak + pump synligt. Ingen skylt eller företagsnamn i spelet |
| Länsmansgården | `grythyttan bilder/` — historisk träbyggnad |
| Badvägens hus | `grythyttan bilder/` — flera lakeshore + tree-cluster-vyer (16.12.06, 16.29.01–16.31.11) |
| Industribyggnaden vid Lokavägen | **Foto saknas** — bara kartan (`grythyttan bilder/07-26 15.26.52`). D19b v2 ritar bara fotavtrycket (117,6 × 76,1 m); fasad + höjd är okända, platshållare 8 m tills fotona finns |
| Reningsverket | **Foto saknas** — Design behöver nytt foto |

**Flaggat**: 24 namngivna byggnader har bilder; de 292 övriga (anonyma `yes`/`house`/`residential`-kinds) har inga referensbilder eftersom Design inte behöver skissa dem individuellt — de utgör byns backgrund och kan stanna som platshållare tills Design vill skilja dem.

## 5. Sammanfattning för Anders

- **316 byggnader totalt**, varav **24 namngivna** och **292 anonyma**.
- **Alla** renderas idag som platshållare (procedurell extrudering). Ingen byggnad har en specifik tecknad modell.
- **Prioritet för D19b (förslag)**: Måltidens hus, Grythyttans Kyrka, Grythyttans Gästgivaregård, Kärnhuset, Grythytte Qvarn, Grythyttans Gästgivaregård, Grythyttans Gamla Järnvägsstation, Länsmansgården, Pizzans Hus, Herrgården — 10 landmärken som styr visuellt "Grythyttan" på nivå Byn.
- **Den stora bruna lådan vid Lokavägen och sjön** = **Swedecote** (industrial, 8950 m², största byggnaden i hela kartdatan) — i andra hand Grythyttans Reningsverk som sitter 60 m nord.
- **Referensbilder** finns i `documentation/references/grythyttan bilder/` (92 st från sommaren 2026) för de flesta namngivna byggnader. Undantag: Swedecote + Reningsverket — Design behöver ta nya foton.
- **ORDER 404 Del 2+3** (människorna) kan köra i parallel med D19b; byggnaderna påverkar inte människornas flöde.
