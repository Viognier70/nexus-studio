# ORDER 350B4 — Soigne-utredning

**Gren:** `order-350b4` från `order-350b2` (`0933020c`).

**Status:** Utredning av om `soigne` är ett kryphål (B5 i ORDER 350). **Slutsats: Soigne är en giltig spelartyp, inte ett kryphål. Ingen kod-ändring.**

---

## Vad är soigne i harnessen?

`frontend/src/strategic/testHarness/__tests__/order296Karnan.test.ts:113`:

```ts
soigne: (s0) => ({
  stock: 'none',
  scenarioAnswer: 'skill',
  pins: 'wise',
  exams: nextStarExam(s0),
  actions: (s) => [...wiseShop(), { type: 'BUY_ITEMS', items: SOIGNE_BASKET }, ...hand(s)]
}),
```

Där `SOIGNE_BASKET` är (balance.ts rad 108):

```ts
const SOIGNE_BASKET: Record<string, number> = {
  'game-plate': 16,
  'lamb-plate': 12,
  'chanterelle-toast': 8,
  'fine-wine-glass': 30,
  'fine-wine-bottle': 4,
  'alcohol-free-glass': 6
};
```

**Spelaren:** köper en dyr/exklusiv varukorg varje morgon (viltkött, lammkött, kantarelltoast, fina viner), väljer klokt i butiken (wiseShop), sätter kloka pins (wise), svarar med skill på raketer, tar proven mot stjärnan.

---

## Kan en människa göra samma sak?

Jag gick igenom varje handling:

| Handling | Kan spelaren göra det själv? | Hur |
|---|---|---|
| `wiseShop()` köpa SHOP-förmågor i rätt ordning | **Ja** | Butiken (`src/strategic/ui/host/ShopScreen.tsx`); kräver krediter som spelaren får genom paviljongerna. |
| `SOIGNE_BASKET` köpa specifika varor varje morgon | **Ja** | Morgonrutans "varor" (`src/strategic/ui/morning/MorningScreen.tsx`); varor väljs genom köp/satsning. Mängderna i basket är rimliga (16 porsjoner viltkött är en kvälls försäljning). |
| `scenarioAnswer: 'skill'` (klok svaromellan 60–80 % rätt) | **Ja** | En spelare som kan sitt ämne svarar klokt. 'skill' är `ROCKET_SKILL`-sannolikhet ur fröet, modellerar "en kunnig spelare" (ORDER 296e). |
| `pins: 'wise'` välja kloka handgrepp | **Ja** | Hovmästarens nålar (`src/strategic/ui/service/HostPanel.tsx`); kloka val är bara val. |
| `nextStarExam(s0)` ta prov mot stjärnan | **Ja** | Paviljongerna är öppna. Kräver silver i två paviljonger för Teatern. |
| `hand(s)` anlita en extra hand när backlog | **Ja** | Morgonrutans HIRE_PREP_HAND. |

**Alla handlingar är tillgängliga via det vanliga gränssnittet. Inget krävs en flagga eller en genväg som spelaren inte kan nå.**

---

## Är soigne en testtyp utan motsvarighet?

Nej. Soigne är en **kombination av val** som en spelare kan göra: satsa på en dyr meny, välja klokt, ta proven. Det är **en spelbar strategi** — kanske en som spelet behöver göra tydligare i UI — men den finns i spelet i dag.

Soigne i vagnen vinner ofta högst (natur, ORDER 342: 283k eget kapital; ORDER 350B2: 1759k efter B5/B2). Det är därför **M2 (ingen skipper top3)** är viktig: soigne tar proven (den är inte en "skipper av Måltidens hus"). Soigne är i top3 — det är ok.

**Kryphål skulle vara:** något som ger soigne mer inkomst än spelet avsett och som spelet inte kan stänga. Jag ser inget sådant.

---

## Soigne och vagnens tak (B3)

B3 (`FOODTRUCK.capPerEvening = 75`) kapar främst soigne (från 89 → 86 gäster/kväll vid baseline, −4 %). Det är rätt riktning: en grill och en lucka ska vara en fysisk gräns, oavsett om spelaren spenderar mycket på råvaror. Soigne-spelaren fortsätter tjäna pengar, men inte lika absurt mycket.

---

## Rekommendation

**Behåll `soigne` som en giltig spelartyp i harnessen. Inget kryphål att stänga.**

B4:s effekt på ordern: ingen kodändring behövs. B3 har redan dragit soignes eget kapital nedåt mot stjarna/enkel/bistro.

Om soigne i den slutliga 20-frön harnessen (efter 350C sim) visar sig bryta M1/M2/M4, får vi se då. I nuläget passar den M1/M2/M4 och är bara en spelare som väljer dyrt och klokt.

---

## Ingen harness-körning

B4 är en doc-order. Ingen ny mätning. Reports-mappen oförändrad.

---

## Nästa steg

- **ORDER 350 C sim-effekt** på gren `order-350c2` — menuraderna påverkar simuleringen. Stor order.

---

## Commit-verifiering

```
# Fylls i efter commit
```
