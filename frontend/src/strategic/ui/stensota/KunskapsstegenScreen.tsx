// ORDER 350H2 + 350L (Anders 2026-12-03/04) — Kunskapsstegen spelbar från början till slut:
// starta (kräver silver i två paviljonger + en körning per vecka), svara, välja Stanna/Gå vidare,
// tillbaka till säkra steget vid fel, belöning i rykte + publicitet vid avslut.
//
// ORDER 384A §9 (Anders 2026-12-11) — Overlayen krympt till en centrerad panel (nxs-stegen-panel)
// så spelaren inte tappar byn ur sikte. Rubriken "Steg N av 8" får en axel-etikett
// (Veta/Göra/Bedöma per A6) så man vet vilken kunskapsform frågan tränar.

import { strings } from '../../../content/strings';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { canStartKunskapsstegen, NUM_STEPS, STEG_REWARD } from '../../stensota/kunskapsstegen';
import { bankQuestionById } from '../../knowledge/questionBank';
import { forloppQuestionById, isForloppId } from '../../knowledge/forloppRegistry';
import { OrdningCard } from '../service/OrdningCard';
import '../screens/screens.css';

function AxisTag({ axis }: { axis: 'episteme' | 'techne' | 'phronesis' | null }) {
  if (!axis) return null;
  const k = strings.knowledge;
  const short = (k as unknown as { axesShort: Record<string, string> }).axesShort?.[axis];
  const greek = (k.axes as Record<string, string>)[axis];
  if (!short) return null;
  return (
    <span className="nxs-stegen-axis" data-testid={`stegen-axis-${axis}`}>
      · {short} <span style={{ opacity: 0.6 }}>({greek})</span>
    </span>
  );
}

export function KunskapsstegenScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const t = strings.kunskapsstegen;
  const ks = sim.kunskapsstegen;
  const canStart = canStartKunskapsstegen(sim);

  const close = () => {
    dispatch({ type: 'KUNSKAPSSTEGEN_CLOSE' });
    onDone();
  };

  // Inte igång — startskärm.
  if (!ks || ks.completed) {
    return (
      <div className="nxs-stegen-backdrop" role="dialog" aria-modal="true" data-testid="screen-kunskapsstegen">
        <div className="nx nxs-stegen-panel">
          <h1>{t.heading}</h1>
          <p className="nx-body">{t.lead}</p>
          {ks && ks.completed && (
            <div data-testid="kunskapsstegen-completed" style={{ marginTop: 16, padding: 12, background: 'rgba(255,255,255,.05)', borderRadius: 4 }}>
              <strong>{t.lastRun(ks.stepReached ?? 0, NUM_STEPS)}</strong>
              <p className="nx-small">{t.lastSafe(ks.safeStep)}</p>
            </div>
          )}
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="nx-button"
              data-testid="kunskapsstegen-start"
              disabled={!canStart}
              onClick={() => dispatch({ type: 'KUNSKAPSSTEGEN_START' })}
            >
              {t.start}
            </button>
            <button type="button" className="nx-button" onClick={close} data-testid="kunskapsstegen-close">{t.close}</button>
          </div>
          {!canStart && !ks && <p className="nx-small nx-muted" style={{ marginTop: 8 }}>{t.needSilver}</p>}
        </div>
      </div>
    );
  }

  // Körning pågår.
  const questionId = ks.questionIds?.[ks.step];
  if (!questionId) {
    return (
      <div className="nxs-stegen-backdrop" role="dialog" aria-modal="true" data-testid="screen-kunskapsstegen">
        <div className="nx nxs-stegen-panel">
          <p>{t.noQuestions}</p>
          <button type="button" className="nx-button" onClick={close}>{t.close}</button>
        </div>
      </div>
    );
  }

  const ord = isForloppId(questionId) ? forloppQuestionById(questionId) : null;
  const q = !ord ? bankQuestionById(questionId) : null;
  const axis = (ord?.axis ?? q?.axis ?? null) as 'episteme' | 'techne' | 'phronesis' | null;

  // Efter svar: förklaring + Stanna/Gå vidare (rätt) eller Tillbaka till säkra steget (fel).
  if (ks.lastCorrect !== null) {
    const correct = ks.lastCorrect;
    return (
      <div className="nxs-stegen-backdrop" role="dialog" aria-modal="true" data-testid="screen-kunskapsstegen">
        <div className="nx nxs-stegen-panel">
          <h2>{t.stepOf(ks.step + 1, NUM_STEPS)}<AxisTag axis={axis} /></h2>
          <p className="nx-body">
            <strong>{correct ? t.right : t.wrong}.</strong>{' '}
            {ord ? ord.explanation : q?.explanation ?? ''}
          </p>
          {correct && (
            <div style={{ marginTop: 16 }}>
              <p className="nx-small">{t.stayOrContinuePrompt(ks.step + 1)}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="nx-button" data-testid="kunskapsstegen-stay" onClick={() => dispatch({ type: 'KUNSKAPSSTEGEN_STAY' })}>{t.stay}</button>
                <button type="button" className="nx-button" data-testid="kunskapsstegen-continue" onClick={() => dispatch({ type: 'KUNSKAPSSTEGEN_CONTINUE' })}>{t.goOn}</button>
              </div>
            </div>
          )}
          {!correct && (
            <div style={{ marginTop: 16 }}>
              <p className="nx-small">{t.backToSafe(ks.safeStep)}</p>
              <button type="button" className="nx-button" data-testid="kunskapsstegen-back" onClick={() => dispatch({ type: 'KUNSKAPSSTEGEN_CONTINUE' })}>{t.backButton}</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Väntar på svar.
  return (
    <div className="nxs-stegen-backdrop" role="dialog" aria-modal="true" data-testid="screen-kunskapsstegen">
      <div className="nx nxs-stegen-panel">
        <div className="nx-label nx-accent-text">{t.stepOf(ks.step + 1, NUM_STEPS)}<AxisTag axis={axis} /></div>
        {ord ? (
          <OrdningCard
            key={ord.id}
            question={ord}
            onSubmit={(_score, ordering) => dispatch({ type: 'KUNSKAPSSTEGEN_ANSWER', ordering })}
          />
        ) : q ? (
          <div>
            <h2>{q.prompt}</h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {q.options.map((opt, i) => (
                <li key={i} style={{ margin: '4px 0' }}>
                  <button
                    type="button"
                    className="nx-button"
                    data-testid={`kunskapsstegen-option-${i}`}
                    onClick={() => dispatch({ type: 'KUNSKAPSSTEGEN_ANSWER', chosenIndex: i })}
                    style={{ width: '100%', textAlign: 'left' }}
                  >
                    <strong>{String.fromCharCode(65 + i)}.</strong> {opt}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>{t.noQuestions}</p>
        )}
        <div style={{ marginTop: 16 }}>
          <button type="button" className="nx-button" onClick={close} data-testid="kunskapsstegen-close">{t.close}</button>
          <p className="nx-small nx-muted" style={{ marginTop: 8 }}>{t.rewardHint(STEG_REWARD.guestBuzzDays)}</p>
        </div>
      </div>
    </div>
  );
}
