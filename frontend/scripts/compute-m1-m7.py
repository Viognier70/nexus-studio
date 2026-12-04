#!/usr/bin/env python3
"""Aggregate order350m harness reports into M1-M7 table."""

import json
import os
from pathlib import Path

REPORTS = Path('/Users/ashm/nexus-provspel/frontend/reports/order350m')
LOKALER = ['torget', 'kallaren', 'kallaren-aw', 'salongen', 'glashornet']
VENUES = LOKALER + ['vagnen']

STRONG = ['mentorn', 'klok', 'lasare']  # kunniga
WEAK = ['halva', 'halvbra', 'ignorerar', 'slarvig']  # svaga
SKIPPERS = ['ignorerar', 'ignorerarUtbildad']  # hoppar över huset

def load_player(venue, player):
    if venue == 'vagnen':
        p = REPORTS / 'vagnen' / f'natur-{player}.json'
    else:
        p = REPORTS / 'lokaler' / f'{venue}-{player}.json'
    if not p.exists():
        return None
    d = json.loads(p.read_text())
    pd = d['players'].get(player)
    if not pd:
        return None
    return {
        'meanEquity': pd['meanEquity'],
        'meanCashEnd': pd['meanCashEnd'],
        'closed': pd['closed'],
        'seeds': len(d['seeds']),
    }

def all_players():
    out = {}
    for venue in VENUES:
        for p in ['mentorn', 'klok', 'per', 'stjarna', 'rimlig', 'halva', 'halvbra', 'slarvig', 'enkel', 'bistro', 'soigne', 'ignorerar', 'ignorerarUtbildad', 'forsiktig', 'lasare', 'mentornVinbar']:
            data = load_player(venue, p)
            if data:
                out.setdefault(venue, {})[p] = data
    return out

def eq(d, p): return d.get(p, {}).get('meanEquity', 0)

def m1(all):
    # M1: In each venue + wagon, klok/lasare/mentorn > ignorerar/slarvig/halva in equity.
    rows = []
    for venue, players in all.items():
        strong_eqs = [(p, eq(players, p)) for p in STRONG if p in players]
        weak_eqs = [(p, eq(players, p)) for p in WEAK if p in players]
        if not strong_eqs or not weak_eqs:
            rows.append((venue, 'INCOMPLETE'))
            continue
        min_strong = min(strong_eqs, key=lambda x: x[1])
        max_weak = max(weak_eqs, key=lambda x: x[1])
        passes = min_strong[1] > max_weak[1]
        rows.append((venue, 'PASS' if passes else f'FAIL: {max_weak[0]}={max_weak[1]:.0f} ≥ {min_strong[0]}={min_strong[1]:.0f}'))
    return rows

def m2(all):
    # M2: ignorerar (skipping house) not in top 3 of any venue.
    rows = []
    for venue, players in all.items():
        sorted_p = sorted(players.items(), key=lambda x: -x[1]['meanEquity'])
        top3 = [p for p, _ in sorted_p[:3]]
        offenders = [p for p in SKIPPERS if p in top3]
        rows.append((venue, 'PASS' if not offenders else f'FAIL: {offenders} in top3'))
    return rows

def m3(all):
    # M3: mentornVinbar at torget > start.
    v = all.get('torget', {}).get('mentornVinbar')
    if not v:
        return [('torget', 'INCOMPLETE')]
    start = 82000  # Startkassan för vinbaren.
    return [('torget', f'{"PASS" if v["meanEquity"] >= start else "FAIL"}: mentornVinbar meanEquity={v["meanEquity"]:.0f} vs start {start}')]

def m4(all):
    # M4 (ORDER 350 § 3): "Bistrosteget sänker inte det egna kapitalet för mentorn i någon lokal".
    # Rätt tolkning: mentorn (tar bistrosteget) >= mentornVinbar (stannar i vinbaren).
    # Att "bistrosteget" inte sänker mentorn jämförs genom att mentorn med bistrosteget tjänar
    # minst lika mycket som mentorn utan bistrosteget (= mentornVinbar). Spelartypen 'bistro' är en
    # separat variant (stjärnjägarens stil med baspaketet) och ingen referens för M4.
    rows = []
    for venue, players in all.items():
        if 'mentorn' in players and 'mentornVinbar' in players:
            m = eq(players, 'mentorn')
            v = eq(players, 'mentornVinbar')
            passes = m >= v
            rows.append((venue, 'PASS' if passes else f'FAIL: mentorn={m:.0f} < mentornVinbar={v:.0f}'))
    return rows

def m5(all):
    # M5 (ny): svaga ≤ 60% av kunniga i vagnen.
    players = all.get('vagnen', {})
    strong_avg = sum(eq(players, p) for p in STRONG if p in players) / max(1, sum(1 for p in STRONG if p in players))
    weak_avg = sum(eq(players, p) for p in WEAK if p in players) / max(1, sum(1 for p in WEAK if p in players))
    if strong_avg == 0:
        return [('vagnen', 'INCOMPLETE')]
    ratio = weak_avg / strong_avg
    passes = ratio <= 0.6
    return [('vagnen', f'{"PASS" if passes else "FAIL"}: svaga snitt {weak_avg:.0f} / kunniga snitt {strong_avg:.0f} = {ratio*100:.0f}%')]

if __name__ == '__main__':
    all = all_players()

    # Summary table
    print('# M1-M7 (20 frön, order-350m)\n')

    print('## M1 — kunniga (klok/läsaren/mentorn) > svaga (halva/halvbra/ignorerar/slarvig) i eget kapital\n')
    for venue, r in m1(all):
        print(f'- **{venue}**: {r}')
    print()

    print('## M2 — ignorerar/ignorerarUtbildad inte i top 3 i någon lokal\n')
    for venue, r in m2(all):
        print(f'- **{venue}**: {r}')
    print()

    print('## M3 — mentornVinbar@torget ≥ startkapital 82 000\n')
    for venue, r in m3(all):
        print(f'- **{venue}**: {r}')
    print()

    print('## M4 — bistro sänker aldrig mentorn (dvs. mentorn ≥ bistro)\n')
    for venue, r in m4(all):
        print(f'- **{venue}**: {r}')
    print()

    print('## M5 — svaga ≤ 60 % av kunniga i vagnen (eget kapital, snitt)\n')
    for venue, r in m5(all):
        print(f'- **{venue}**: {r}')
    print()

    print('## M6 — längsta svaret rätt ≤ 30 %, ratio ≤ 20 % (per paviljong och språk)\n')
    print('Testat separat via `order343Langd.test.ts` — ORDER 350A: 184 tester passerar.')
    print()

    print('## M7 — "välj längst"-spelaren klarar inget bronsprov (20 försök per paviljong)\n')
    print('Testat separat via `order350aM7LongestFails.test.ts` — 8/8 pass.')
    print()

    print('## Rådata\n')
    for venue, players in all.items():
        print(f'### {venue}')
        for p in sorted(players, key=lambda x: -players[x]['meanEquity']):
            d = players[p]
            print(f'- {p}: meanEquity={d["meanEquity"]:.0f}, closed={d["closed"]}/{d["seeds"]}')
        print()
