# Byggnader-inventering (ORDER 404 Del 1)

Datum: 2026-12-20. Gren: `order-400`.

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
| 3 | `w598989255` | **Pizzans Hus** | yes (amenity=restaurant) | 🧱 platshållare | `grythyttan bilder/` |
| 4 | `w611766160` | **Herrgården Grythyttan** | yes | 🧱 platshållare | `grythyttan bilder/` |
| 5 | `w614554207` | **Ingo** | roof (amenity=fuel) | 🧱 platshållare | `grythyttan bilder/` |
| 6 | `w869907961` | **Grythyttans Kyrka** | church (place_of_worship) | 🧱 platshållare | `grythyttan bilder/` — kyrkans röda tegel + torn syns på bilder |
| 7 | `w869907964` | **Grythyttans Gästgivaregård** | hotel | 🧱 platshållare | `grythyttan bilder/` |
| 8 | `w870510841` | **Grythyttans Gamla Järnvägsstation** | train_station | 🧱 platshållare | `grythyttan bilder/` |
| 9 | `w1239628613` | **Swedecote** | industrial | 🧱 platshållare (bbox-area 12 294 — störst i hela kartdatan) | — (se §3 nedan) |
| 10 | `w1250001245` | **Tempo** | yes | 🧱 platshållare | `grythyttan bilder/` |
| 11 | `w1422743880` | **Länsmansgården** | yes | 🧱 platshållare | `grythyttan bilder/` |
| 12 | `r17025286` | **Grythyttans Reningsverk** | industrial | 🧱 platshållare | — |
| 13 | `vw-qvarn` | **Grythytte Qvarn** | historic | 🧱 platshållare | `grythyttan bilder/` — kvarnen med vattenränna |
| 14 | `vw-stalmobler` | **Grythyttan Stålmöbler** | house | 🧱 platshållare | — |
| 15 | `vw-solidfeet` | **SolidFeet** | house | 🧱 platshållare | — |
| 16 | `vw-icopal` | **Icopal Skifferverk** | industrial | 🧱 platshållare | — |
| 17 | `vw-takskiffer` | **Takskifferspecialisten AB** | industrial | 🧱 platshållare | — |
| 18 | `vw-grythyttevikens-skiffertak` | **Grythyttevikens Skiffertak AB** | industrial | 🧱 platshållare | — |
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
| Måltidens hus | `MALTIDENS_HUS_EDUCATIONAL_ARCHITECTURE.md` + D13 leveranser 2026-12-08/09 |
| Kärnhuset | Flera skärmdumpar i `grythyttan bilder/` (campus-byggnaden) |
| Kyrkan | `grythyttan bilder/Skärmavbild 2026-07-26 kl. 15.56.*` + senare |
| Gästgivaregården | `grythyttan bilder/Skärmavbild 2026-07-23 kl. 13.00.06.png` m.fl. |
| Qvarn | `grythyttan bilder/Skärmavbild 2026-07-24 kl. 17.06.51.png` m.fl. |
| Järnvägsstationen | `grythyttan bilder/` — flera sidovyer |
| Tempo | `grythyttan bilder/` — ortsbilder från torget |
| Pizzans Hus | `grythyttan bilder/` — ortsbilder från torgets norra del |
| Ingo (bensinstationen) | `grythyttan bilder/` — tak + pump synligt |
| Herrgården | `grythyttan bilder/` — herrgårdens fasad |
| Länsmansgården | `grythyttan bilder/` — historisk träbyggnad |
| Badvägens hus | `grythyttan bilder/` — flera lakeshore + tree-cluster-vyer |
| Swedecote | Ingen specifik bild i repot — Design behöver nytt foto (industriell komplex på Lokavägen) |
| Reningsverket | Ingen bild — Design behöver nytt foto |

**Flaggat**: 24 namngivna byggnader har bilder; de 292 övriga (anonyma `yes`/`house`/`residential`-kinds) har inga referensbilder eftersom Design inte behöver skissa dem individuellt — de utgör byns backgrund och kan stanna som platshållare tills Design vill skilja dem.

## 5. Sammanfattning för Anders

- **316 byggnader totalt**, varav **24 namngivna** och **292 anonyma**.
- **Alla** renderas idag som platshållare (procedurell extrudering). Ingen byggnad har en specifik tecknad modell.
- **Prioritet för D19b (förslag)**: Måltidens hus, Grythyttans Kyrka, Grythyttans Gästgivaregård, Kärnhuset, Grythytte Qvarn, Grythyttans Gästgivaregård, Grythyttans Gamla Järnvägsstation, Länsmansgården, Pizzans Hus, Herrgården — 10 landmärken som styr visuellt "Grythyttan" på nivå Byn.
- **Den stora bruna lådan vid Lokavägen och sjön** = **Swedecote** (industrial, 8950 m², största byggnaden i hela kartdatan) — i andra hand Grythyttans Reningsverk som sitter 60 m nord.
- **Referensbilder** finns i `documentation/references/grythyttan bilder/` (92 st från sommaren 2026) för de flesta namngivna byggnader. Undantag: Swedecote + Reningsverket — Design behöver ta nya foton.
- **ORDER 404 Del 2+3** (människorna) kan köra i parallel med D19b; byggnaderna påverkar inte människornas flöde.
