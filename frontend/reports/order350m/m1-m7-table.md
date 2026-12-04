# M1-M7 (20 frön, order-350m)

## M1 — kunniga (klok/läsaren/mentorn) > svaga (halva/halvbra/ignorerar/slarvig) i eget kapital

- **torget**: PASS
- **kallaren**: PASS
- **kallaren-aw**: PASS
- **salongen**: PASS
- **glashornet**: PASS
- **vagnen**: PASS

## M2 — ignorerar/ignorerarUtbildad inte i top 3 i någon lokal

- **torget**: PASS
- **kallaren**: PASS
- **kallaren-aw**: PASS
- **salongen**: PASS
- **glashornet**: PASS
- **vagnen**: PASS

## M3 — mentornVinbar@torget ≥ startkapital 82 000

- **torget**: PASS: mentornVinbar meanEquity=181236 vs start 82000

## M4 — bistro sänker aldrig mentorn (dvs. mentorn ≥ bistro)

- **torget**: PASS
- **kallaren**: FAIL: mentorn=490074 < mentornVinbar=495994
- **kallaren-aw**: FAIL: mentorn=444494 < mentornVinbar=454934
- **salongen**: PASS
- **glashornet**: PASS
- **vagnen**: PASS

## M5 — svaga ≤ 60 % av kunniga i vagnen (eget kapital, snitt)

- **vagnen**: PASS: svaga snitt 180608 / kunniga snitt 380561 = 47%

## M6 — längsta svaret rätt ≤ 30 %, ratio ≤ 20 % (per paviljong och språk)

Testat separat via `order343Langd.test.ts` — ORDER 350A: 184 tester passerar.

## M7 — "välj längst"-spelaren klarar inget bronsprov (20 försök per paviljong)

Testat separat via `order350aM7LongestFails.test.ts` — 8/8 pass.

## Rådata

### torget
- soigne: meanEquity=2721394, closed=0/20
- stjarna: meanEquity=560891, closed=0/20
- bistro: meanEquity=560891, closed=0/20
- forsiktig: meanEquity=499570, closed=0/20
- enkel: meanEquity=448145, closed=0/20
- klok: meanEquity=434691, closed=0/20
- mentorn: meanEquity=324210, closed=0/20
- lasare: meanEquity=324210, closed=0/20
- per: meanEquity=185565, closed=0/20
- mentornVinbar: meanEquity=181236, closed=0/20
- rimlig: meanEquity=119184, closed=0/20
- ignorerarUtbildad: meanEquity=51030, closed=0/20
- halvbra: meanEquity=-15151, closed=20/20
- halva: meanEquity=-43305, closed=20/20
- ignorerar: meanEquity=-44099, closed=20/20
- slarvig: meanEquity=-73336, closed=20/20

### kallaren
- soigne: meanEquity=1362783, closed=0/20
- stjarna: meanEquity=719336, closed=0/20
- bistro: meanEquity=719336, closed=0/20
- enkel: meanEquity=673992, closed=0/20
- klok: meanEquity=544472, closed=0/20
- forsiktig: meanEquity=542275, closed=0/20
- mentornVinbar: meanEquity=495994, closed=0/20
- mentorn: meanEquity=490074, closed=0/20
- lasare: meanEquity=444494, closed=0/20
- per: meanEquity=359177, closed=0/20
- rimlig: meanEquity=288373, closed=0/20
- ignorerarUtbildad: meanEquity=72053, closed=0/20
- halvbra: meanEquity=-21861, closed=20/20
- ignorerar: meanEquity=-24368, closed=13/20
- halva: meanEquity=-43974, closed=20/20
- slarvig: meanEquity=-108710, closed=20/20

### kallaren-aw
- soigne: meanEquity=1824606, closed=0/20
- enkel: meanEquity=639858, closed=0/20
- stjarna: meanEquity=534003, closed=0/20
- bistro: meanEquity=534003, closed=0/20
- forsiktig: meanEquity=482254, closed=0/20
- mentornVinbar: meanEquity=454934, closed=0/20
- mentorn: meanEquity=444494, closed=0/20
- lasare: meanEquity=444494, closed=0/20
- klok: meanEquity=420628, closed=0/20
- per: meanEquity=312932, closed=0/20
- rimlig: meanEquity=254846, closed=0/20
- ignorerarUtbildad: meanEquity=54966, closed=0/20
- halvbra: meanEquity=-22892, closed=20/20
- ignorerar: meanEquity=-34428, closed=15/20
- halva: meanEquity=-47817, closed=20/20
- slarvig: meanEquity=-110007, closed=20/20

### salongen
- soigne: meanEquity=1658281, closed=0/20
- lasare: meanEquity=609065, closed=0/20
- enkel: meanEquity=597176, closed=0/20
- stjarna: meanEquity=561458, closed=0/20
- bistro: meanEquity=561458, closed=0/20
- forsiktig: meanEquity=488977, closed=0/20
- klok: meanEquity=482009, closed=0/20
- mentorn: meanEquity=418612, closed=0/20
- mentornVinbar: meanEquity=281585, closed=0/20
- rimlig: meanEquity=235503, closed=0/20
- per: meanEquity=230965, closed=0/20
- ignorerarUtbildad: meanEquity=55348, closed=0/20
- halvbra: meanEquity=-19801, closed=20/20
- ignorerar: meanEquity=-41824, closed=19/20
- halva: meanEquity=-59716, closed=20/20
- slarvig: meanEquity=-101649, closed=20/20

### glashornet
- soigne: meanEquity=2105326, closed=0/20
- lasare: meanEquity=929819, closed=0/20
- enkel: meanEquity=802667, closed=0/20
- mentorn: meanEquity=487927, closed=0/20
- klok: meanEquity=375689, closed=0/20
- stjarna: meanEquity=372781, closed=0/20
- bistro: meanEquity=372781, closed=0/20
- forsiktig: meanEquity=368164, closed=0/20
- per: meanEquity=267711, closed=0/20
- mentornVinbar: meanEquity=248018, closed=0/20
- rimlig: meanEquity=240368, closed=0/20
- ignorerarUtbildad: meanEquity=48748, closed=1/20
- halvbra: meanEquity=-27521, closed=20/20
- ignorerar: meanEquity=-60663, closed=20/20
- halva: meanEquity=-65989, closed=20/20
- slarvig: meanEquity=-101543, closed=20/20

### vagnen
- soigne: meanEquity=2460668, closed=0/20
- stjarna: meanEquity=567796, closed=0/20
- bistro: meanEquity=567796, closed=0/20
- forsiktig: meanEquity=477554, closed=0/20
- enkel: meanEquity=450621, closed=0/20
- klok: meanEquity=441691, closed=0/20
- mentorn: meanEquity=349996, closed=0/20
- lasare: meanEquity=349996, closed=0/20
- ignorerar: meanEquity=239180, closed=0/20
- ignorerarUtbildad: meanEquity=239180, closed=0/20
- mentornVinbar: meanEquity=209078, closed=0/20
- halva: meanEquity=194644, closed=0/20
- per: meanEquity=190519, closed=0/20
- halvbra: meanEquity=147069, closed=0/20
- slarvig: meanEquity=141538, closed=0/20
- rimlig: meanEquity=121647, closed=0/20

