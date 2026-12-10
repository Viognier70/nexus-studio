// @vitest-environment jsdom
// ORDER 380F (Anders 2026-12-09, provspelet) — Kunskapsgrunden-modalen:
// härkomstraden, Escape stänger, extern länk öppnas i ny flik.

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { KnowledgeFoundationLayer, openKnowledgeFoundation } from '../KnowledgeFoundation';

beforeEach(() => { act(() => { /* reset global state */ }); });
afterEach(() => { fireEvent.keyDown(window, { key: 'Escape' }); cleanup(); });

describe('ORDER 380F — Kunskapsgrunden-modalen', () => {
  it('visar härkomstraden ("House of the Meal → ...") överst', () => {
    const r = render(<KnowledgeFoundationLayer />);
    act(() => openKnowledgeFoundation());
    expect(r.getByTestId('knowledge-foundation')).toBeTruthy();
    const crumb = r.getByTestId('kf-breadcrumb');
    // Testerna läser engelska (src/test/testLanguage.ts). Både SV- och EN-texten
    // innehåller "Måltidsbiblioteket" som husets rum.
    expect(crumb.textContent).toContain('Måltidsbiblioteket');
    expect(crumb.textContent?.toLowerCase()).toContain('knowledge foundation');
  });

  it('Escape stänger modalen', () => {
    const r = render(<KnowledgeFoundationLayer />);
    act(() => openKnowledgeFoundation());
    expect(r.queryByTestId('knowledge-foundation')).toBeTruthy();
    act(() => { fireEvent.keyDown(window, { key: 'Escape' }); });
    expect(r.queryByTestId('knowledge-foundation')).toBeNull();
  });

  it('extern länk öppnas i ny flik (target=_blank + rel=noopener)', () => {
    const r = render(<KnowledgeFoundationLayer />);
    act(() => openKnowledgeFoundation());
    const link = r.getByTestId('kf-external-link') as HTMLAnchorElement;
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.href).toContain('gusto.science/foundation');
  });
});
