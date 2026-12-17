// ORDER 391A + ORDER 393 Del 4 (Anders 2026-12-17) — satsnings-panelen i
// förberedelsen enligt D17 bild 01. Tre kolumner (Små/Medelstora/Stora),
// kort med namn, kostnad, gästgrupp (prickar i radarfärg) och kunskapsform.
//
// BESLUT_SPELET_VARNAR_INTE: korten visar kostnad + gästgrupp + tid +
// kunskapsform. Ingen prognos för antal gäster.

import { strings } from '../../../content/strings';
import { useLanguage } from '../../../content/language';
import { useSimDispatch, useSimState } from '../../simulation/SimulationProvider';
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
      display: 'inline-block', color: FORM_COLOR[form],
      fontSize: '0.75em', fontWeight: 700, letterSpacing: '0.05em'
    }}>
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
}

function Card(p: CardProps) {
  const sv = true; void sv;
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
    </div>
  );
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
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div>
          <div className="nx-label" style={{ color: '#9e3b2c' }}>{s.tab}</div>
          <h2 style={{ margin: 0, fontFamily: 'Young Serif, serif' }}>{s.heading}</h2>
        </div>
        <span style={{ fontSize: '0.8em', opacity: 0.7 }}>{s.noPrognosis}</span>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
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
