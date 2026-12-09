// ORDER 360D §3 — svarsalternativen blandas visuellt men dispatch skickar
// ursprungsindex. QuestionCard renderar alternativen i en permuterad ordning
// och testid behåller ursprungsindex så att reducern (ANSWER_VISIT chosenIndex)
// fortsätter läsa bankens ordning.

// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { QuestionCard } from '../QuestionCard';
import type { BankQuestion } from '../../questionBank';

afterEach(() => cleanup());

const Q: BankQuestion = {
  id: 'test-q-1',
  pavilion: 'stensota',
  level: 'brons',
  axis: 'episteme',
  asker: 'sommelier',
  prompt: 'Vad är rätt?',
  options: ['Alpha', 'Bravo', 'Charlie', 'Delta'],
  correctIndex: 2,
  explanation: 'Charlie är rätt.',
  reference: null,
  anchor: { phase: 'morning', rawText: 'morgon' },
  track: null,
  language: 'sv',
  sourceId: 'test-src',
  placeholder: false
};

describe('ORDER 360D §3 — svarsalternativen blandas, men testid och onAnswer håller fast vid ursprungsindex', () => {
  it('varje alternativs testid är option-<originalIndex>, oavsett visningsordning', () => {
    const { getByTestId } = render(
      <QuestionCard question={Q} index={0} total={5} answered={null} onAnswer={() => {}} onNext={() => {}} nextLabel="Nästa" />
    );
    for (let i = 0; i < Q.options.length; i++) {
      const btn = getByTestId(`option-${i}`);
      // Texten i knappen ska vara options[i], dvs ursprungets text.
      expect(btn.textContent).toContain(Q.options[i]);
    }
  });

  it('onAnswer anropas med ursprungsindex även när visningsordningen är annan', () => {
    const onAnswer = vi.fn();
    const { getByTestId } = render(
      <QuestionCard question={Q} index={0} total={5} answered={null} onAnswer={onAnswer} onNext={() => {}} nextLabel="Nästa" />
    );
    // Klicka på alternativet med originalindex 2 (Charlie). Oavsett displayindex
    // ska reducern få 2.
    getByTestId('option-2').click();
    expect(onAnswer).toHaveBeenCalledWith(2);
  });

  it('data-display-index attributet varierar för att visa att blandningen sker', () => {
    // Kör 30 render-pass och räkna hur ofta displayindex skiljer sig från originalindex.
    let shuffled = 0;
    for (let k = 0; k < 30; k++) {
      const { getByTestId, unmount } = render(
        <QuestionCard question={Q} index={0} total={5} answered={null} onAnswer={() => {}} onNext={() => {}} nextLabel="Nästa" />
      );
      const disp = getByTestId('option-0').getAttribute('data-display-index');
      if (disp !== '0') shuffled += 1;
      unmount();
    }
    // Minst 50 % av gångerna ska originalindex 0 ha landat någon annanstans än position 0.
    // Detta visar att blandningen verkligen sker (inte bara teoretiskt).
    expect(shuffled).toBeGreaterThanOrEqual(15);
  });
});
