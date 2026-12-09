# ORDER 370 — beslutslogg

**Läge:** 2026-12-09 · **PÅGÅR** · 370A pushad från `order-360u` (D13a:s rum bakom dialogen). 370C pushad från `order-370a` — §3 (evidensrad för förloppen i portföljen) byggd; §1 Bildval, §2 Inspektionen och §4 menyrader i kvällens resultat väntar på D13b-leveransen eller Designs bilder. 370B (Spelen, D13b) saknar underlag (`nexus-leverans-2026-12-08-d13b-spelen/` ännu inte i repot).

**Väntar på Anders:**
1. **D13b-leveransen:** `documentation/leveranser/nexus-leverans-2026-12-08-d13b-spelen/` behöver läggas i repot innan 370B kan börja.

---

## Beslut som fattas i ordning

Format per rad: *datum · delorder · beslutet · skäl · källa · hur det ändras tillbaka*.

### 2026-12-09 · 370A · Grenkedja börjar i `order-370a` från `order-360u`
- **Beslut:** 370A läggs på en ny gren utgående från `order-360u` (ORDER 360 runda 3:s sista gren, inte från `main`).
- **Skäl:** ORDER 370 §Arbetssätt säger "på en gren från den sista 360-grenen". `order-360u` är den sista.
- **Källa:** ORDER 370 inledning.
- **Ändras tillbaka:** `git branch -D order-370a`.

### 2026-12-09 · 370A · D13a porteras med @ts-nocheck
- **Beslut:** `d13Rum.js` från leveransen placeras som `frontend/src/strategic/scene/d13Rum.ts` med `// @ts-nocheck` som första rad. Publika exporter (`ROOMS`, `ROOM_META`, `SPEAKERS`, `MEDAL_TINT`, `createRooms`, typerna `RoomId`, `RoomMode`, `RoomView`, `MedalTintId`, `RoomsHandle`) får typer; resten lämnas som i originalet.
- **Skäl:** Designs levererar imperativ three.js (45 KB, pure JS). Att annotera varje arrow-funktion är stor churn och gör det svårt att importera en uppdaterad leverans (när D13c eller D13a:en i uppdaterad form levereras). ts-nocheck isolerar leveranskoden från typpolisen.
- **Källa:** CLAUDE.md om externa leveranser: "följer du leveransen för utseendet och koden för reglerna".
- **Ändras tillbaka:** ta bort `@ts-nocheck` och annotera parametrar.

### 2026-12-09 · 370A · Rummet monteras bakom dialogen, dialogens vänsterpanel genomskinlig
- **Beslut:** `MaltidensHusRoom.tsx` är en canvas som sitter absolutpositionerad inuti `.nxs-q`. CSS-klassen `.nxs-q-with-room` gör vänsterpanelen genomskinlig och högerpanelen får en halvt genomskinlig papperston (`rgba(243, 234, 214, 0.92)`) så att frågekortet står kvar läsbart.
- **Skäl:** Order 370A §1 "De fem rummen som scener bakom dialogen". Minimal ändring av dialogens layout; frågekortet (`QuestionCard`/`OrdningCard`) står kvar oförändrat.
- **Källa:** ORDER 370A §1 och §4.
- **Ändras tillbaka:** ta bort `.nxs-q-with-room`-klassen och `MaltidensHusRoom`-monteringen i `MaltidensHusDialog.tsx`.

### 2026-12-09 · 370A · Rum per paviljong via fast tabell
- **Beslut:** `PAVILION_TO_ROOM`-tabellen mappar `maltidbiblioteket → bibliotek`, `metodkoket → metodkok`, `stensota → stensota`, `kalastorget → kalastorg`, `gastronomiskateatern → teater`.
- **Skäl:** `ROOM_META.pavilion` i d13Rum.ts ger grunden; mappningen är endast nycklarna i motsatt riktning.
- **Källa:** D13a: `ROOM_META`.
- **Ändras tillbaka:** om paviljongerna byter nycklar justeras tabellen.

### 2026-12-09 · 370A · Medalj som färg på mässingsskylten
- **Beslut:** nuvarande medaljnivå (`sim.medals[visit.pavilion]`) skickas till rummet och styr mässingsskyltens färg i Prov-läget via `MEDAL_TINT`.
- **Skäl:** ORDER 370A §2 "Prov med sitt ljus"; D13a:s mässingsskylt visar valets färg.
- **Källa:** d13Rum.ts `MEDAL_TINT`.
- **Ändras tillbaka:** skicka `null` till `MaltidensHusRoom` så att rummet föll tillbaka till `brons`.

### 2026-12-09 · 370C · 370C delas i tre faser
- **Beslut:** Bara §3 (evidensrad för förloppen) byggs i 370C. §1 Bildval och §2 Inspektionen flaggas som väntande på Designs bilder (saknas i leveransmappen). §4 menyrad-rader i kvällens resultat flaggas som väntande på D13b-klargörande om menyraderna är individuella artiklar eller multiplikatorer.
- **Skäl:** D13b saknas; §1/§2 kräver Designs bilder (köksbild, bildval-exemplen). §4 kräver ett tydligare datamodell-beslut som D13b förväntas ta.
- **Källa:** ORDER 370C §1, §2, §4.
- **Ändras tillbaka:** när D13b landar, öppna en §1/§2/§4-gren från `order-370c`.

### 2026-12-09 · 370C §3 · Axis för förlopps-raden: dominerande axel bland de klarade
- **Beslut:** varje förlopps-evidensrad får axeln från den axel som flest klarade förlopp har (fallback `techne`).
- **Skäl:** förlopp i Metodköket är `techne` (kok), i Stensöta `techne` (sommellerie). Blandar man axlar, går dominerande. Håller portföljens axel-fördelning informativ.
- **Källa:** `forlopp.sv.json` har axeln per förlopp.
- **Ändras tillbaka:** använd första klarade förloppets axel i stället för dominerande.

### 2026-12-09 · 370A · Reduced motion: en enda rendering
- **Beslut:** med `usePrefersReducedMotion() === true` renderas scenen en gång (vid mount + vid propsändringar) och inget `requestAnimationFrame`-loop startar.
- **Skäl:** Konstitutionens krav på respekt för reduced motion.
- **Källa:** CLAUDE.md DoD: "Respekterar reduced motion".
- **Ändras tillbaka:** ta bort `if (!reduced)`-grinden runt loopen.
