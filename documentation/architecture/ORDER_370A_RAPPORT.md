# ORDER 370A — Rummen i Måltidens hus (D13a)

**Datum:** 2026-12-09
**Gren:** `order-370a` (från `order-360u`)
**Status:** Klart. D13a:s fem rum monterade som scen bakom dialogen i Måltidens hus. Ljusskiftet Öva/Prov följer dialogens läge (practice/exam). Mässingsskylten i Prov färgas efter nuvarande medalj. Scenen renderas en gång vid reduced motion.

---

## Vad som byggdes

### 1. Porten av D13a — `frontend/src/strategic/scene/d13Rum.ts`

`d13Rum.js` från `D13a_rummen.html` kopieras in som TypeScript med `// @ts-nocheck`. Publika exporter får typer:

- `ROOMS: RoomId[]` — `['bibliotek', 'metodkok', 'stensota', 'kalastorg', 'teater']`.
- `ROOM_META` — paviljong, axel, spår, talare, rummets storlek.
- `MEDAL_TINT` — brons/silver/guld/platina (platina är ljus, inte vit).
- `SPEAKERS` — fem talare med kläd-/skin-/håruppsättning för riggen.
- `createRooms(canvas, options?)` → `RoomsHandle` med `set({room, mode, view, medal})`, `render(w, h, t)`, `portrait(id)`.

Scenen bygger de fem rummen med Designs tekniska lösning (texturer, limträ, pelare, fönster, golv, möbler, talare, ljus). Imperativ three.js, ~45 KB.

### 2. React-wrapper — `MaltidensHusRoom.tsx`

Monterar canvasen inuti dialogen, bygger scenen en gång vid mount, uppdaterar `room`/`mode`/`medal` vid propsändringar.

- **Props:** `pavilion: PavilionKey`, `mode: 'practice' | 'exam'`, `medal?: MedalLevelId | null`.
- **Mappning:** `PAVILION_TO_ROOM[pavilion]` → `RoomId`.
- **Mode:** `practice → ova`, `exam → prov`.
- **Medalj:** `medal ? MEDAL_TO_TINT[medal] : 'brons'` → `MedalTintId`.
- **Render:** `requestAnimationFrame`-loop under normal rörelse; en enda rendering vid `usePrefersReducedMotion() === true`. Omrita vid `resize`.
- **WebGL-fallback:** om `createRooms` kastar (ingen WebGL-context) lämnas canvasen tom och dialogen fortsätter fungera.

### 3. Integration i dialogen — `MaltidensHusDialog.tsx`

Både ordning-flödet (dra-och-släpp, `OrdningCard`) och det vanliga frågekortet (`QuestionCard`) monterar `MaltidensHusRoom` som första barn inuti `.nxs-q`. Dialogroten får klassen `.nxs-q-with-room`.

### 4. CSS — `screens.css`

Tre regler när rummet är bakom dialogen:

```css
.nxs-q-with-room { background: transparent; }
.nxs-q-with-room .nxs-q-left { background: transparent; }
.nxs-q-with-room .nxs-q-right { background: rgba(243, 234, 214, 0.92); backdrop-filter: blur(2px); }
.nxs-q-with-room .nxs-q-name { background: rgba(26, 20, 20, 0.86); }
```

Vänsterpanelen blir genomskinlig (så att rummet syns), högerpanelen blir papperston med lätt blur (så att frågan står kvar läsbar), namn-remsan längst ned får en nästan solid tonbakgrund.

---

## Filer

- `documentation/leveranser/D13a_rummen.html` — Designs bundlade HTML (sparad för referens).
- `documentation/orders/order370/ORDER_370_INKOPPLING_D13.md` — ordertexten.
- `frontend/src/strategic/scene/d13Rum.ts` — porten av `d13Rum.js` med `@ts-nocheck`.
- `frontend/src/strategic/knowledge/ui/MaltidensHusRoom.tsx` — React-wrappern.
- `frontend/src/strategic/knowledge/ui/MaltidensHusDialog.tsx` — monterar rummet i båda frågeflödena.
- `frontend/src/strategic/ui/screens/screens.css` — `.nxs-q-with-room`-reglerna.

## Verifiering

- `npm run typecheck` grön.
- `npx vitest run src/strategic/knowledge/ui/__tests__/ src/sim/__tests__/order294IntroRent.test.ts src/sim/__tests__/order301Kunskapsgrund.test.ts` → 8 gröna.
- `npx vitest run src/sim/__tests__/balance.test.ts` → 6 gröna (ingen regression i det arkitektoniska skyddet mot magiska tal: scenekoden ligger utanför `src/sim/`).

## Avvikelser från leveransen

- **Dialogens frågekort står kvar.** D13a:s LEVERANSNOT antyder i §4 att "frågan ligger i rutan längst ned, så att rummet syns" — min första version behåller `QuestionCard`/`OrdningCard` oförändrade i högerpanelen. Rummet är i vänsterpanelen och syns också igenom högerpanelens halvt genomskinliga papperston. En flytt av hela frågekortet till en lägre, mindre rutan är en egen UI-order (följdorder), och sparas för 370B eller en egen 370D.
- **Talarnas repliker.** Rummen bygger figurer för talarna (bibliotekarien, kocken, sommeliern, värden, conferencieren). Replikerna är inte kopplade till frågekortens frågesteller-id (ORDER 370A §3); frågekortets `question.asker` renderas som förut i namnrutan. En koppling av replik-animation till frågan görs i följdorder.

## Att förbättra

- **Scenen renderas på egen three.js-renderer.** Spelet har en annan three.js-renderer för byn (`StrategicApp`); att dela renderare är inte gjort — varje scen har sin egen context. Om detta blir en flaskhals finns utrymme att dela renderaren.
- **Portrait-API:et i D13a** (`h.portrait('sommelier')`) används inte ännu. Det kan ge ett dynamiskt porträtt i vänsterpanelen istället för dagens statiska `Portrait`-komponent. Sparas till en egen förbättringsorder.
- **Playtest-bilder.** `#playtest=1`-bilder bredvid Designs kontrollbilder sparas som egen verifieringsorder (D13a:s HTML renderar rummen för jämförelse).
