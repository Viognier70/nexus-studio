// ORDER 401 Del 2 (Anders 2026-12-18 16:14, godkänt) — Hyttebanken med fem
// flikar enligt D18 bild 06-10: Banken (med Kunskapsgrunden), Kreditnämnden,
// Erbjudandet, Tillbaka, Sälja. Alla texter ur TABLE.d18.bank.

import { useState } from 'react';
import { strings } from '../../content/strings';
import { TABLE, pickLang } from '../../content/nexusStrings';
import { useLanguage } from '../../content/language';
import { useSimDispatch, useSimState } from '../simulation/SimulationProvider';
import { foodtruckLoanSek, foodtruckLoanTopUpSek, countMedals, stepPriceSek } from '../../sim/ladder';
import { FOODTRUCK, FOODTRUCK_LOAN } from '../../sim/balance';
import { cachedBusinessValue } from '../economy/businessValue';
import './d18-hyttebanken.css';

interface Props { onClose: () => void }

type TabId = 'intro' | 'board' | 'offer' | 'again' | 'sell';
const TABS: readonly TabId[] = ['intro', 'board', 'offer', 'again', 'sell'];

type ExaminatorId = 'ljungvret' | 'hyttnas' | 'grytberg' | 'sjovinge' | 'torvalla';
const EXAMINATORS: readonly ExaminatorId[] = ['ljungvret', 'hyttnas', 'grytberg', 'sjovinge', 'torvalla'];
// D18 porträtt: ex1=Ljungvret, ex2=Hyttnäs, ex3=Grytberg, ex4=Sjövinge, ex5=Torvalla.
const PORTRAIT_SLUG: Record<ExaminatorId, 'ex1' | 'ex2' | 'ex3' | 'ex4' | 'ex5'> = {
  ljungvret: 'ex1', hyttnas: 'ex2', grytberg: 'ex3', sjovinge: 'ex4', torvalla: 'ex5'
};
const PAV_BY_EXAMINATOR: Record<ExaminatorId, string> = {
  ljungvret: 'maltidbiblioteket',
  hyttnas: 'gastronomiskateatern', // D18 bild 07: Hyttnäs sitter i Gastronomiska teatern.
  grytberg: 'metodkoket',
  sjovinge: 'stensota',
  torvalla: 'kalastorget'
};
// D18 bild 07 — platsnamnet som visas i kortet (egennamn, lika sv/en).
const PLACE_NAME: Record<ExaminatorId, string> = {
  ljungvret: 'Måltidsbiblioteket',
  hyttnas: 'Gastronomiska teatern',
  grytberg: 'Metodköket',
  sjovinge: 'Stensöta',
  torvalla: 'Kalastorget'
};
const FORM_BY_EXAMINATOR: Record<ExaminatorId, 'veta' | 'gora' | 'bedoma'> = {
  ljungvret: 'veta', hyttnas: 'veta', grytberg: 'gora', sjovinge: 'gora', torvalla: 'bedoma'
};

function formatKr(n: number): string {
  return `${Math.round(n).toLocaleString('sv-SE').replace(/,/g, ' ')} kr`;
}

