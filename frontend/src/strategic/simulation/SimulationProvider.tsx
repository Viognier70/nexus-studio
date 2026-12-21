import type { PlayerRegistration } from '../types';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type Dispatch
} from 'react';
import type { Guest, SimAction, SimulationState } from '../types';
import { DEFAULT_SEED, makeNewGameState } from './model';
import { beginIntroduction } from '../../sim/introduction';
import { reducer } from './reducer';
import { harnessParams } from '../testHarness/urlParams';
import { capacityForBusiness } from '../business/businessClass';
import { TASK_BASE_TICKS } from './economics';
import { effectiveSpeed } from './consequence';
import { openFoodtruck } from '../../sim/ladder';
import { openFirstBusiness } from '../../sim/economy';
import { clockMinutes, eveningProgress } from '../../sim/clock';

// ORDER 260 — dev-only tempo-övergång. Skriv om greet/order/serve till
// förr-ORDER-253-värden (ORDER 251-tempot) när `#playtest=1&tempo=251`.
// Mutation av TASK_BASE_TICKS är avsiktlig och sker en gång vid modulens
// första laddning; dev-only så bygget tree-shakar. Andra taskar är
// oförändrade eftersom ORDER 253 bara rörde de tre gest-taskarna.
if (import.meta.env.DEV && harnessParams.tempo === '251') {
  TASK_BASE_TICKS.greet = 4;
  TASK_BASE_TICKS.order = 10;
  TASK_BASE_TICKS.serve = 14;
}

// TEMPORÄR dev-shortcut (Vision Owner-begäran 2026-08-16): tillämpa
// `#playtest=1&business=<klass>` på initial-state:t. Sätter både
// businessClass och policies.capacity via capacityForBusiness så
// downstream sim-lagret får konsistenta värden. Ingen permanent
// koppling; hör till dev-verktygsraden tills en riktig ny-spel-flow
// bygg (senare order).
function applyDevBusinessOverride(state: SimulationState): SimulationState {
  const override = harnessParams.business;
  if (!override) return state;
  if (override === state.businessClass) return state;
  // ORDER 399 Del 4 K — foodtruck-genvägen gick förut bara via state.businessClass,
  // så ForberedKvallen, Inköp och Satsningar (som läser economy.businessClass)
  // syntes aldrig. Öppna verksamheten på riktigt (inklusive köket) för att hålla
  // state konsekvent. ForberedKvallen kräver också namn — sätts i StrategicApp.
  if (override === 'foodtrucken') {
    const opened = openFoodtruck(state);
    return {
      ...opened,
      economy: { ...opened.economy, foodtruckCuisine: 'svensk-grill' },
      policies: { ...opened.policies, capacity: capacityForBusiness(override, opened.policies.staffCount) }
    };
  }
  // Övriga klasser via openFirstBusiness så economy.businessClass sätts.
  const economyIdByRoom: Record<string, 'restaurang' | 'olkrog' | 'gastgiveri'> = {
    kvarterskrogen: 'restaurang',
    ölkrogen: 'olkrog',
    gästgiveriet: 'gastgiveri'
  };
  const economyId = economyIdByRoom[override];
  if (economyId) {
    const opened = openFirstBusiness(state, economyId);
    return {
      ...opened,
      businessClass: override,
      policies: { ...opened.policies, capacity: capacityForBusiness(override, opened.policies.staffCount) }
    };
  }
  return {
    ...state,
    businessClass: override,
    policies: {
      ...state.policies,
      capacity: capacityForBusiness(override, state.policies.staffCount)
    }
  };
}

