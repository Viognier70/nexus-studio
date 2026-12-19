// @vitest-environment jsdom
// ORDER 401 Del 2 — Hyttebanken: fem flikar, examinatorer, erbjudandet, Tillbaka.
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../../content/language';
import { D18Hyttebanken } from '../D18Hyttebanken';
import type { SimulationState } from '../../types';

const sim = vi.hoisted(() => ({ state: null as SimulationState | null, dispatch: vi.fn() }));
vi.mock('../../simulation/SimulationProvider', () => ({
  useSimState: () => sim.state,
  useSimDispatch: () => sim.dispatch
}));

beforeAll(() => setLanguage('sv'));

function baseState(opts: { medals?: Partial<SimulationState['medals']>; cash?: number; day?: number; bankLastOffer?: unknown } = {}): SimulationState {
  return {
    cash: opts.cash ?? 20000,
    day: { dayNumber: opts.day ?? 1 },
    medals: opts.medals ?? {},
    economy: { bankLastOffer: opts.bankLastOffer },
    introduction: { practiced: true }
  } as unknown as SimulationState;
}

afterEach(() => { cleanup(); sim.dispatch.mockReset(); });

describe('ORDER 401 Del 2 — Hyttebanken (D18 bild 06-10)', () => {
  it('fem flikar finns och Banken är öppen från start', () => {
    sim.state = baseState();
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    for (const t of ['intro', 'board', 'offer', 'again', 'sell']) {
      expect(r.getByTestId(`d18-bank-tab-${t}`)).toBeTruthy();
    }
    expect(r.getByTestId('d18-bank-pane-intro')).toBeTruthy();
  });

  it('RECORD_BANK_VISIT dispatchas vid öppning', () => {
    sim.state = baseState();
    render(<D18Hyttebanken onClose={() => {}} />);
    expect(sim.dispatch).toHaveBeenCalledWith({ type: 'RECORD_BANK_VISIT' });
  });

  it('Kreditnämnden visar fem examinatorer; utan medaljer står alla som siluetter', () => {
    sim.state = baseState();
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    fireEvent.click(r.getByTestId('d18-bank-tab-board'));
    for (const eid of ['ljungvret', 'hyttnas', 'grytberg', 'sjovinge', 'torvalla']) {
      const ex = r.getByTestId(`d18-bank-examiner-${eid}`);
      expect(ex.getAttribute('data-has-medal')).toBe('false');
    }
  });

  it('Examinator med medalj visar namn + omdöme', () => {
    sim.state = baseState({ medals: { metodkoket: 'silver' } });
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    fireEvent.click(r.getByTestId('d18-bank-tab-board'));
    const grytberg = r.getByTestId('d18-bank-examiner-grytberg');
    expect(grytberg.getAttribute('data-has-medal')).toBe('true');
    expect(grytberg.textContent).toContain('Leila Grytberg');
    expect(grytberg.textContent).toContain('Rent och snabbt');
  });

  it('Erbjudandet visar lån, insats och "x av 5 rapporter"', () => {
    sim.state = baseState({ medals: { stensota: 'brons' } });
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    fireEvent.click(r.getByTestId('d18-bank-tab-offer'));
    const pane = r.getByTestId('d18-bank-pane-offer');
    expect(pane.textContent).toContain('Hyttebanken erbjuder');
    expect(r.getByTestId('d18-bank-deposit-sek').textContent).toMatch(/5.000/);
    // 1 av 5 examinatorer har rapporterat.
    expect(pane.textContent).toContain('1 av 5');
  });

  it('Tillbaka-fliken första besöket säger kom tillbaka', () => {
    sim.state = baseState();
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    fireEvent.click(r.getByTestId('d18-bank-tab-again'));
    expect(r.getByTestId('d18-bank-again-first')).toBeTruthy();
  });

  it('Tillbaka-fliken med bankLastOffer från tidigare dag visar diff', () => {
    sim.state = baseState({
      day: 18,
      medals: { stensota: 'brons', metodkoket: 'silver' },
      bankLastOffer: { visitDay: 11, loanSek: 10000, medalCount: 1, reportsCount: 1, reportedPavilions: ['stensota'] }
    });
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    fireEvent.click(r.getByTestId('d18-bank-tab-again'));
    expect(r.getByTestId('d18-bank-again-last').textContent).toContain('dag 11');
    expect(r.getByTestId('d18-bank-again-now').textContent).toContain('dag 18');
    expect(r.getByTestId('d18-bank-again-diff').textContent).toMatch(/^\+/); // positivt diff
    // Ny rapport sedan sist (medalCount gick från 1 till 2).
    expect(r.getByTestId('d18-bank-again-new')).toBeTruthy();
  });

  it('Sälja-fliken har spara- och köpa-knappar', () => {
    sim.state = baseState();
    const r = render(<D18Hyttebanken onClose={() => {}} />);
    fireEvent.click(r.getByTestId('d18-bank-tab-sell'));
    expect(r.getByTestId('d18-bank-sell-save')).toBeTruthy();
    expect(r.getByTestId('d18-bank-sell-buy')).toBeTruthy();
    expect(r.getByTestId('d18-bank-sell-keep')).toBeTruthy();
  });

  it('Stäng-knappen triggar onClose', () => {
    sim.state = baseState();
    let closed = false;
    const r = render(<D18Hyttebanken onClose={() => { closed = true; }} />);
    fireEvent.click(r.getByTestId('d18-bank-close'));
    expect(closed).toBe(true);
  });
});
