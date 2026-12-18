// ORDER 397 Del 6 §2 (Anders 2026-12-18) — Bankens panel med tre lägen.
// FLAGGAT: ingen D14c-design för banken; följer stilen från målraden
// (GoalRow). Visar beskedet som stämmer med läget (progression.bankState)
// och erbjudandet om mellanskillnaden efter genvägen.
//
// Tre lägen:
//  - needMedal: "Du behöver klara bronsprovet för att få lån."
//  - offerFoodtruck: "Du har klarat provet. Banken lånar ut X kr till foodtrucken."
//  - offerShortcut: "Du har klarat provet. Banken kan låna ut Y kr till, mellanskillnaden mot kunskapsvägen."
//  - operational: visas inte (spelaren är igång).

import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { progression } from './progressionRules';
import { foodtruckLoanSek, foodtruckLoanTopUpSek } from '../../sim/ladder';
import { FOODTRUCK_LOAN } from '../../sim/balance';

const PANEL: React.CSSProperties = {
  background: '#2c1e15', color: '#f5ead5',
  padding: '18px 22px', borderRadius: 8,
  border: '2px solid #d7a24c', maxWidth: 560,
  display: 'grid', gap: 10
};

export function BankBeskedPanel() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const p = progression(sim);
  if (p.bankState === 'operational') return null;

  const kr = (n: number) => Math.round(n).toLocaleString('sv-SE').replace(/,/g, ' ');

  let title = '';
  let body = '';
  let sub = '';
  let action: React.ReactNode = null;

  if (p.bankState === 'needMedal') {
    title = 'Hyttebanken';
    body = 'Jag behöver se att du klarat bronsprovet innan jag kan låna ut till foodtrucken.';
    sub = `Med godkänt prov och en bronsmedalj lånar vi ut ${kr(FOODTRUCK_LOAN.baseSek)} kr. ` +
          `Utan medalj går genvägen med ${kr(FOODTRUCK_LOAN.shortcutSek)} kr.`;
  } else if (p.bankState === 'offerFoodtruck') {
    const loan = foodtruckLoanSek(sim);
    title = 'Hyttebanken erbjuder';
    body = `Du har klarat provet. Jag kan låna ut ${kr(loan)} kr till foodtrucken.`;
    sub = 'Lånet står kvar till du bestämmer dig.';
  } else if (p.bankState === 'offerShortcut') {
    const topUp = foodtruckLoanTopUpSek(sim);
    title = 'Mellanskillnaden';
    body = `Du har klarat provet. Banken kan låna ut ${kr(topUp)} kr till, mellanskillnaden mot kunskapsvägen.`;
    sub = 'Erbjudandet gäller en gång.';
    action = (
      <button type="button" data-testid="bank-accept-topup"
        onClick={() => dispatch({ type: 'ACCEPT_SHORTCUT_TOP_UP' })}
        style={{ padding: '8px 14px', background: '#d7a24c', color: '#2c1e15', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 700 }}>
        Ta lånet
      </button>
    );
  }

  return (
    <aside data-testid="bank-besked-panel" data-state={p.bankState} style={PANEL}>
      <div style={{ fontSize: '0.75em', letterSpacing: '0.1em', color: '#d7a24c', textTransform: 'uppercase' }}>{title}</div>
      <p style={{ margin: 0, fontSize: '1em', lineHeight: 1.4 }}>{body}</p>
      <p style={{ margin: 0, fontSize: '0.85em', opacity: 0.85 }}>{sub}</p>
      {action && <div>{action}</div>}
    </aside>
  );
}