export function D18Hyttebanken({ onClose }: Props) {
  const sim = useSimState();
  const dispatch = useSimDispatch();
  const lang = useLanguage();
  const b = strings.d18.bank;
  const t3 = pickLang(TABLE, lang).treSattAttKunna;
  const [tab, setTab] = useState<TabId>('intro');

  // Spara snapshot när dialogen öppnas (en gång per besök).
  const [snapTaken, setSnapTaken] = useState(false);
  if (!snapTaken) {
    dispatch({ type: 'RECORD_BANK_VISIT' });
    setSnapTaken(true);
  }

  const medals = sim.medals ?? {};
  const held = countMedals(sim);
  const medalLabel = (p: string): string | null => {
    const m = (medals as Record<string, string | undefined>)[p];
    return m ?? null;
  };
  const loanSek = foodtruckLoanSek(sim);
  const topUpSek = foodtruckLoanTopUpSek(sim);

  return (
    <div className="nx nx-d18-bank nx-safe-area" role="dialog" aria-modal="true" data-testid="d18-hyttebanken">
      <div className="nx-d18-bank-head">
        <div>
          <div className="nx-d18-bank-kicker">{b.place}</div>
          <h2 className="nx-d18-bank-name">{b.name}</h2>
        </div>
        <button type="button" className="nx-d18-bank-close" data-testid="d18-bank-close" onClick={onClose} aria-label="Stäng">×</button>
      </div>

      <div className="nx-d18-bank-tabs" role="tablist">
        {TABS.map((t, i) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className="nx-d18-bank-tab" data-active={tab === t} data-testid={`d18-bank-tab-${t}`} onClick={() => setTab(t)}>
            <span className="nx-d18-bank-tab-n">{i + 1}</span>
            {t === 'intro' ? b.tabs.intro : t === 'board' ? b.tabs.board : t === 'offer' ? b.tabs.offer : t === 'again' ? b.tabs.again : b.tabs.sell}
          </button>
        ))}
      </div>

      <div className="nx-d18-bank-body" data-tab={tab}>
        {tab === 'intro' && (
          <section className="nx-d18-bank-pane" data-testid="d18-bank-pane-intro">
            {/* ORDER 413 Punkt 1 (Anders 2026-12-28) — "FÖRSLAG"-märket borttaget nu
                när D18Hyttebanken är den riktiga bankvyn, inte en förhandsvisning. */}
            <div className="nx-d18-bank-kg-kicker">{b.knowledgeGrounds.kicker}</div>
            <h3 className="nx-d18-bank-kg-head">{b.knowledgeGrounds.head}</h3>
            <p className="nx-d18-bank-kg-text">{b.knowledgeGrounds.text}</p>
            <button type="button" className="nx-d18-bank-primary" data-testid="d18-bank-to-board" onClick={() => setTab('board')}>
              {b.knowledgeGrounds.toBoard}
            </button>
          </section>
        )}

        {tab === 'board' && (
          <section className="nx-d18-bank-pane nx-d18-bank-pane-board" data-testid="d18-bank-pane-board">
            <h3 className="nx-d18-bank-h">{b.board.head}</h3>
            <p className="nx-d18-bank-sub">{b.board.sub}</p>
            <ul className="nx-d18-bank-cards">
              {EXAMINATORS.map((eid) => {
                const ex = b.examiners[eid];
                const form = FORM_BY_EXAMINATOR[eid];
                const medal = medalLabel(PAV_BY_EXAMINATOR[eid]);
                const hasMedal = !!medal;
                const place = PLACE_NAME[eid];
                const examinerLabel = lang === 'en' ? 'Examiner' : 'Examinator';
                const provLabel = lang === 'en' ? 'TEST' : 'PROV';
                const sinceDay = lang === 'en' ? `day ${sim.day.dayNumber}` : `dag ${sim.day.dayNumber}`;
                return (
                  <li
                    key={eid}
                    className="nx-d18-bank-card"
                    data-has-medal={hasMedal}
                    data-form={form}
                    data-testid={`d18-bank-examiner-${eid}`}
                  >
                    <div className="nx-d18-bank-card-portrait-wrap">
                      <img
                        className="nx-d18-bank-card-portrait"
                        src={`/assets/d18/${PORTRAIT_SLUG[eid]}${hasMedal ? '' : '-sil'}.svg`}
                        alt=""
                        aria-hidden
                      />
                    </div>
                    <div className="nx-d18-bank-card-name">
                      {hasMedal ? ex.name : examinerLabel}
                    </div>
                    <div className="nx-d18-bank-card-job">{ex.job}</div>
                    <div className="nx-d18-bank-card-form" data-form={form}>
                      <span className="nx-d18-bank-card-form-name">{t3[form].name}</span>
                      <span className="nx-d18-bank-card-form-greek"> · {t3[form].greek}</span>
                    </div>
                    <div className="nx-d18-bank-card-place">{place}</div>
                    <div className="nx-d18-bank-card-sep" aria-hidden />
                    {hasMedal ? (
                      <div className="nx-d18-bank-card-report" data-testid={`d18-bank-examiner-${eid}-report`}>
                        <div className="nx-d18-bank-card-prov-label">{provLabel}</div>
                        <div className="nx-d18-bank-card-prov-name">{ex.test}</div>
                        <div className="nx-d18-bank-card-result">
                          <span className="nx-d18-bank-card-medal" data-level={medal}>● {medal[0].toUpperCase() + medal.slice(1)}</span>
                          <span className="nx-d18-bank-card-score">{b.board.ofN(6, 8)}</span>
                          <span className="nx-d18-bank-card-date">{sinceDay}</span>
                        </div>
                        <div className="nx-d18-bank-card-note">"{ex.note}"</div>
                      </div>
                    ) : (
                      <div className="nx-d18-bank-card-nope" data-testid={`d18-bank-examiner-${eid}-nope`}>
                        <div className="nx-d18-bank-card-none">
                          <span aria-hidden>🔒</span> {b.board.none}
                        </div>
                        <div className="nx-d18-bank-card-prover">
                          {b.board.tests(ex.test.toLowerCase())} {b.board.at(place)}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <button type="button" className="nx-d18-bank-primary" data-testid="d18-bank-to-offer" onClick={() => setTab('offer')}>
              {b.board.toOffer}
            </button>
          </section>
        )}

        {tab === 'offer' && (
          <section className="nx-d18-bank-pane" data-testid="d18-bank-pane-offer">
            <div className="nx-d18-bank-offer-kicker">{b.offer.kicker}</div>
            <div className="nx-d18-bank-offer-sum">
              <span className="nx-d18-bank-offer-prefix">{b.offer.loan}</span>
              <strong data-testid="d18-bank-loan-sek">{formatKr(loanSek)}</strong>
            </div>
            <div className="nx-d18-bank-offer-based">{b.offer.based(held, EXAMINATORS.length)}</div>
            <div className="nx-d18-bank-offer-money">
              <div className="nx-d18-bank-row"><span>{b.offer.cash}</span><strong>{formatKr(sim.cash)}</strong></div>
              <div className="nx-d18-bank-row"><span>{b.offer.withLoan}</span><strong>{formatKr(sim.cash + loanSek)}</strong></div>
              <div className="nx-d18-bank-row"><span>{b.offer.stake}</span><strong data-testid="d18-bank-deposit-sek">{formatKr(FOODTRUCK.depositSek)}</strong></div>
            </div>
            <div className="nx-d18-bank-offer-paths">
              <div className="nx-d18-bank-path" data-type="short">
                <div className="nx-d18-bank-path-head">{b.offer.shortHead}</div>
                <div className="nx-d18-bank-path-text">{b.offer.shortText}</div>
              </div>
              <div className="nx-d18-bank-path" data-type="knowledge">
                <div className="nx-d18-bank-path-head">{b.offer.pathHead}</div>
                <div className="nx-d18-bank-path-text">{b.offer.pathText}</div>
                <div className="nx-d18-bank-path-note">Grundlån {formatKr(FOODTRUCK_LOAN.baseSek)} för 6/8 rätt, stiger med fler medaljer.</div>
              </div>
            </div>
            {topUpSek > 0 && (
              <div className="nx-d18-bank-topup" data-testid="d18-bank-topup">
                Mellanskillnaden efter genvägen: <strong>{formatKr(topUpSek)}</strong>
              </div>
            )}
            <button type="button" className="nx-d18-bank-primary" data-testid="d18-bank-practice-more" onClick={() => setTab('intro')}>
              {b.offer.more}
            </button>
          </section>
        )}

        {tab === 'again' && (
          <section className="nx-d18-bank-pane" data-testid="d18-bank-pane-again">
            {sim.economy?.bankLastOffer && sim.economy.bankLastOffer.visitDay !== sim.day.dayNumber ? (
              <>
                <div className="nx-d18-bank-offer-kicker">{b.again.kicker}</div>
                <h3 className="nx-d18-bank-h">{b.again.head}</h3>
                <div className="nx-d18-bank-again-cols">
                  <div className="nx-d18-bank-again-col" data-testid="d18-bank-again-last">
                    <div className="nx-d18-bank-again-label">{b.again.last(`dag ${sim.economy.bankLastOffer.visitDay}`)}</div>
                    <div className="nx-d18-bank-again-amount">{formatKr(sim.economy.bankLastOffer.loanSek)}</div>
                    <div className="nx-d18-bank-again-meta">
                      {b.again.reports(sim.economy.bankLastOffer.reportsCount, EXAMINATORS.length)}
                    </div>
                  </div>
                  <div className="nx-d18-bank-again-col" data-testid="d18-bank-again-now">
                    <div className="nx-d18-bank-again-label">{b.again.now(`dag ${sim.day.dayNumber}`)}</div>
                    <div className="nx-d18-bank-again-amount">{formatKr(loanSek)}</div>
                    <div className="nx-d18-bank-again-meta">
                      {b.again.reports(held, EXAMINATORS.length)}
                    </div>
                  </div>
                </div>
                <div className="nx-d18-bank-again-diff" data-testid="d18-bank-again-diff">
                  {loanSek > sim.economy.bankLastOffer.loanSek
                    ? `+${formatKr(loanSek - sim.economy.bankLastOffer.loanSek)}`
                    : loanSek < sim.economy.bankLastOffer.loanSek
                      ? `−${formatKr(sim.economy.bankLastOffer.loanSek - loanSek)}`
                      : '±0 kr'}
                </div>
                {held > sim.economy.bankLastOffer.reportsCount && (
                  <div className="nx-d18-bank-again-new" data-testid="d18-bank-again-new">{b.again.newReport}</div>
                )}
              </>
            ) : (
              <p className="nx-d18-bank-sub" data-testid="d18-bank-again-first">
                Första besöket — kom tillbaka när du har gjort nya prov för att se hur summan har växt.
              </p>
            )}
          </section>
        )}

        {tab === 'sell' && (() => {
          // ORDER 403 Del 1C/D (Anders 2026-12-20) — Sälja-fliken visar
          // cachad businessValue + lånet. Vid försäljning: marknadsvärde −
          // kvarvarande lån = det spelaren får.
          const v = cachedBusinessValue(sim);
          const loan = sim.economy.loan;
          const debtSek = loan ? (loan.principalSek ?? 0) + (loan.longPrincipalSek ?? 0) : 0;
          const payoutSek = Math.max(0, v.totalSek - debtSek);
          return (
            <section className="nx-d18-bank-pane" data-testid="d18-bank-pane-sell">
              <div className="nx-d18-bank-offer-kicker">{b.sell.kicker}</div>
              <h3 className="nx-d18-bank-h">{b.sell.price}</h3>
              <p className="nx-d18-bank-sub">{b.sell.basis}</p>
              <ul className="nx-d18-bank-sell-list">
                <li><span>{b.sell.assets}</span><strong data-testid="d18-sell-assets">{formatKr(v.assetsSek)}</strong></li>
                <li><span>{b.sell.goodwill}</span><strong data-testid="d18-sell-goodwill">{formatKr(v.goodwillSek)}</strong></li>
                <li><span>{b.sell.debt}</span><strong data-testid="d18-sell-debt">−{formatKr(debtSek)}</strong></li>
                <li style={{ borderTop: '1px solid rgba(215,162,76,.3)', paddingTop: 8 }}>
                  <span><strong>Du får ut</strong></span>
                  <strong data-testid="d18-sell-payout">{formatKr(payoutSek)}</strong>
                </li>
              </ul>
              <h3 className="nx-d18-bank-h">{b.sell.then}</h3>
              <div className="nx-d18-bank-sell-options">
                <button type="button" className="nx-d18-bank-sell-btn" data-testid="d18-bank-sell-save">
                  <strong>{b.sell.save}</strong>
                  <span>{b.sell.saveD}</span>
                </button>
                <button type="button" className="nx-d18-bank-sell-btn" data-testid="d18-bank-sell-buy">
                  <strong>{b.sell.buy}</strong>
                  <span data-testid="d18-bank-vinbar-price">{b.sell.priceLine(formatKr(stepPriceSek('vinbar', sim.medals)))}</span>
                </button>
              </div>
              <div className="nx-d18-bank-sell-foot">
                <button type="button" className="nx-d18-bank-primary" data-testid="d18-bank-sell-btn-main" disabled={payoutSek <= 0}>
                  {b.sell.sellBtn(formatKr(payoutSek))}
                </button>
                <button type="button" className="nx-d18-bank-ghost" onClick={onClose} data-testid="d18-bank-sell-keep">
                  {b.sell.keep}
                </button>
              </div>
            </section>
          );
        })()}
      </div>
    </div>
  );
}
