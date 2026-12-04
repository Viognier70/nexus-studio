// ORDER 350H2 (Anders 2026-12-03) — Dagens vin spelbart.
// ORDER 350K (Anders 2026-12-04) — kopplad till reducern: ett försök per dag, krediter på T första
// lösningen någonsin, evidensrad i portföljen via dagensVinLog.

import { useEffect, useState } from 'react';
import { VINLISTA, DAGENS_VIN_GUESSES, dagensVinFor, guessFeedback, isWin, type VinSpec, type GuessFeedback } from '../../stensota/dagensVin';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { strings } from '../../../content/strings';

function Badge({ ok, label }: { ok: boolean; label: string }) {
  return <span style={{ display: 'inline-block', padding: '2px 8px', margin: 2, background: ok ? '#2a7' : '#722', borderRadius: 4, fontSize: 12 }}>{label}</span>;
}

export function DagensVinScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const t = strings.dagensVin;
  const seed = sim.seed ?? 0;
  const day = sim.day.dayNumber;
  const target = dagensVinFor(seed, day);

  // ORDER 350K — ett försök per dag. Om dagen redan är loggad: visa resultatet (låst).
  const todaysLog = (sim.dagensVinLog ?? []).find((e) => e.dayNumber === day);
  const [guesses, setGuesses] = useState<VinSpec[]>([]);
  const [selected, setSelected] = useState<string>(VINLISTA[0].id);
  const [resultSent, setResultSent] = useState<boolean>(!!todaysLog);

  const won = guesses.some((g) => isWin(target, g));
  const over = guesses.length >= DAGENS_VIN_GUESSES || won;

  // Skicka resultatet till reducern när försöket är slut, bara en gång.
  useEffect(() => {
    if (!over || resultSent || todaysLog) return;
    dispatch({ type: 'DAGENS_VIN_RESULT', guesses: guesses.length, solved: won });
    setResultSent(true);
  }, [over, resultSent, todaysLog, dispatch, guesses.length, won]);

  const submit = () => {
    const vin = VINLISTA.find((v) => v.id === selected);
    if (!vin || over || todaysLog) return;
    setGuesses([...guesses, vin]);
  };

  const feedbacks: GuessFeedback[] = guesses.map((g, i) => guessFeedback(target, g, i > 0 ? guesses[i - 1] : undefined));

  const alreadyPlayedToday = !!todaysLog && guesses.length === 0;

  return (
    <div className="nx nx-dagens-vin nx-screen" role="dialog" aria-modal="true" data-testid="screen-dagens-vin" style={{ padding: 16 }}>
      <h1>{t.heading}</h1>
      <p className="nx-small">{t.lead}</p>

      {alreadyPlayedToday && (
        <div data-testid="dagens-vin-already" style={{ marginTop: 12, padding: 12, background: 'rgba(255,255,255,.05)', borderRadius: 4 }}>
          <strong>{t.alreadyPlayed}</strong>
          <p className="nx-small">{todaysLog.solved ? t.todaySolved(todaysLog.guesses) : t.todayFailed}</p>
          <p className="nx-small">{t.answer(target.name, target.farg, target.druva, target.region, target.land)}</p>
        </div>
      )}

      <div className="nx-dagens-vin-guesses">
        {feedbacks.map((fb, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <strong>{i + 1}. {fb.guess.name}</strong>
            <div>
              <Badge ok={fb.farg === 'match'} label={`${t.labels.farg}: ${fb.guess.farg}`} />
              <Badge ok={fb.druva === 'match'} label={`${t.labels.druva}: ${fb.guess.druva}`} />
              <Badge ok={fb.land === 'match'} label={`${t.labels.land}: ${fb.guess.land}${fb.land === 'miss' && fb.landDistance !== 'unknown' ? ' (' + (fb.landDistance === 'closer' ? t.distance.closer : fb.landDistance === 'farther' ? t.distance.farther : t.distance.same) + ')' : ''}`} />
              <Badge ok={fb.region === 'match'} label={`${t.labels.region}: ${fb.guess.region}`} />
              <Badge ok={fb.klimat === 'match'} label={`${t.labels.klimat}: ${fb.guess.klimat}`} />
              <Badge ok={fb.stil === 'match'} label={`${t.labels.stil}: ${fb.guess.stil}`} />
            </div>
          </div>
        ))}
      </div>

      {!over && !alreadyPlayedToday && (
        <div style={{ marginTop: 12 }}>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} style={{ marginRight: 8 }} data-testid="dagens-vin-select">
            {VINLISTA.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <button type="button" className="nx-button" onClick={submit} data-testid="dagens-vin-guess">
            {t.guess(guesses.length + 1, DAGENS_VIN_GUESSES)}
          </button>
        </div>
      )}

      {won && (
        <div data-testid="dagens-vin-won" style={{ marginTop: 16, padding: 12, background: '#2a7', borderRadius: 4 }}>
          <strong>{t.wonHeading(guesses.length)}</strong>
          <p className="nx-small">{t.answer(target.name, target.farg, target.druva, target.region, target.land)}</p>
          {!todaysLog && !(sim.dagensVinLog ?? []).some((e) => e.solved) && (
            <p className="nx-small nx-accent-text" data-testid="dagens-vin-credits">{t.firstCreditsNote}</p>
          )}
        </div>
      )}
      {!won && over && (
        <div data-testid="dagens-vin-lost" style={{ marginTop: 16, padding: 12, background: '#722', borderRadius: 4 }}>
          <strong>{t.lostHeading(target.name)}</strong>
          <p className="nx-small">{t.answer(target.name, target.farg, target.druva, target.region, target.land)}</p>
        </div>
      )}

      <footer style={{ marginTop: 16 }}>
        <button type="button" className="nx-button" onClick={onDone} data-testid="dagens-vin-close">{t.close}</button>
      </footer>
    </div>
  );
}
