// @vitest-environment jsdom
// ORDER 370B.3 (Anders 2026-12-09) — OrdningCard: det kritiska steget får sitt eget utseende
// först när svaret visas. Före insändning ska inget steg märkas; efter insändning märks det
// kritiska steget med data-critical="true" och en synlig "Kritiskt"-bricka.

import { describe, expect, it, afterEach } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { createElement } from 'react';
import { OrdningCard } from '../OrdningCard';
import type { OrdningQuestion } from '../../../knowledge/questionFormats';

const question: OrdningQuestion = {
  id: 'test-forlopp',
  format: 'ordning',
  pavilion: 'metodkoket',
  level: 'brons',
  axis: 'techne',
  track: 'kok',
  prompt: 'Test-förlopp',
  steps: ['Steg A', 'Steg B (kritiskt)', 'Steg C'],
  criticalIndex: 1,
  explanation: 'Testförklaring'
};

afterEach(() => cleanup());

describe('ORDER 370B.3 — kritiska steget markeras bara efter svaret', () => {
  it('innan insändning: inget steg markerat som kritiskt', () => {
    const { container } = render(createElement(OrdningCard, { question }));
    const steps = container.querySelectorAll('[data-testid^="ordning-step-"]');
    steps.forEach((el) => expect(el.getAttribute('data-critical')).toBe('false'));
    expect(container.querySelector('[data-testid="ordning-critical-badge"]')).toBeNull();
  });

  it('efter insändning: det kritiska steget markeras', () => {
    const { container } = render(createElement(OrdningCard, { question }));
    const submit = container.querySelector('[data-testid="ordning-submit"]') as HTMLElement;
    fireEvent.click(submit);
    // criticalIndex = 1 ska vara markerat.
    const steps = container.querySelectorAll('[data-testid^="ordning-step-"]');
    const marked = Array.from(steps).filter((el) => el.getAttribute('data-critical') === 'true');
    expect(marked).toHaveLength(1);
    expect(marked[0].getAttribute('data-original-index')).toBe('1');
    expect(container.querySelector('[data-testid="ordning-critical-badge"]')).not.toBeNull();
  });
});