// ORDER 113 DoD 7/8 — dev-only seed för food truck-benchmark. Aktiveras
// med `#playtest=1&business=foodtruck&foodtruckSeed=<n>`. Injicerar N
// fake "waiting"-gäster i initial-state:t så benchmark-scripten
// (screenshot + fps-mätning) inte behöver simulera fram en organisk kö
// för att få något att fotografera. Har ingen effekt utanför dev — vite
// tree-shakar bort import.meta.env.DEV-grenar i produktionsbygget.
function applyDevFoodtruckSeed(state: SimulationState): SimulationState {
  // ORDER 115 §4 — uteplats-flagga separat från seed. Kan sättas ensam
  // (`#playtest=1&business=foodtruck&uteplats=1`) för att verifiera
  // eating-fasen utan att seeda kön. Sätts på policies.hasUteplats
  // som service.ts:tickGuests läser vid paying → eating/leaving.
  if (harnessParams.uteplats && state.businessClass === 'foodtrucken') {
    state = {
      ...state,
      policies: { ...state.policies, hasUteplats: true }
    };
  }
  const n = harnessParams.foodtruckSeed;
  if (n === null || n <= 0) return state;
  if (state.businessClass !== 'foodtrucken') return state;
  const now = state.simTime;
  const fakeGuests: Guest[] = [];
  const waitingIds: string[] = [];
  for (let i = 0; i < n; i += 1) {
    const id = `gst-bench-${i + 1}`;
    fakeGuests.push({
      id,
      state: 'waiting',
      satisfaction: 0.7,
      seatIndex: null,
      arrivalTime: now,
      stateTime: now,
      scenarioSource: false,
      position: { x: 0, z: 0 },
      targetPosition: { x: 0, z: 0 },
      moveProgress: 1,
      hadWelcomeDrink: false,
      lastCheckbackAt: null,
      walkAwayOnArrival: false,
      stayingOvernight: false
    });
    waitingIds.push(id);
  }
  // Pausa sim-tickern (speed=0) så tick-lagret inte omedelbart flyttar
  // gästerna från 'waiting' till 'ordering' via findFreeSeat (foodtruck
  // routar waiting → ordering på första ticket eftersom layout.seats
  // fortfarande är 16 default; setGuestSeated:s foodtruck-branch tar
  // dem ur waitingIds). Ordermätningen mäter rig-fps och renderar
  // scenen med kön intakt; ingen sim-progression behövs.
  return {
    ...state,
    speed: 0,
    guests: [...state.guests, ...fakeGuests],
    waitingIds: [...state.waitingIds, ...waitingIds]
  };
}

// ORDER 245 — dev-only snabb-start. `#playtest=1&start=dinner15` hoppar
// över morgon/lunch och öppnar en 15-minuters middag direkt vid init,
// samma väg som ORDER 238-mätpasset använder (SKIP_LUNCH + OPEN_SERVICE
// dinner 15min). Kombinerat med `seed=42` blir sim-utfallet identiskt
// med 238:s per-fire-referens.
function applyDevStartOverride(state: SimulationState): SimulationState {
  if (harnessParams.start !== 'dinner15') return state;
  // ORDER 258 — kompose en default meny + fyll stock vid start=dinner15
  // så per-rätt-ingredient-cost fyras för mätning. Utan detta hoppar
  // reducer via legacy fallback (revenuePerGuest utan ingredient-debit)
  // ELLER stockar tomma → walkouts flashar rykte.
  // Rimlig stock: 100 units av varje ingrediens täcker ~15-20 min service.
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'wholesaler', ingredientId: 'root-veg',  units: 100 });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'wholesaler', ingredientId: 'leaf-veg',  units: 100 });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'local-veg',  ingredientId: 'herbs',     units: 100 });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'wholesaler', ingredientId: 'chicken',   units: 50  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'wholesaler', ingredientId: 'pork',      units: 50  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'meat-game',  ingredientId: 'lamb',      units: 30  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'meat-game',  ingredientId: 'game',      units: 20  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'lake-fish',  ingredientId: 'lake-fish', units: 30  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'wholesaler', ingredientId: 'eggs',      units: 50  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'wholesaler', ingredientId: 'dairy',     units: 50  });
  state = reducer(state, { type: 'BUY_STOCK', supplierId: 'brewery',    ingredientId: 'beer',      units: 60  });
  state = reducer(state, {
    type: 'COMPOSE_MENU',
    dishes: [
      { dishId: 'root-soup',     price: 95  },
      { dishId: 'chicken-plate', price: 175 },
      { dishId: 'pork-plate',    price: 195 },
      { dishId: 'lamb-plate',    price: 285 },
      { dishId: 'game-plate',    price: 385 },
      { dishId: 'fish-plate',    price: 265 },
      { dishId: 'dairy-dessert', price: 85  },
      { dishId: 'beer-pairing',  price: 55  }
    ]
  });
  state = reducer(state, { type: 'SKIP_LUNCH' });
  state = reducer(state, { type: 'OPEN_SERVICE', service: 'dinner', lengthMinutes: 15 });
  return state;
}

