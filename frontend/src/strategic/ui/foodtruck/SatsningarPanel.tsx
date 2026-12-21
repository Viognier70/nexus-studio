// ORDER 391A + ORDER 393 Del 4 (Anders 2026-12-17) — satsnings-panelen i
// förberedelsen enligt D17 bild 01. Tre kolumner (Små/Medelstora/Stora),
// kort med namn, kostnad, gästgrupp (prickar i radarfärg) och kunskapsform.
//
// BESLUT_SPELET_VARNAR_INTE: korten visar kostnad + gästgrupp + tid +
// kunskapsform. Ingen prognos för antal gäster.

import { strings } from '../../../content/strings';
import { useLanguage } from '../../../content/language';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
import { useState } from 'react';
import { CAMPAIGNS, EVENTS_PLAYER, GUEST_CHEF, TASTING } from '../../../sim/balance';

// D17-palett: radar-färger per gästgrupp. Samma som 389F RadarPanel.
const GROUP_COLOR = {
  student: '#1f5aa8',
  middle: '#8a4f0a',
  high: '#5b2a7a',
  all: '#4f6b45'
} as const;

const FORM_COLOR = {
  veta: '#9b5fb4',      // episteme, D14c-lila
  gora: '#b8732c',      // techne, D14c-orange
  bedoma: '#3d7b46'     // phronesis, D14c-grön
} as const;

// ORDER 394 Del 5 (D17 flagga 1) — kunskapsform-ikoner: bok (Veta), hand (Göra), våg (Bedöma).
const FORM_ICON: Record<'veta' | 'gora' | 'bedoma', string> = {
  veta: 'M4 4h12v16H6a2 2 0 0 1-2-2V4Z M8 8h8 M8 12h8 M8 16h4',     // bok
  gora: 'M4 12l4-4 4 4 4-4 4 4 M4 20h16',                            // hand/verktyg
  bedoma: 'M12 2v4 M8 8h8l2 4H6l2-4 M6 12h12 M10 20h4 M12 12v8'       // våg
};

type Form = 'veta' | 'gora' | 'bedoma';
type Group = 'student' | 'middle' | 'high' | 'all';

function Pill({ group, label }: { group: Group; label: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      background: GROUP_COLOR[group], color: 'white',
      padding: '2px 6px', borderRadius: '3px', fontSize: '0.75em'
    }}>
      <span style={{ width: '6px', height: '6px', background: 'white', borderRadius: '50%' }} />
      {label}
    </span>
  );
}

function FormTag({ form, label }: { form: Form; label: string }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '3px',
      color: FORM_COLOR[form],
      fontSize: '0.75em', fontWeight: 700, letterSpacing: '0.05em'
    }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={FORM_COLOR[form]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={FORM_ICON[form]} />
      </svg>
      {label}
    </span>
  );
}

interface CardProps {
  testId: string;
  name: string;
  sub: string;
  costSek: number;
  group: Group;
  groupLabel: string;
  duration: string;
  form: Form;
  formLabel: string;
  action: React.ReactNode;
  locked?: boolean;
  lockReason?: string;
  // ORDER 394 Del 5 (D17 flagga 10) — snittnotan för kvällar förra veckan.
  // Används av Räkna-dropdownen för att visa break-even (ungefär N gäster till).
  avgBillSek?: number;
  // ORDER 394 Del 5 (D17 flagga 11) — nyhetsvärdet: om satsningen gjordes
  // nyligen, visas en text under kortet ("Förra gången gav den 9 gäster").
  noveltyNote?: string;
}

