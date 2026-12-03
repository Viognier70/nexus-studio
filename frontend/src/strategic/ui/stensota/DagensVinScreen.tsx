// ORDER 350H2 (Anders 2026-12-03) — Dagens vin spelbart. Sex gissningar, efter varje visas för
// varje egenskap om den stämmer. Vinner spelaren ger dispatch krediter på T första gången
// (följdorder: koppla till reducer).

import { useState } from 'react';
import { VINLISTA, DAGENS_VIN_GUESSES, dagensVinFor, guessFeedback, isWin, type VinSpec, type GuessFeedback } from '../../stensota/dagensVin';
import { useSimState } from '../../simulation/SimulationProvider';

function Badge({ ok, label }: { ok: boolean; label: string }) {
  return <span style={{ display: 'inline-block', padding: '2px 8px', margin: 2, background: ok ? '#2a7' : '#722', borderRadius: 4, fontSize: 12 }}>{label}</span>;
}

export function DagensVinScreen({ onDone }: { onDone: () => void }) {
  const sim = useSimState();
  const seed = sim.seed ?? 0;
  const day = sim.day.dayNumber;
  const target = dagensVinFor(seed, day);
  const [guesses, setGuesses] = useState<VinSpec[]>([]);
  const [selected, setSelected] = useState<string>(VINLISTA[0].id);

  const won = guesses.some((g) => isWin(target, g));
  const over = guesses.length >= DAGENS_VIN_GUESSES || won;

  const submit = () => {
    const vin = VINLISTA.find((v) => v.id === selected);
    if (!vin || over) return;
    setGuesses([...guesses, vin]);
  };

  const feedbacks: GuessFeedback[] = guesses.map((g, i) => guessFeedback(target, g, i > 0 ? guesses[i - 1] : undefined));

  return (
    <div className="nx nx-dagens-vin" role="dialog" aria-modal="true" data-testid="screen-dagens-vin" style={{ padding: 16 }}>
      <h1>Dagens vin</h1>
      <p className="nx-small">Sex gissningar. Efter varje visas vilka egenskaper som stämmer.</p>

      <div className="nx-dagens-vin-guesses">
        {feedbacks.map((fb, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <strong>{i + 1}. {fb.guess.name}</strong>
            <div>
              <Badge ok={fb.farg === 'match'} label={`Färg: ${fb.guess.farg}`} />
              <Badge ok={fb.druva === 'match'} label={`Druva: ${fb.guess.druva}`} />
              <Badge ok={fb.land === 'match'} label={`Land: ${fb.guess.land}${fb.land === 'miss' && fb.landDistance !== 'unknown' ? ' (' + (fb.landDistance === 'closer' ? 'närmare' : fb.landDistance === 'farther' ? 'längre bort' : 'samma') + ')' : ''}`} />
              <Badge ok={fb.region === 'match'} label={`Region: ${fb.guess.region}`} />
              <Badge ok={fb.klimat === 'match'} label={`Klimat: ${fb.guess.klimat}`} />
              <Badge ok={fb.stil === 'match'} label={`Stil: ${fb.guess.stil}`} />
            </div>
          </div>
        ))}
      </div>

      {!over && (
        <div style={{ marginTop: 12 }}>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} style={{ marginRight: 8 }}>
            {VINLISTA.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <button type="button" className="nx-button" onClick={submit}>Gissa ({guesses.length + 1}/{DAGENS_VIN_GUESSES})</button>
        </div>
      )}

      {won && (
        <div style={{ marginTop: 16, padding: 12, background: '#2a7', borderRadius: 4 }}>
          <strong>Du löste Dagens vin på {guesses.length} gissningar!</strong>
          <p className="nx-small">{target.name} — {target.farg} från {target.region}, {target.land}.</p>
        </div>
      )}
      {!won && over && (
        <div style={{ marginTop: 16, padding: 12, background: '#722', borderRadius: 4 }}>
          <strong>Dagens vin var {target.name}.</strong>
          <p className="nx-small">{target.farg} {target.druva} från {target.region}, {target.land} ({target.klimat}, {target.stil}).</p>
        </div>
      )}

      <footer style={{ marginTop: 16 }}>
        <button type="button" className="nx-button" onClick={onDone}>Stäng</button>
      </footer>
    </div>
  );
}
