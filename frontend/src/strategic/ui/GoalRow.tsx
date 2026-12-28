// ORDER 385 (Anders 2026-12-14, D14a §4 + A2) — målraden ovanför dagens val.
//
// Visar "Nästa: {next} · {cost} kr · du har {have} kr · värdet på din
// verksamhet är {value} kr" så spelaren ser både nästa steg, sin kassa och
// hela verksamhetens värde i en blick. Alla belopp läses ur simuleringen:
//   next  — nextStep(ladder) ger föredra steg; namnet ur strings.d14a.map.*
//   cost  — upgradeDepositSek(next) för uppgraderingen
//   have  — sim.cash
//   value — businessValue(state).totalSek (ORDER 384D A2)
//
// Gömd före första verksamheten (progression.phase === 'beforeExam') eftersom
// det då inte finns något värde att visa. {cost} som platshållare får aldrig
// synas: saknas nästa steg eller insatsen visas "Du är vid stjärnan"-raden.

import { strings } from '../../content/strings';
import { numberLocale } from '../../content/language';
import { ladderStep, nextStep, stepSpec } from '../../sim/ladderStep';
import { LADDER } from '../../sim/balance';
import { cachedBusinessValue as businessValue } from '../economy/businessValue';
import { progression } from '../business/progressionRules';
import { missingFor, stepPriceSek, maxBankLoanSek } from '../../sim/ladder';
import { useSimSelector } from '../simulation/SimulationProvider';

interface Props {
  onClick?: () => void;
}

export function GoalRow({ onClick }: Props = {}) {
  // ORDER 384 prestanda — bara det target-raden läser.
  const phase = useSimSelector((s) => progression(s).phase);
  const period = useSimSelector((s) => s.day.period);
  const cash = useSimSelector((s) => s.cash);
  const value = useSimSelector((s) => businessValue(s).totalSek);
  const currentStep = useSimSelector((s) => ladderStep(s));
  const medals = useSimSelector((s) => s.medals);
  // ORDER 389G.5 — missingFor säger vad som saknas för nästa steg (medaljer, kassa, osv).
  const missing = useSimSelector((s) => {
    const n = nextStep(ladderStep(s));
    return n ? missingFor(s, n) : [];
  });

  if (phase === 'beforeExam') return null;
  // ORDER 403 Del 5 punkt 1 (Anders 2026-12-20) — målraden hör hemma i
  // morgonrutan, i bokslutet och i banken. Under servicen (lunch/dinner)
  // ligger den som en banderoll mitt över kvällens insats. Göm.
  if (period === 'lunch' || period === 'dinner') return null;
  const t = strings.d14a.goal;
  const m = strings.d14a.map;
  const kr = (n: number) => Math.round(n).toLocaleString(numberLocale());
  const next = nextStep(currentStep);

  // ORDER 413 tillägg (Anders 2026-12-28) — tre tydliga fall när nextStep
  // inte går att läsa ur den spelbara stegen [foodtruck, vinbar, bistro]:
  //   a) businessClass === 'soigne' (stjärnkrog) — ÄR vid stjärnan ⇒ final.
  //   b) bistro-spelare — nästa steg är restaurang (D22-kartan), kraven null
  //      i LADDER (FLAGGAD). Visa "nästa är Restaurangen (krav kommer senare)".
  //   c) någon annan businessClass utanför ladder (kvarterskrog/ölkrog/
  //      gästgiveri etc.) — fallback till final så raden inte bryter.
  const businessClass = useSimSelector((s) => s.economy.businessClass);
  if (!next || !LADDER.playable.includes(next)) {
    // Fall (a): verkligt vid stjärnan — matcher strängen eftersom
    // BusinessClassId inte explicit inkluderar 'soigne' men LADDER.order har
    // det och framtida steg-utvidgningar kan sätta businessClass så.
    const atStar = (businessClass as string | null) === 'soigne';
    // Fall (b): bistro / restaurang / annan icke-slut businessClass —
    // nästa steg i D22-kartan finns men kraven är null i LADDER (FLAGGAD).
    // Mappa current businessClass → tydligt "nästa steg" via D22-ordningen.
    //   foodtruck → vinbar (hanteras av playable-grenen ovan)
    //   vinbar    → bistro (hanteras av playable-grenen ovan)
    //   bistro    → restaurang (nextTbd)
    //   restaurang → stjärnkrog (nextTbd)
    //   olkrog / gastgiveri / nattklubb — behåller final-raden tills de blir
    //     spelbara i egen ladder.
    type StepLabel = { currentName: string; nextName: string };
    function stepLabels(): StepLabel | null {
      if (currentStep === 'bistro') {
        return {
          currentName: (m as Record<string, unknown>).bistro as string ?? 'Bistron',
          nextName: (m as Record<string, unknown>).restaurang as string ?? 'Restaurangen'
        };
      }
      if (businessClass === 'restaurang') {
        return {
          currentName: (m as Record<string, unknown>).restaurang as string ?? 'Restaurangen',
          nextName: (m as Record<string, unknown>).stjarnkrog as string ?? 'Stjärnkrogen'
        };
      }
      return null;
    }
    const labels = atStar ? null : stepLabels();
    if (labels) {
      return (
        <div className="nx nx-goal-row-wrap" data-testid="goal-row-wrap">
          <ClickableRow onClick={onClick}>
            <div className="nx nx-goal-row" data-testid="goal-row" data-kind="nextTbd" data-current={currentStep ?? businessClass ?? ''}>
              {t.nextTbd(labels.currentName, labels.nextName, kr(cash), kr(value))}
            </div>
          </ClickableRow>
        </div>
      );
    }
    return (
      <div className="nx nx-goal-row-wrap" data-testid="goal-row-wrap">
        <ClickableRow onClick={onClick}>
          <div className="nx nx-goal-row" data-testid="goal-row" data-kind="star" data-at-star={atStar}>
            {t.final(kr(cash), kr(value))}
          </div>
        </ClickableRow>
      </div>
    );
  }

  void stepSpec;  // bakåtkompat, används i final-fallet
  // ORDER 388 F — stegets pris (deposit + purchaseLoan). Banken lånar högst
  // maxLoanShareOfPrice × priset. Eget kapital = kassa + verksamhetens värde.
  const price = stepPriceSek(next, medals);
  const bank = maxBankLoanSek(next, medals);
  const own = cash + value;
  const left = Math.max(0, price - bank - own);
  const nextName = (m as Record<string, unknown>)[next] as string ?? next;

  return (
    <div className="nx nx-goal-row-wrap" data-testid="goal-row-wrap">
      <ClickableRow onClick={onClick}>
        <div className="nx nx-goal-row" data-testid="goal-row" data-next={next}>
          {t.rowWithBank(nextName, kr(price), kr(bank), kr(cash), kr(value))}
        </div>
      </ClickableRow>
      {/* ORDER 389G.5 (Anders 2026-12-16) — "Du kan ta steget" bara när BÅDE
          kapitalet räcker OCH inga medaljkrav saknas. missingFor returnerar
          t.ex. ['medals'] eller ['cash']; tomt = allt uppfyllt. */}
      <div className="nx nx-goal-row-left" data-testid="goal-row-left" data-done={left <= 0 && missing.length === 0}>
        {left <= 0 && missing.length === 0 ? t.done : t.left(kr(left))}
      </div>
    </div>
  );
}

function ClickableRow({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) {
  if (!onClick) return <>{children}</>;
  return (
    <button type="button" className="nx-goal-row-btn" onClick={onClick} data-testid="goal-row-btn" aria-label="Din verksamhet">
      {children}
    </button>
  );
}