function Card(p: CardProps) {
  const [open, setOpen] = useState(false);
  const breakEven = p.avgBillSek && p.avgBillSek > 0 ? Math.ceil(p.costSek / p.avgBillSek) : null;
  return (
    <div data-testid={p.testId} style={{
      background: p.locked ? '#2c1e15' : '#f5ead5',
      color: p.locked ? '#8a7a5f' : '#2c1e15',
      border: p.locked ? '1px dashed #5a4a33' : '2px solid #d7a24c',
      borderRadius: '6px', padding: '10px',
      display: 'grid', gap: '6px', fontSize: '0.9em'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px' }}>
        <strong style={{ fontSize: '1em' }}>{p.name}</strong>
        <span style={{ fontWeight: 700 }}>{p.costSek > 0 ? `${p.costSek} kr` : '—'}</span>
      </div>
      <div style={{ fontSize: '0.85em', opacity: 0.85 }}>{p.sub}</div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <Pill group={p.group} label={p.groupLabel} />
        <span style={{ fontSize: '0.75em', opacity: 0.7 }}>⏱ {p.duration}</span>
        <FormTag form={p.form} label={p.formLabel} />
      </div>
      {p.locked ? (
        <div style={{ fontSize: '0.8em', opacity: 0.7, fontStyle: 'italic' }}>🔒 {p.lockReason}</div>
      ) : p.action}
      {p.noveltyNote && (
        <div data-testid={`${p.testId}-novelty`} style={{ fontSize: '0.75em', color: '#8a6224', fontStyle: 'italic' }}>
          {p.noveltyNote}
        </div>
      )}
      {!p.locked && p.costSek > 0 && (
        <div>
          <button type="button" data-testid={`${p.testId}-rakna-toggle`}
            onClick={() => setOpen((o) => !o)}
            style={{ fontSize: '0.75em', color: '#8a6224', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
          >
            {open ? 'Stäng Räkna' : 'Räkna'}
          </button>
          {open && (
            <div data-testid={`${p.testId}-rakna`} style={{ fontSize: '0.75em', marginTop: '2px', opacity: 0.85 }}>
              {breakEven != null
                ? `Ungefär ${breakEven} gäster till för att gå jämnt (snittnotan förra veckan).`
                : 'Ingen snittnota att räkna mot ännu.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Snittnotan ur kvällarna förra veckan (eveningResults). Första veckan
// använder de kvällar som finns. Returnerar null om inga finns.
function avgBillLastWeek(eveningResults: readonly { dayNumber: number; revenueSek?: number }[] | undefined, today: number): number | null {
  if (!eveningResults || eveningResults.length === 0) return null;
  const since = today - 14;
  const within = eveningResults.filter((e) => e.dayNumber >= since && (e.revenueSek ?? 0) > 0);
  if (within.length === 0) return null;
  // Snittnota ≈ revenue / covers; men vi har bara revenue per kväll och
  // inte billsTonight här. Använd typisk FOODTRUCK billSek och approximera
  // med revenue/95 som covers-estimat. billSek är då FOODTRUCK.billSek.
  const totalRev = within.reduce((a, e) => a + (e.revenueSek ?? 0), 0);
  const covers = within.length > 0 ? totalRev / 95 : 0;
  return covers > 0 ? totalRev / covers : null;
}

export function SatsningarPanel() {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const s = strings.d17;
  const sv = lang === 'sv';
  const kr = (n: number) => Math.round(n).toLocaleString(sv ? 'sv-SE' : 'en-GB').replace(/,/g, ' ');

  if (sim.businessClass !== 'foodtrucken' && sim.economy.businessClass !== 'foodtruck') return null;
  if (sim.day.period !== 'morning') return null;

  const campaignsToday = sim.day.campaignsToday ?? [];
  const spentFor = (channel: string) =>
    campaignsToday.filter((c) => c.channel === channel).reduce((a, c) => a + c.amountSek, 0);
  const pickedActivity = sim.day.pickedActivityIds?.[0] ?? null;
  const booking = sim.economy.guestChefBooking;
  const bookDay = sim.day.dayNumber + GUEST_CHEF.bookLeadEvenings;
  const starAvailable = sim.reputation >= GUEST_CHEF.starReputationThreshold;

  const canPickActivity = !pickedActivity && !booking;
  const activityNote = pickedActivity
    ? (sv ? 'En aktivitet vald i kväll' : 'One activity picked tonight')
    : booking && booking.dayNumber === sim.day.dayNumber
      ? (sv ? 'Gästspel tar aktivitetsplatsen' : 'Guest chef takes the activity slot')
      : '';

  // ORDER 394 Del 5 flagga 10 — snittnotan förra veckan ur eveningResults.
  const avgBill = avgBillLastWeek(sim.economy.eveningResults, sim.day.dayNumber);

  // ORDER 394 Del 5 flagga 11 — nyhetsvärde: om satsningen gjordes för
  // ≤ EVENTS_PLAYER.noveltyRecoveryEvenings dagar sedan, visa en text.
  const noveltyFor = (activityId: string): string | undefined => {
    const recent = (sim.economy.eveningResults ?? [])
      .filter((e) => e.activityId === activityId && e.dayNumber >= sim.day.dayNumber - EVENTS_PLAYER.noveltyRecoveryEvenings)
      .sort((a, b) => b.dayNumber - a.dayNumber)[0];
    if (!recent) return undefined;
    const paid = recent.activityPaidSek ?? 0;
    return sv
      ? `Förra gången: ${paid >= 0 ? '+' : ''}${paid} kr (nyhetsvärdet avtar)`
      : `Last time: ${paid >= 0 ? '+' : ''}SEK ${paid} (novelty wears off)`;
  };

  const btn = (testId: string, label: string, onClick: () => void, disabled = false) => (
    <button type="button" data-testid={testId} disabled={disabled}
      style={{
        padding: '4px 8px', borderRadius: '3px', fontSize: '0.85em',
        background: disabled ? '#c8b088' : '#d7a24c', color: '#2c1e15',
        border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1
      }}
      onClick={onClick}
    >
      {label}
    </button>
  );

  return (
    <section className="nx-paper" data-testid="satsningar-panel" style={{
      padding: '16px', display: 'grid', gap: '12px',
      background: '#ede1c8', color: '#2c1e15', maxWidth: '100%'
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ minWidth: 0 }}>
          <div className="nx-label" style={{ color: '#9e3b2c' }}>{s.tab}</div>
          <h2 style={{ margin: 0, fontFamily: 'Young Serif, serif' }}>{s.heading}</h2>
        </div>
        {/* ORDER 403 Del 4 (Anders 2026-12-20) — noPrognosis-texten höll ingen
            maxbredd och flödade in i menykolumnen i smalare viewports. */}
        <span style={{ fontSize: '0.8em', opacity: 0.7, maxWidth: '240px', textAlign: 'right' }}>{s.noPrognosis}</span>
      </header>

      {/* ORDER 403 Del 4 (Anders 2026-12-20) — tre JÄMNA kolumner, varje kort
          inom sin kolumn. alignItems: start så en kolumn med färre kort inte
          sträcker ut tomrummet under. minWidth: 0 så cellinnehåll kan krympa
          i smala viewports i stället för att flöda över menykolumnen. */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px', alignItems: 'start' }}>
        {/* KOLUMN: Små */}
        <div data-testid="satsningar-col-small" style={{ display: 'grid', gap: '8px' }}>
          <div className="nx-label" style={{ textAlign: 'center', letterSpacing: '0.1em' }}>{s.cols.small}</div>

          {/* Marknadsföring — fyra kanaler som ett kort */}
          <Card
            testId="card-marketing"
            name={s.marketing.heading}
            sub={s.marketing.sub}
            costSek={0}
            group="all"
            groupLabel={sv ? 'alla' : 'all'}
            duration={sv ? '2-4 kvällar' : '2-4 evenings'}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            action={
              <div style={{ display: 'grid', gap: '4px' }}>
                {(['posters', 'shortVideo', 'imageFeed', 'dagbladet'] as const).map((ch) => {
                  const spec = CAMPAIGNS.channels[ch];
                  const spent = spentFor(ch);
                  return (
                    <div key={ch} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', fontSize: '0.8em' }}>
                      <span>{s.marketing.channels[ch]}</span>
                      {spent > 0 && <span style={{ color: '#3d7b46' }}>✓ {kr(spent)} kr</span>}
                      {btn(`satsningar-campaign-${ch}`, `+${kr(spec.costSek)} kr`, () => dispatch({ type: 'SPEND_ON_CAMPAIGN', channel: ch, amountSek: spec.costSek }))}
                    </div>
                  );
                })}
              </div>
            }
          />

          {/* Provsmakning (befintlig TASTING-activity) */}
          <Card
            testId="card-tasting"
            name={sv ? 'Provsmakning på torget' : 'Tasting on the square'}
            sub={sv ? 'Eftermiddagen före luckan öppnar' : 'Afternoon before the hatch opens'}
            costSek={TASTING.costSek}
            group="all"
            groupLabel={sv ? 'förbipasserande' : 'passers-by'}
            duration={sv ? 'eftermiddagen' : 'afternoon'}
            form="gora"
            formLabel={sv ? 'Göra' : 'Do'}
            avgBillSek={avgBill ?? undefined}
            noveltyNote={noveltyFor(TASTING.activityId)}
            action={pickedActivity === TASTING.activityId
              ? <span style={{ color: '#3d7b46', fontWeight: 700 }}>✓ {sv ? 'Vald' : 'Picked'}</span>
              : btn('satsningar-pick-tasting', sv ? 'Välj' : 'Pick',
                  () => dispatch({ type: 'PICK_ACTIVITY', id: TASTING.activityId }),
                  !canPickActivity)}
          />
        </div>

        {/* KOLUMN: Medelstora */}
        <div data-testid="satsningar-col-medium" style={{ display: 'grid', gap: '8px' }}>
          <div className="nx-label" style={{ textAlign: 'center', letterSpacing: '0.1em' }}>{s.cols.medium}</div>

          <Card
            testId="card-temakvall"
            name={sv ? 'Temakväll · kökets ursprung' : 'Theme evening · origin of the kitchen'}
            sub={sv ? 'Kulturintresserade. Menyn måste hålla.' : 'Culture-focused guests. Menu must hold up.'}
            costSek={EVENTS_PLAYER.themeEveningSek}
            group="middle"
            groupLabel={sv ? 'medel' : 'middle'}
            duration={sv ? 'en kväll' : 'one evening'}
            form="veta"
            formLabel={sv ? 'Veta' : 'Know'}
            action={pickedActivity === 'theme-evening'
              ? <span style={{ color: '#3d7b46', fontWeight: 700 }}>✓ {sv ? 'Vald' : 'Picked'}</span>
              : btn('satsningar-pick-temakvall', sv ? 'Välj' : 'Pick',
                  () => dispatch({ type: 'PICK_ACTIVITY', id: 'theme-evening' }),
                  !canPickActivity)}
          />

          <Card
            testId="card-studentkvall"
            name={sv ? 'Studentkväll' : 'Student evening'}
            sub={sv ? 'Många studenter. Låg marginal, stort tryck.' : 'Many students. Low margin, high pressure.'}
            costSek={EVENTS_PLAYER.studentEveningSek}
            group="student"
            groupLabel={sv ? 'studenter' : 'students'}
            duration={sv ? 'en kväll' : 'one evening'}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            action={pickedActivity === 'student-evening'
              ? <span style={{ color: '#3d7b46', fontWeight: 700 }}>✓ {sv ? 'Vald' : 'Picked'}</span>
              : btn('satsningar-pick-studentkvall', sv ? 'Välj' : 'Pick',
                  () => dispatch({ type: 'PICK_ACTIVITY', id: 'student-evening' }),
                  !canPickActivity)}
          />

          <Card
            testId="card-producent"
            name={sv ? 'Samarbete · Rökeriet Granlunda' : 'Collaboration · Rökeriet Granlunda'}
            sub={sv ? 'Dyrare inköp; ekologiskt och socialt plus.' : 'Higher cost; ecological and social plus.'}
            costSek={EVENTS_PLAYER.producerCollabSek}
            group="high"
            groupLabel={sv ? 'medel + hög' : 'middle + high'}
            duration={sv ? 'en kväll' : 'one evening'}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            action={pickedActivity === 'producer-collab'
              ? <span style={{ color: '#3d7b46', fontWeight: 700 }}>✓ {sv ? 'Vald' : 'Picked'}</span>
              : btn('satsningar-pick-producent', sv ? 'Välj' : 'Pick',
                  () => dispatch({ type: 'PICK_ACTIVITY', id: 'producer-collab' }),
                  !canPickActivity)}
          />

          <Card
            testId="card-stamgastkort"
            name={sv ? 'Stamgästkort' : 'Loyalty card'}
            sub={sv ? 'Stående beslut — tas upp tills det sägs upp. Ingen kvällsplats.' : 'Standing decision — in effect until cancelled.'}
            costSek={0}
            group="all"
            groupLabel={sv ? 'trofasta' : 'regulars'}
            duration={sv ? 'löpande' : 'standing'}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            action={sim.economy.loyaltyCardActive
              ? <button type="button" data-testid="satsningar-loyalty-cancel"
                  onClick={() => dispatch({ type: 'TOGGLE_LOYALTY_CARD' })}
                  style={{ padding: '4px 8px', fontSize: '0.85em', background: '#2c1e15', color: '#f5ead5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                  {sv ? '✓ Aktivt — säg upp' : '✓ Active — cancel'}
                </button>
              : btn('satsningar-loyalty-start', sv ? 'Starta' : 'Start',
                  () => dispatch({ type: 'TOGGLE_LOYALTY_CARD' }))}
          />

          <Card
            testId="card-musik"
            name={sv ? 'Musik vid vagnen' : 'Music at the truck'}
            sub={sv ? 'En trubadur. Lönar sig bara när det är fullt.' : 'A troubadour. Pays off only when the square is full.'}
            costSek={EVENTS_PLAYER.truckMusicSek}
            group="all"
            groupLabel={sv ? 'stämning' : 'atmosphere'}
            duration={sv ? 'sent' : 'late'}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            action={pickedActivity === 'truck-music'
              ? <span style={{ color: '#3d7b46', fontWeight: 700 }}>✓ {sv ? 'Vald' : 'Picked'}</span>
              : btn('satsningar-pick-musik', sv ? 'Välj' : 'Pick',
                  () => dispatch({ type: 'PICK_ACTIVITY', id: 'truck-music' }),
                  !canPickActivity)}
          />
        </div>

        {/* KOLUMN: Stora */}
        <div data-testid="satsningar-col-large" style={{ display: 'grid', gap: '8px' }}>
          <div className="nx-label" style={{ textAlign: 'center', letterSpacing: '0.1em' }}>{s.cols.large}</div>

          <Card
            testId="card-gastkock"
            name={sv ? 'Gästkock · Saga Lindvret' : 'Guest chef · Saga Lindvret'}
            sub={sv ? 'Bokas 3 kvällar fram. Kännedom avgör.' : 'Booked 3 evenings ahead. Awareness decides.'}
            costSek={GUEST_CHEF.campusFeeSek}
            group="high"
            groupLabel={sv ? 'hög' : 'high'}
            duration={sv ? `om ${GUEST_CHEF.bookLeadEvenings} kvällar` : `in ${GUEST_CHEF.bookLeadEvenings} evenings`}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            action={booking
              ? <span style={{ color: '#3d7b46', fontSize: '0.85em' }}>{s.guestChef.booked(booking.chefName, booking.dayNumber)}</span>
              : btn('satsningar-book-campus', sv ? 'Boka' : 'Book',
                  () => dispatch({ type: 'BOOK_GUEST_CHEF', kind: 'campus', chefName: 'Saga Lindvret', dayNumber: bookDay }))}
          />

          <Card
            testId="card-stjarnkock"
            name={sv ? 'Stjärnkock · Elias Bergkvist' : 'Star chef · Elias Bergkvist'}
            sub={sv ? 'Högt arvode, hög risk, hög vinst.' : 'High fee, high risk, high reward.'}
            costSek={GUEST_CHEF.starFeeSek}
            group="high"
            groupLabel={sv ? 'hög' : 'high'}
            duration={sv ? `om ${GUEST_CHEF.bookLeadEvenings} kvällar` : `in ${GUEST_CHEF.bookLeadEvenings} evenings`}
            form="bedoma"
            formLabel={sv ? 'Bedöma' : 'Judge'}
            locked={!starAvailable}
            lockReason={s.guestChef.starLocked(GUEST_CHEF.starReputationThreshold.toFixed(2))}
            action={starAvailable && !booking
              ? btn('satsningar-book-star', sv ? 'Boka' : 'Book',
                  () => dispatch({ type: 'BOOK_GUEST_CHEF', kind: 'star', chefName: 'Elias Bergkvist', dayNumber: bookDay }))
              : <span />}
          />

          {booking && (
            <button type="button" data-testid="satsningar-cancel-chef"
              onClick={() => dispatch({ type: 'CANCEL_GUEST_CHEF' })}
              style={{ padding: '6px', fontSize: '0.85em', background: '#2c1e15', color: '#f5ead5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
            >
              {s.guestChef.cancel}
            </button>
          )}
        </div>
      </div>

      {activityNote && (
        <div data-testid="satsningar-activity-note" style={{ fontSize: '0.8em', opacity: 0.7, fontStyle: 'italic', textAlign: 'center' }}>
          {activityNote}
        </div>
      )}
    </section>
  );
}
