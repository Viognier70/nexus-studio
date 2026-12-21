// ORDER 386 (Anders 2026-12-14, D15 §C3) — Verksamhetskorten (Monopol-stil).
//
// Ett kort per verksamhetsklass med raderna Pris, Fasta kostnader per vecka,
// Platser, Möjlig intäkt per kväll och Kräver. Spelarens kort märkt "Din".
// Nästa steg lyfts en aning. Kortet efter nästa ligger med baksidan upp med "?".
//
// ORDER 386 v12 (Anders 2026-12-14) — den tomma ytan överst på korten fylls med
// verksamhetens bild från introt (public/intro/bg-*.jpg).

import { strings } from '../../content/strings';
import { numberLocale } from '../../content/language';
import { BUSINESS_CLASSES, type BusinessClassId } from '../../sim/balance';
import { startLoanSek, upgradeDepositSek, weeklyRentSek } from '../../sim/economy';
import { stepPriceSek } from '../../sim/ladder';
import { ECONOMY, LADDER } from '../../sim/balance';
import { useSimSelector } from '../simulation/SimulationProvider';

interface Props {
  open: boolean;
  onClose: () => void;
}

// Kartan från klass-id till intro-bakgrund i public/intro/.
const CLASS_IMAGE: Record<string, string> = {
  foodtruck: '/intro/bg-vagnen.jpg',
  vinbar: '/intro/bg-vinbaren.jpg',
  restaurang: '/intro/bg-kallaren.jpg',
  olkrog: '/intro/bg-kallarenaw.jpg',
  gastgiveri: '/intro/bg-salongen.jpg',
  nattklubb: '/intro/bg-glashornet.jpg'
};

interface CardData {
  id: BusinessClassId;
  state: 'owned' | 'next' | 'hidden' | 'later';
  priceSek: number;
  weeklyFixedSek: number;
  seats: number | null;
  possibleTakeSek: number;
}

export function BusinessCards({ open, onClose }: Props) {
  const current = useSimSelector((s) => s.economy.businessClass);
  const medals = useSimSelector((s) => s.medals);
  if (!open) return null;
  const t = strings.d15.card;
  const kr = (n: number) => `${Math.round(n).toLocaleString(numberLocale())} kr`;
  const classNames = strings.economy.classes as Record<string, string>;

  const list = BUSINESS_CLASSES.list;
  const currentIdx = current ? list.findIndex((c) => c.id === current) : -1;
  const cards: CardData[] = list.map((c, i) => {
    let state: CardData['state'];
    if (c.id === current) state = 'owned';
    else if (i === currentIdx + 1) state = 'next';
    else if (i > currentIdx + 1) state = 'hidden';
    else state = 'later';
    // ORDER 403 Del 6 (Anders 2026-12-20) — stegets pris läses från stepPriceSek
    // (= insats + köpelån, ORDER 388 F §1). Samma funktion som GoalRow och
    // DinVerksamhetPanel använder. Fallback-chain `upgradeDepositSek || startLoanSek`
    // tagen bort — gav 158 kr för vinbaren medan GoalRow visade 84 338 kr.
    const priceSek = c.id === current
      ? 0
      : LADDER.playable.includes(c.id as (typeof LADDER.playable)[number])
        ? stepPriceSek(c.id as (typeof LADDER.playable)[number], medals)
        : upgradeDepositSek(c.id, medals) || startLoanSek(c.id);
    return {
      id: c.id,
      state,
      priceSek,
      weeklyFixedSek: weeklyRentSek(c.id),
      seats: c.seats,
      possibleTakeSek: Math.round(ECONOMY.normalWeeklyRevenueSek[c.id] / 6)
    };
  });

  return (
    <div className="nx nx-cards-backdrop" role="dialog" aria-modal="true" aria-label={strings.d15.rail.verk} data-testid="business-cards">
      <div className="nx nx-cards-panel">
        <header className="nx-cards-head">
          <div className="nx-label nx-accent-text">{strings.d15.rail.verk}</div>
          <button type="button" className="nx-btn" data-testid="cards-close" onClick={onClose}>{strings.d15.rail.close}</button>
        </header>

        <div className="nx-cards-grid">
          {cards.map((c) => (
            <article
              key={c.id}
              className="nx-biz-card"
              data-state={c.state}
              data-testid={`biz-card-${c.id}`}
            >
              {c.state === 'hidden' ? (
                <div className="nx-biz-card-back" aria-label="?">?</div>
              ) : (
                <>
                  <div
                    className="nx-biz-card-image"
                    style={{ backgroundImage: `url(${CLASS_IMAGE[c.id] ?? '/intro/bg-torget.jpg'})` }}
                    role="img"
                    aria-label={classNames[c.id] ?? c.id}
                  />
                  <div className="nx-biz-card-band" data-class={c.id}>
                    <h3>{classNames[c.id] ?? c.id}</h3>
                    {c.state === 'owned' && <span className="nx-biz-tag">{t.owned}</span>}
                    {c.state === 'next' && <span className="nx-biz-tag" data-next="true">{t.next}</span>}
                  </div>
                  <dl className="nx-biz-card-rows">
                    {c.priceSek > 0 && (
                      <div className="nx-biz-row"><dt>{t.price}</dt><dd>{kr(c.priceSek)}</dd></div>
                    )}
                    <div className="nx-biz-row"><dt>{t.fixed}</dt><dd>{kr(c.weeklyFixedSek)}</dd></div>
                    <div className="nx-biz-row"><dt>{t.seats}</dt><dd>{c.seats === null ? '—' : c.seats}</dd></div>
                    <div className="nx-biz-row"><dt>{t.income}</dt><dd>{kr(c.possibleTakeSek)}</dd></div>
                  </dl>
                </>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
