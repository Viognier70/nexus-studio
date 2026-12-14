// ORDER 386 (Anders 2026-12-14, D15 §C3 forts.) — Din verksamhet-panelen
// med fyra flikar: Värde och nästa steg, Laget, Platsen och Utrustningen.
//
// Fliken "Värde och nästa steg" ligger överst och är defaultval. Den visar
// målraden (med Kvar-raden) och korten (nuvarande verksamhet, nästa steg
// och det dolda kortet som baksida enligt A1).
//
// Övriga flikar är mellanlägg tills Design-passen landar — de pekar på var
// resp. innehåll ligger idag (morgonens rum, Byn-panelen etc.).

import { useEffect, useState } from 'react';
import { strings } from '../../content/strings';
import { numberLocale } from '../../content/language';
import { BUSINESS_CLASSES, ECONOMY, type BusinessClassId } from '../../sim/balance';
import { startLoanSek, upgradeDepositSek, weeklyRentSek } from '../../sim/economy';
import { ladderStep, nextStep, stepSpec } from '../../sim/ladderStep';
import { LADDER } from '../../sim/balance';
import { businessValue } from '../economy/businessValue';
import { progression } from '../business/progressionRules';
import { useSimSelector } from '../simulation/SimulationProvider';

interface Props {
  open: boolean;
  onClose: () => void;
  initialTab?: TabKey;
}

type TabKey = 'value' | 'team' | 'place' | 'equip';

// Intro-bakgrunder per klass (samma som BusinessCards).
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
  state: 'owned' | 'next' | 'hidden';
  priceSek: number;
  weeklyFixedSek: number;
  seats: number | null;
  possibleTakeSek: number;
}

/** Fliken "Värde och nästa steg" — målraden + de tre korten (din + nästa + dolt). */
function ValueTab() {
  // Selektorer så fliken inte re-rendras onödigt.
  const phase = useSimSelector((s) => progression(s).phase);
  const cash = useSimSelector((s) => s.cash);
  const value = useSimSelector((s) => businessValue(s).totalSek);
  const current = useSimSelector((s) => s.economy.businessClass);
  const currentStep = useSimSelector((s) => ladderStep(s));
  const medals = useSimSelector((s) => s.medals);

  const kr = (n: number) => `${Math.round(n).toLocaleString(numberLocale())} kr`;
  const t = strings.d15.card;
  const vt = strings.d14a.goal;
  const m = strings.d14a.map;
  const vk = strings.d15.verk;
  const classNames = strings.economy.classes as Record<string, string>;

  // Bygger kortlistan: nuvarande, nästa steg, och det dolda kortet efter nästa.
  const list = BUSINESS_CLASSES.list;
  const next = nextStep(currentStep);
  const nextClass = next ? stepSpec(next)?.businessClass : null;
  const buildCard = (id: BusinessClassId, state: CardData['state']): CardData => {
    const spec = list.find((c) => c.id === id)!;
    return {
      id,
      state,
      priceSek: state === 'owned' ? 0 : upgradeDepositSek(id, medals) || startLoanSek(id),
      weeklyFixedSek: weeklyRentSek(id),
      seats: spec.seats,
      possibleTakeSek: Math.round(ECONOMY.normalWeeklyRevenueSek[id] / 6)
    };
  };

  const cards: CardData[] = [];
  if (current) cards.push(buildCard(current, 'owned'));
  if (nextClass && nextClass !== current) cards.push(buildCard(nextClass, 'next'));
  // Det dolda kortet: ett "?"-kort placeras efter nästa (A1).
  cards.push({ id: 'hidden' as never, state: 'hidden', priceSek: 0, weeklyFixedSek: 0, seats: null, possibleTakeSek: 0 });

  // Målraden i panelen. Inline — fångar samma logik som GoalRow men ritar
  // det tydligare och större här.
  let goalLine: string | null = null;
  let leftLine: string | null = null;
  if (phase !== 'beforeExam' && next && LADDER.playable.includes(next)) {
    const depositSek = nextClass ? upgradeDepositSek(nextClass, medals) : 0;
    const nextName = (m as Record<string, unknown>)[next] as string ?? next;
    goalLine = vt.row(nextName, kr(depositSek), kr(cash), kr(value));
    const left = depositSek - cash - value;
    leftLine = left <= 0 ? vt.done : vt.left(kr(left));
  } else if (phase !== 'beforeExam') {
    goalLine = vt.final(kr(cash), kr(value));
  }

  return (
    <div className="nx-verk-tab" data-tab="value">
      <h2 className="nx-heading">{vk.valueHeading}</h2>
      {goalLine && (
        <div className="nx-verk-goal" data-testid="verk-goal-line">
          <div className="nx-verk-goal-main">{goalLine}</div>
          {leftLine && (
            <div className="nx-verk-goal-left" data-done={leftLine === vt.done}>{leftLine}</div>
          )}
        </div>
      )}

      <div className="nx-verk-cards">
        {cards.map((c, i) => (
          <article
            key={c.state === 'hidden' ? `hidden-${i}` : c.id}
            className="nx-biz-card"
            data-state={c.state}
            data-testid={`verk-card-${c.id}`}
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
  );
}

function TeamTab() {
  const vk = strings.d15.verk;
  return (
    <div className="nx-verk-tab" data-tab="team">
      <h2 className="nx-heading">{vk.teamHeading}</h2>
      <p className="nx-body">{vk.teamLine}</p>
    </div>
  );
}

function PlaceTab() {
  const vk = strings.d15.verk;
  return (
    <div className="nx-verk-tab" data-tab="place">
      <h2 className="nx-heading">{vk.placeHeading}</h2>
      <p className="nx-body">{vk.placeLine}</p>
    </div>
  );
}

function EquipTab() {
  const vk = strings.d15.verk;
  return (
    <div className="nx-verk-tab" data-tab="equip">
      <h2 className="nx-heading">{vk.equipHeading}</h2>
      <p className="nx-body">{vk.equipLine}</p>
    </div>
  );
}

export function DinVerksamhetPanel({ open, onClose, initialTab = 'value' }: Props) {
  const [tab, setTab] = useState<TabKey>(initialTab);
  // Esc stänger panelen.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);
  if (!open) return null;
  const vk = strings.d15.verk;
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'value', label: vk.tabValue },
    { key: 'team', label: vk.tabTeam },
    { key: 'place', label: vk.tabPlace },
    { key: 'equip', label: vk.tabEquip }
  ];
  return (
    <div className="nx nx-verk-backdrop" role="dialog" aria-modal="true" aria-label={vk.title} data-testid="din-verksamhet">
      <div className="nx nx-verk-panel">
        <header className="nx-verk-head">
          <div>
            <div className="nx-label nx-accent-text">{vk.title}</div>
          </div>
          <button type="button" className="nx-btn" data-testid="verk-close" onClick={onClose}>{strings.d15.rail.close}</button>
        </header>

        <nav className="nx-verk-tabs" role="tablist">
          {tabs.map((tt) => (
            <button
              key={tt.key}
              type="button"
              role="tab"
              aria-selected={tab === tt.key}
              className="nx-verk-tab-btn"
              data-active={tab === tt.key}
              data-testid={`verk-tab-${tt.key}`}
              onClick={() => setTab(tt.key)}
            >
              {tt.label}
            </button>
          ))}
        </nav>

        {tab === 'value' && <ValueTab />}
        {tab === 'team' && <TeamTab />}
        {tab === 'place' && <PlaceTab />}
        {tab === 'equip' && <EquipTab />}
      </div>
    </div>
  );
}