// ORDER 090 §5 — exported so the scene-mount smoke test can wrap
// InteriorStaff / InteriorGuests in a hand-crafted state (one team
// member + one guest) without ticking a real reducer forward. Not
// intended for production callers — use `SimulationProvider`.
export const SimStateCtx = createContext<SimulationState | null>(null);
export const SimDispatchCtx = createContext<Dispatch<SimAction> | null>(null);

// ORDER 384 prestanda (Anders 2026-12-12) — en liten extern store som låter
// komponenter prenumerera på DELAR av simtillståndet (useSimSelector) istället
// för att re-rendera vid varje tick via React Context. propagateContextChange_eager
// dominerade profilen (~4 % CPU dev); komponenter som bara läser t.ex. sim.day.period
// behöver inte märka av sim.guests-ticks. Kontext-väggen står kvar för bakåt-
// kompatibilitet; nya komponenter använder useSimSelector för hot paths.
interface SimStore {
  get: () => SimulationState;
  subscribe: (fn: () => void) => () => void;
  set: (next: SimulationState) => void;
}
const SimStoreCtx = createContext<SimStore | null>(null);

function createSimStore(initial: SimulationState): SimStore {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    subscribe: (fn) => { subs.add(fn); return () => { subs.delete(fn); }; },
    set: (next) => {
      if (next === state) return;
      state = next;
      subs.forEach((f) => f());
    }
  };
}

interface Props {
  children: ReactNode;
  seed?: number;
  // ORDER 267 — introduktionen börjar (ORDER 300: efter registreringen).
  startIntroduction?: boolean;
  // ORDER 300 §4 — spelarens namn och samtycke från registreringen.
  player?: PlayerRegistration;
  // ORDER 321 — provspelet (?prov, strategic/prov/provState.ts) börjar i ett färdigt tillstånd.
  initialState?: SimulationState;
}

const TICK_HZ = 5;
const TICK_MS = 1000 / TICK_HZ;

