// @vitest-environment jsdom
// ORDER 401 Del 1 — Inledningens fem steg renderas och navigerar mellan steg.
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { D18Inledning } from '../D18Inledning';

afterEach(cleanup);

describe('ORDER 401 Del 1 — D18Inledning', () => {
  it('renderar steg 1 med Åsa + startknapp Nästa', () => {
    const r = render(<D18Inledning onDone={() => {}} onSkip={() => {}} />);
    const root = r.getByTestId('d18-inledning');
    expect(root.getAttribute('data-step')).toBe('1');
    expect(r.getByTestId('d18-next')).toBeTruthy();
    expect(r.getByTestId('d18-skip')).toBeTruthy();
    expect(r.getByTestId('d18-scene-asa')).toBeTruthy();
  });

  it('navigerar steg 1 → 5 med Nästa', () => {
    const r = render(<D18Inledning onDone={() => {}} onSkip={() => {}} />);
    for (let s = 1; s < 5; s++) {
      expect(r.getByTestId('d18-inledning').getAttribute('data-step')).toBe(String(s));
      fireEvent.click(r.getByTestId('d18-next'));
    }
    expect(r.getByTestId('d18-inledning').getAttribute('data-step')).toBe('5');
    expect(r.getByTestId('d18-again')).toBeTruthy();
    expect(r.getByTestId('d18-start')).toBeTruthy();
  });

  it('Se inledningen igen återställer till steg 1', () => {
    const r = render(<D18Inledning onDone={() => {}} onSkip={() => {}} />);
    for (let s = 1; s < 5; s++) fireEvent.click(r.getByTestId('d18-next'));
    fireEvent.click(r.getByTestId('d18-again'));
    expect(r.getByTestId('d18-inledning').getAttribute('data-step')).toBe('1');
  });

  it('steg 3 visar alla tre sätten att kunna (Veta, Göra, Bedöma)', () => {
    const r = render(<D18Inledning onDone={() => {}} onSkip={() => {}} />);
    fireEvent.click(r.getByTestId('d18-next')); // → 2
    fireEvent.click(r.getByTestId('d18-next')); // → 3
    expect(r.getByTestId('d18-form-veta')).toBeTruthy();
    expect(r.getByTestId('d18-form-gora')).toBeTruthy();
    expect(r.getByTestId('d18-form-bedoma')).toBeTruthy();
  });

  it('Börja i Måltidens hus triggar onDone', () => {
    let done = false;
    const r = render(<D18Inledning onDone={() => { done = true; }} onSkip={() => {}} />);
    for (let s = 1; s < 5; s++) fireEvent.click(r.getByTestId('d18-next'));
    fireEvent.click(r.getByTestId('d18-start'));
    expect(done).toBe(true);
  });

  it('Hoppa över inledningen triggar onSkip', () => {
    let skipped = false;
    const r = render(<D18Inledning onDone={() => {}} onSkip={() => { skipped = true; }} />);
    fireEvent.click(r.getByTestId('d18-skip'));
    expect(skipped).toBe(true);
  });
});
