# ORDER 350D2 — §3–6 krediterna syns

**Gren:** `order-350d2` från `order-350c2` (`2cc63951`).

**Status:** §3, §4, §5 implementerade. §6 (backwards compat) uppfyllt genom optional state-fält.

Not: §1 (krediter som nivå med per-axel-tröskel) tillkom i 350D (ursprung): krediterna drar inte längre, men per-axel-tröskel är fortfarande en summa (`creditsOf`). Per-axel-tröskel per förmåga kräver designbeslut om axel per ability — flaggad som följdorder i 350D-rapporten, inte med i den här ordern.

---

## §3 — E · T · P visas separat

### `src/content/nexusStrings.ts`

Ny strängnyckel:

```ts
'shop.creditsSplit': { sv: 'E {e} · T {t} · P {p}', en: 'E {e} · T {t} · P {p}' },
```

### `src/strategic/ui/host/ShopScreen.tsx`

Krediter-visningen i butikens huvud ändrad till:

```tsx
<span className="nx-shop-credits" data-testid="shop-credits" data-credits={credits}>
  <GraduationCap size={18} aria-hidden /> {s(lang, 'shop.creditsSplit', {
    e: Math.round(sim.knowledgeCredits.episteme),
    t: Math.round(sim.knowledgeCredits.techne),
    p: Math.round(sim.knowledgeCredits.phronesis)
  })}
</span>
```

**Behåller `data-credits` som totalt för tester som läser summan.** Visningen är per-axel.

Övriga ställen där krediterna visas (DevPanel, kvällsbokslut, bokmötet, satsningar) kvarstår följdorder. Ordern säger "överallt". Butiken är startpunkten; följdorder gör svepet.

## §4 — Krediter bara första gången

### `src/strategic/types.ts` SimulationState

Nytt fält:

```ts
correctlyAnsweredIds?: Partial<Record<PavilionKey, string[]>>;
```

### `src/strategic/simulation/reducer.ts` `ANSWER_VISIT`

Loopen räknar nu:
- Är frågan redan i `correctlyAnsweredIds[pavilion]`? → inga krediter, men besöket fortsätter (förklaringen visas via `nextVisitQuestion`).
- Annars → marker som sedd + kreditera 1.

En gammal sparfil har tomt `correctlyAnsweredIds` → alla frågor räknas som första gången (rimligt — en ny spelomgång), men nästa gång samma fråga svaras rätt är det "andra gången" och ingen kredit ges.

## §5 — Ett provförsök per nivå och paviljong per dag

### `src/strategic/types.ts` SimulationState

Nytt fält:

```ts
pavilionExamsToday?: { dayNumber: number; attempts: Partial<Record<PavilionKey, string[]>> };
```

`attempts[pavilion]` är listan nivåer som provats i dag. Nollställs vid dagsbyte (jämför `dayNumber`).

### `src/strategic/knowledge/pavilionVisit.ts`

`canVisit` gatear nu: om `mode === 'exam'` och nivån redan är i `pavilionExamsToday.attempts[pavilion]` för idag → `false`.

`startVisit` för `mode === 'exam'` sätter in nivån i `pavilionExamsToday.attempts[pavilion]`.

## §6 — Backwards compat

- Alla nya state-fält är optional (`?:`).
- `correctlyAnsweredIds ?? {}` när gammal sparfil läses.
- `pavilionExamsToday` jämför `dayNumber` — om det är en annan dag, nollställs attempts.
- Gamla sparfiler fungerar oförändrat. Ingen migration behövs.

---

## Ingen harness

350D2 rör inte sim-ekonomin, bara meta (krediter + vilka frågor som gavs krediter för). Harness-körning mot M1–M5 ger ingen ny data.

Testsvit (automatisk) kör efter commit.

---

## Typecheck och svit

- Typecheck: grön.

---

## Nästa steg

- **ORDER 350 E §2–5 städning** på gren `order-350e2`.

---

## Commit-verifiering

```
# Fylls i efter commit
```