export function SimulationProvider({ children, seed = DEFAULT_SEED, startIntroduction = false, player, initialState }: Props) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    if (initialState) return initialState;
    const start = makeNewGameState(seed);
    return applyDevStartOverride(applyDevFoodtruckSeed(applyDevBusinessOverride(startIntroduction ? beginIntroduction(start, player) : start)));
  });
  // ORDER 299 — konsekvensögonblicket går i normal hastighet (consequence.ts).
  const speedRef = useRef(effectiveSpeed(state));
  speedRef.current = effectiveSpeed(state);

  // ORDER 083 — dev-only hooks for the pitch-probe measurement.
  // Publishes the dispatch and current state on window so a headless
  // playwright probe can seed the sim to mid-service before taking
  // camera-pose screenshots. Not for gameplay; tree-shakes at prod
  // build time via the import.meta.env.DEV guard.
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __nxSimDispatch?: unknown }).__nxSimDispatch = dispatch;
    (window as unknown as { __nxSimState?: unknown }).__nxSimState = state;
    // ORDER 390 k5 §5 — dev-only state replace så Playwright-skriptet kan
    // injicera bokslutet direkt (utan att behöva köra en hel service).
    (window as unknown as { __nxSetSim?: unknown }).__nxSetSim = (next: SimulationState) => dispatch({ type: 'DEV_SET_STATE', state: next });
    // ORDER 404 Del 3 (iter 3 kvällsbilder): exponera klocka + eveningProgress
    // så Playwright-skriptet kan skriva "19:35" i rapporten.
    (window as unknown as { __nxClockMinutes?: unknown }).__nxClockMinutes = () => clockMinutes(state);
    (window as unknown as { __nxEveningProgress?: unknown }).__nxEveningProgress = () => eveningProgress(state);
  }

  useEffect(() => {
    let cancelled = false;
    let acc = 0;
    let lastAt = performance.now();

    function loop(now: number) {
      if (cancelled) return;
      const elapsed = now - lastAt;
      lastAt = now;
      const mult = speedRef.current;
      if (mult > 0) {
        acc += elapsed * mult;
        while (acc >= TICK_MS) {
          // ORDER 389G §8 (Anders 2026-12-16) — byns walkers lever i sim.state
          // och tickVillageWalkers kör i reducern. rAF-loopen dispatchar bara
          // TICK; drain-sidoeffekten är borta.
          dispatch({ type: 'TICK', dt: 1 / TICK_HZ });
          acc -= TICK_MS;
        }
      } else {
        acc = 0;
      }
      raf = requestAnimationFrame(loop);
    }
    let raf = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  const value = useMemo(() => state, [state]);

  // ORDER 384 prestanda — en gemensam store per providerinstans; set() kallas
  // varje gång reducern returnerar ett nytt state-objekt.
  const storeRef = useRef<SimStore | null>(null);
  if (!storeRef.current) storeRef.current = createSimStore(state);
  storeRef.current.set(state);

  return (
    <SimStoreCtx.Provider value={storeRef.current}>
      <SimStateCtx.Provider value={value}>
        <SimDispatchCtx.Provider value={dispatch}>{children}</SimDispatchCtx.Provider>
      </SimStateCtx.Provider>
    </SimStoreCtx.Provider>
  );
}

export function useSimState(): SimulationState {
  const s = useContext(SimStateCtx);
  if (!s) throw new Error('useSimState called outside SimulationProvider');
  return s;
}

export function useSimDispatch(): Dispatch<SimAction> {
  const d = useContext(SimDispatchCtx);
  if (!d) throw new Error('useSimDispatch called outside SimulationProvider');
  return d;
}

/**
 * ORDER 384 prestanda — välj ut en del av simtillståndet och re-rendera bara
 * när den delen ändras (Object.is-jämförelse). Tunga paneler använder detta
 * istället för useSimState() för att slippa re-renderas vid varje sim-tick.
 *
 * Exempel: `const period = useSimSelector((s) => s.day.period);`
 *
 * För stabilitet: returnera primitiver eller samma objektreferens; annars
 * tappar Object.is och komponenten re-renderas i onödan. För objekt-slices
 * skicka med en egen likhetsfunktion.
 */
export function useSimSelector<T>(
  selector: (s: SimulationState) => T,
  isEqual: (a: T, b: T) => boolean = Object.is
): T {
  const store = useContext(SimStoreCtx);
  if (!store) throw new Error('useSimSelector called outside SimulationProvider');
  // useSyncExternalStore kallar getSnapshot varje render; vi cacheer senaste
  // slice:n så referensen är stabil mellan equal snapshots.
  const cached = useRef<{ value: T; state: SimulationState } | null>(null);
  const getSnapshot = () => {
    const s = store.get();
    if (cached.current && cached.current.state === s) return cached.current.value;
    const next = selector(s);
    if (cached.current && isEqual(cached.current.value, next)) {
      cached.current = { value: cached.current.value, state: s };
      return cached.current.value;
    }
    cached.current = { value: next, state: s };
    return next;
  };
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
