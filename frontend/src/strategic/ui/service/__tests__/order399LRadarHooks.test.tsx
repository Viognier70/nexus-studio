// @vitest-environment jsdom
//
// ORDER 399 Del 4 L — RadarPanel måste rendera samma hook-count i varje period.
// Innan fixen: useRef(prevRef/switchRef) låg EFTER early-return på morgonen,
// så när period gick morning → lunch (service-start) kraschade React med
// "Rendered more hooks than during the previous render."

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SimulationState } from '../../../types';

const sim = vi.hoisted(() => ({ state: null as SimulationState | null }));
vi.mock('../../../simulation/SimulationProvider', () => ({
  useSimState: () => sim.state
}));

import { RadarPanel } from '../RadarPanel';

afterEach(() => cleanup());

function minState(period: 'morning' | 'lunch'): SimulationState {
  return {
    day: { period, dayNumber: 1 },
    economy: { businessClass: 'foodtruck', truckSpot: 'torget' },
    guests: []
  } as unknown as SimulationState;
}

describe('ORDER 399 Del 4 L — RadarPanel hooks are stable across period transition', () => {
  it('renders without hook-order crash when period goes morning → lunch', () => {
    sim.state = minState('morning');
    const { rerender } = render(<RadarPanel />);
    // Period transition — service-start. Pre-fix detta kastade:
    // "Rendered more hooks than during the previous render."
    sim.state = minState('lunch');
    expect(() => rerender(<RadarPanel />)).not.toThrow();
  });
});
