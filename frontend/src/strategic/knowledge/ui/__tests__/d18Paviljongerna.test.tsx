// @vitest-environment jsdom
// ORDER 401 Del 4 — Paviljongerna: alla fem syns, Åsas rad följer focus.
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../../../content/language';
import { D18Paviljongerna } from '../D18Paviljongerna';
import type { SimulationState } from '../../../types';

beforeAll(() => setLanguage('sv'));

const sim = vi.hoisted(() => ({ state: null as SimulationState | null, dispatch: vi.fn() }));
vi.mock('../../../simulation/SimulationProvider', () => ({
  useSimState: () => sim.state,
  useSimDispatch: () => sim.dispatch
}));

function baseState(focus: 'kock' | 'maltidskreator' | 'sommelier' | null = null, medals: Partial<SimulationState['medals']> = {}): SimulationState {
  return {
    player: focus ? { name: 'A', consent: true, focus } : { name: 'A', consent: true },
    medals
  } as unknown as SimulationState;
}

afterEach(cleanup);

describe('ORDER 401 Del 4 — Paviljongerna (D18 bild 14)', () => {
  it('alla fem platser syns samtidigt', () => {
    sim.state = baseState();
    const r = render(<D18Paviljongerna onClose={() => {}} />);
    expect(r.getByTestId('d18-pav-bibliotek')).toBeTruthy();
    expect(r.getByTestId('d18-pav-teatern')).toBeTruthy();
    expect(r.getByTestId('d18-pav-metodkoket')).toBeTruthy();
    expect(r.getByTestId('d18-pav-stensota')).toBeTruthy();
    expect(r.getByTestId('d18-pav-kalastorget')).toBeTruthy();
  });

  it('Åsas rad för "inte valt" nämner alla fem', () => {
    sim.state = baseState();
    const r = render(<D18Paviljongerna onClose={() => {}} />);
    const asa = r.getByTestId('d18-pav-asa');
    expect(asa.getAttribute('data-focus')).toBe('none');
    const text = asa.textContent ?? '';
    expect(text).toContain('Biblioteket');
    expect(text).toContain('teatern');
    expect(text).toContain('Metodköket');
    expect(text).toContain('Stensöta');
    expect(text).toContain('Kalastorget');
  });

  it('Åsas rad för kock pekar på Metodköket', () => {
    sim.state = baseState('kock');
    const r = render(<D18Paviljongerna onClose={() => {}} />);
    const asa = r.getByTestId('d18-pav-asa');
    expect(asa.getAttribute('data-focus')).toBe('kock');
    expect(asa.textContent).toContain('Metodköket');
  });

  it('Åsas rad för sommelier pekar på Stensöta', () => {
    sim.state = baseState('sommelier');
    const r = render(<D18Paviljongerna onClose={() => {}} />);
    const asa = r.getByTestId('d18-pav-asa');
    expect(asa.getAttribute('data-focus')).toBe('sommelier');
    expect(asa.textContent).toContain('Stensöta');
  });

  it('medalj på plats visas; utan medalj står "Inget prov ännu"', () => {
    sim.state = baseState(null, { stensota: 'brons', metodkoket: 'silver' });
    const r = render(<D18Paviljongerna onClose={() => {}} />);
    const stensota = r.getByTestId('d18-pav-stensota');
    expect(stensota.textContent).toContain('brons');
    const kalas = r.getByTestId('d18-pav-kalastorget');
    expect(kalas.textContent).toContain('Inget prov ännu');
  });

  it('Till Hyttebanken triggar onClose', () => {
    sim.state = baseState();
    let closed = false;
    const r = render(<D18Paviljongerna onClose={() => { closed = true; }} />);
    const btn = r.getByTestId('d18-pav-to-bank') as HTMLButtonElement;
    btn.click();
    expect(closed).toBe(true);
  });
});
