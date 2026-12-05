/* Rocket Atlas data, as of 2 December 2026. Masses in tonnes, thrust in kN at liftoff (sea level), lengths in metres.
   pay: payload in tonnes to LEO (low Earth orbit, about 200 km), SSO (sun-synchronous), GTO (geostationary transfer),
   GEO (geostationary, delivered directly), TLI (on the way to the Moon), MARS (on the way to Mars).
   est: fields that are computed or approximate rather than published. Sources are listed on the page.
   draw.segs: [length, diameter, kind, top diameter, shape] from the ground up. kind: k kerosene, h hydrogen,
   m methane, s solid, y storable (hypergolic), x structure, f fairing, c capsule or spacecraft, t escape tower.
   shape 'n' is a pointed nose. boosters: {n, l, d, k, nose, z}. */
const ROCKETS = [
{ id: 'saturn5', name: 'Saturn V', maker: 'NASA', country: 'USA', st: 'retired', stx: 'Retired in 1973', first: 1967, flights: '13 launches, 1967 to 1973', reuse: 'Expendable', cls: 'Super heavy',
  blurb: 'The Apollo Moon rocket. Five F-1 engines burned kerosene for the first two and a half minutes, then hydrogen stages took over. The third stage reached Earth orbit, waited, then fired again to send the astronauts to the Moon. No rocket has yet sent more toward the Moon: about 45 t per flight.',
  stages: [['S-IC first stage', '5 F-1 engines', 'k'], ['S-II second stage', '5 J-2 engines', 'h'], ['S-IVB third stage', '1 J-2 engine, restartable', 'h']],
  cfg: [
    { id: 'apollo', why: { GTO: 'never flown to transfer orbit: it was built for the Moon' }, name: 'Apollo (3 stages)', h: 110.6, d: 10.1, mass: 2940, thrust: 34500, pay: { LEO: 140, TLI: 43.5 }, stages: 3,
      note: 'The 140 t to low orbit counts the third stage and the fuel it still carried for the Moon. Apollo 11 weighed about 2,940 t at liftoff.',
      draw: { segs: [[42, 10.1, 'k'], [24.9, 10.1, 'h'], [4, 10.1, 'x', 6.6], [13.8, 6.6, 'h'], [0.9, 6.6, 'x'], [8.5, 6.6, 'f', 3.9], [4.2, 3.9, 'c'], [3.2, 3.9, 'c', 0.8], [9.1, 0.9, 't']] } },
    { id: 'skylab', why: { GTO: 'flown once, to put Skylab into low orbit', TLI: 'flown once, to put Skylab into low orbit' }, name: 'Skylab launch (2 stages)', h: 101.7, d: 10.1, mass: null, thrust: 34500, pay: { LEO: 77 }, stages: 2, est: ['h'],
      note: 'In 1973 the last Saturn V flew without its third stage. Skylab, about 77 t and itself built from a third-stage shell, went straight to a 434 km orbit. That was what it carried, not its limit.',
      draw: { segs: [[42, 10.1, 'k'], [24.9, 10.1, 'h'], [4, 10.1, 'x', 6.6], [14.6, 6.6, 'f'], [0.9, 6.6, 'x'], [15.3, 6.6, 'f']] } }] },

{ id: 'shuttle', name: 'Space Shuttle', maker: 'NASA', country: 'USA', st: 'retired', stx: 'Retired in 2011', first: 1981, flights: '135 launches, 1981 to 2011; two orbiters lost', reuse: 'Orbiter and booster casings reused', cls: 'Heavy',
  blurb: 'Half rocket, half spaceplane. Two solid boosters gave most of the push at liftoff, while the orbiter\'s three hydrogen engines drank from the big external tank, the only part thrown away each flight. The 78 t orbiter rode to orbit every time, which is why its cargo bay held only about 27.5 t.',
  stages: [['Two solid rocket boosters', 'recovered from the sea', 's'], ['External tank', 'feeds the orbiter\'s 3 RS-25 engines', 'h'], ['Orbiter', 'small storable-propellant engines for orbit changes', 'y']],
  cfg: [{ id: 'sts', why: { TLI: 'the orbiter never left low orbit; probes went further on their own upper stages, and none to the Moon' }, name: 'Shuttle stack', h: 56.1, d: 8.4, mass: 2030, thrust: 30200, pay: { LEO: 27.5, GTO: 4.94 }, stages: 1.5, est: ['thrust'],
    note: '27.5 t to a 204 km orbit; 16 t to the space station. GTO figure is with an Inertial Upper Stage in the bay.',
    draw: { z0: 9.2, segs: [[39, 8.4, 'h'], [7.9, 8.4, 'h', 0.6, 'n']], boosters: { n: 1, l: 45.5, d: 3.7, k: 's', nose: 'cone', layout: 'front' }, orbiter: { l: 37.2, z: 5.6 } } }] },

{ id: 'energia', name: 'Energia', maker: 'NPO Energia', country: 'USSR', st: 'retired', stx: 'Retired in 1988', first: 1987, flights: '2 launches, 1987 and 1988', reuse: 'Expendable (designed for later reuse)', cls: 'Super heavy',
  blurb: 'The Soviet answer to the Shuttle, built as a true rocket: four kerosene boosters around a hydrogen core, with the payload strapped to the side. It flew twice and worked both times: Polyus in 1987 (which then failed on its own) and the uncrewed Buran shuttle in 1988.',
  stages: [['Four strap-on boosters', '1 RD-170 each', 'k'], ['Core stage', '4 RD-0120 engines', 'h'], ['Payload on the side', 'Buran or Polyus', 'c']],
  cfg: [{ id: 'buran', why: { GTO: 'flew only twice, both times aiming for low orbit', TLI: 'flew only twice, both times aiming for low orbit' }, name: 'Energia-Buran', h: 58.8, d: 7.75, mass: 2400, thrust: 35800, pay: { LEO: 100 }, stages: 1.5, est: ['thrust'],
    note: 'Around 100 t to low orbit, mounted on the side.',
    draw: { segs: [[50, 7.75, 'h'], [8.8, 7.75, 'h', 0.8, 'n']], boosters: { n: 4, l: 39.5, d: 3.9, k: 'k', nose: 'cone' }, orbiter: { l: 36.4, z: 7.5 } } }] },

{ id: 'n1', name: 'N1', maker: 'OKB-1', country: 'USSR', st: 'retired', stx: 'Cancelled in 1974', first: 1969, flights: '4 launches, all failed', reuse: 'Expendable', cls: 'Super heavy',
  blurb: 'The Soviet Moon rocket. Its first stage had 30 engines and more thrust than Saturn V, but keeping that many engines in step was beyond the electronics of the day. All four launches failed, and the programme was cancelled. More thrust does not make a better rocket.',
  stages: [['Block A', '30 NK-15 engines', 'k'], ['Block B', '8 NK-15V engines', 'k'], ['Block V', '4 NK-21 engines', 'k'], ['Blocks G and D', 'lunar departure and landing stages', 'k']],
  cfg: [{ id: 'l3', name: 'N1-L3', h: 105.3, d: 17, mass: 2750, thrust: 45400, pay: { LEO: 95 }, stages: 5,
    note: 'Designed for about 95 t to low orbit. Never reached orbit.',
    draw: { segs: [[30.1, 17, 'k', 10.3], [20.5, 10.3, 'k', 7.6], [14.1, 7.6, 'k', 6.0], [17, 6.0, 'f', 4.0], [9, 4.0, 'f', 1.0, 'n'], [14.6, 0.9, 't']] } }] },

{ id: 'sls', name: 'SLS', maker: 'NASA, Boeing, Northrop Grumman', country: 'USA', st: 'active', stx: 'Flying; Artemis II flew in April 2026', first: 2022, flights: '2 launches: Artemis I (2022), Artemis II (2026)', reuse: 'Expendable', cls: 'Super heavy',
  blurb: 'NASA\'s Moon rocket for Artemis, built from Shuttle parts: four RS-25 engines on a hydrogen core and two longer solid boosters. It launched four astronauts around the Moon on Artemis II in April 2026. In February 2026 NASA dropped the bigger Block 1B and Block 2; after Artemis III it plans to swap in a Centaur V upper stage.',
  stages: [['Two five-segment solid boosters', 'provide most of the liftoff thrust', 's'], ['Core stage', '4 RS-25 engines', 'h'], ['Upper stage (ICPS)', '1 RL10 engine', 'h'], ['Orion crew capsule', 'with escape tower', 'c']],
  cfg: [
    { id: 'b1', why: { GTO: 'not offered: SLS flies to the Moon and deep space' }, name: 'Block 1', h: 98.3, d: 8.4, mass: 2610, thrust: 39144, pay: { LEO: 95, TLI: 27 }, stages: 2.5,
      note: 'Flying today, with the ICPS upper stage.',
      draw: { segs: [[64.6, 8.4, 'h'], [8.6, 8.4, 'x', 5.0], [9.6, 5.0, 'h'], [1.5, 5.0, 'x'], [5.0, 5.0, 'c'], [4.0, 5.0, 'c', 1.0, 'n'], [5.0, 0.8, 't']], boosters: { n: 2, l: 54, d: 3.7, k: 's', nose: 'cone' } } },
    { id: 'b1b', name: 'Block 1B (cancelled)', h: 111, d: 8.4, mass: null, thrust: 39900, pay: { LEO: 105, TLI: 38 }, stages: 2.5, dev: true, gone: true,
      note: 'The Exploration Upper Stage would have raised Moon payload from 27 t to about 38 t with a crew. NASA cancelled it in February 2026.',
      draw: { segs: [[64.6, 8.4, 'h'], [3.5, 8.4, 'x'], [17.3, 8.4, 'h'], [10, 8.4, 'f', 5.0], [5.6, 5.0, 'c'], [4.0, 5.0, 'c', 1.0, 'n'], [6.0, 0.8, 't']], boosters: { n: 2, l: 54, d: 3.7, k: 's', nose: 'cone' } } }] },

{ id: 'starship', name: 'Starship', maker: 'SpaceX', country: 'USA', st: 'dev', stx: 'Test flights; reached orbit in 2026', first: 2023, flights: '15 test flights since 2023', reuse: 'Both stages meant to land and fly again', cls: 'Super heavy',
  blurb: 'Built never to be thrown away. Both stages burn methane and are meant to land and fly again; the upper stage is itself the spacecraft. Version 3 reached orbit in September 2026, and on Flight 15 in November 2026 the launch tower caught a ship returning from orbit for the first time.',
  stages: [['Super Heavy booster', '33 Raptor 3 engines', 'm'], ['Starship (ship)', '3 sea-level and 3 vacuum Raptors', 'm']],
  cfg: [{ id: 'v3', why: { TLI: 'reaching the Moon needs refuelling in orbit first, so there is no single-launch figure' }, name: 'Version 3', h: 124.4, d: 9, mass: 5000, thrust: 80800, pay: { LEO: 100 }, stages: 2, est: ['mass'],
    note: 'SpaceX quotes more than 100 t to low orbit, fully reusable. Longer trips need refuelling in orbit by other Starships.',
    draw: { segs: [[70.3, 9, 'm'], [2, 9, 'x'], [37.1, 9, 'm'], [15, 9, 'm', 0.6, 'n']], legs: false } }] },

{ id: 'falcon9', name: 'Falcon 9', maker: 'SpaceX', country: 'USA', st: 'active', stx: 'Flying, about three times a week', first: 2010, flights: 'About 650 flights of the current Block 5 since 2018; one failure', reuse: 'First stage lands and flies again', cls: 'Medium',
  blurb: 'The workhorse that made landing boosters routine. Nine Merlin engines burn kerosene; the first stage flips round, lands on a ship or back near the pad, and flies again. Some boosters have flown more than 25 times. Keeping fuel for the landing costs payload: see Configure.',
  stages: [['First stage', '9 Merlin 1D engines, lands on legs', 'k'], ['Second stage', '1 Merlin Vacuum engine', 'k']],
  cfg: [
    { id: 'rtls', name: 'Booster flies back to the pad', h: 70, d: 3.7, mass: 549, thrust: 7607, pay: { LEO: 13.0, GTO: 3.5 }, stages: 2, reuse: true,
      note: 'Most fuel kept back: the booster must cancel its speed and fly home.', draw: 'f9' },
    { id: 'asds', name: 'Booster lands on a ship', h: 70, d: 3.7, mass: 549, thrust: 7607, pay: { LEO: 18.5, GTO: 5.5 }, stages: 2, reuse: true,
      note: 'The usual way: a drone ship waits downrange, so less fuel is needed to land.', draw: 'f9' },
    { id: 'exp', name: 'Expendable', h: 70, d: 3.7, mass: 549, thrust: 7607, pay: { LEO: 22.8, GTO: 8.3, MARS: 4.02 }, stages: 2,
      note: 'Everything burned for the climb; the booster is lost.', draw: 'f9' }] },

{ id: 'falconheavy', name: 'Falcon Heavy', maker: 'SpaceX', country: 'USA', st: 'active', stx: 'Flying', first: 2018, flights: '14 launches since 2018, all successful', reuse: 'Side boosters (and sometimes the core) land', cls: 'Heavy',
  blurb: 'Three Falcon 9 first stages side by side. The middle one throttles down so it still has fuel when the outer two drop away; the two side boosters often land back at the Cape together. It has launched Psyche, Europa Clipper and the Roman Space Telescope.',
  stages: [['Two side boosters', '9 Merlin engines each', 'k'], ['Centre core', '9 Merlin engines, throttled down early', 'k'], ['Second stage', '1 Merlin Vacuum engine', 'k']],
  cfg: [
    { id: 'reuse', name: 'All three cores recovered', h: 70, d: 3.7, mass: 1421, thrust: 22819, pay: { GTO: 8.0 }, stages: 2, reuse: true,
      why: { LEO: 'SpaceX quotes only a transfer-orbit figure for this mode', TLI: 'SpaceX quotes only a transfer-orbit figure for this mode' },
      note: 'SpaceX\'s price list quotes 8 t to transfer orbit with every core recovered. All three cores tried to land on the first three flights (2018 and 2019); the centre core was lost each time, and since then it has always been thrown away.', draw: 'fh' },
    { id: 'side', name: 'Side boosters recovered, core expended', h: 70, d: 3.7, mass: 1421, thrust: 22819, pay: {}, stages: 2, reuse: true,
      why: { LEO: 'SpaceX publishes no figures for this mode', GTO: 'SpaceX publishes no figures for this mode', TLI: 'SpaceX publishes no figures for this mode', MARS: 'SpaceX publishes no figures for this mode' },
      note: 'How most Falcon Heavy missions fly: the two side boosters land back at the Cape and the centre core is thrown away. SpaceX publishes no payload figures for it; they fall somewhere between the two versions either side.', draw: 'fh' },
    { id: 'exp', name: 'Fully expendable', h: 70, d: 3.7, mass: 1421, thrust: 22819, pay: { LEO: 63.8, GTO: 26.7, MARS: 16.8 }, stages: 2,
      note: 'The published maximums. No flight has used the full low-orbit figure.', draw: 'fh' }] },

{ id: 'newglenn', name: 'New Glenn', maker: 'Blue Origin', country: 'USA', st: 'paused', stx: 'Grounded since a May 2026 pad explosion; next flight aimed for January 2027', first: 2025, flights: '3 launches since 2025', reuse: 'First stage lands on a ship', cls: 'Heavy',
  blurb: 'Blue Origin\'s reusable heavy lifter: seven methane BE-4 engines (the same engine as Vulcan) and a hydrogen upper stage under a 7 m fairing. Its booster landed on a ship on the second flight and flew again on the third. A nine-engine 9×4 version and a GS3 third stage are in development.',
  stages: [['First stage (GS1)', '7 BE-4 engines, lands on a ship', 'm'], ['Second stage (GS2)', '2 BE-3U engines', 'h']],
  cfg: [
    { id: '7x2', name: 'New Glenn 7×2', h: 98, d: 7, mass: 1500, thrust: 17100, pay: { LEO: 45, GTO: 13.6, TLI: 7 }, stages: 2, reuse: true, est: ['thrust', 'mass'], noTwr: true,
      why: { twr: 'the mass estimate assumes it, so it would only repeat the guess' },
      note: 'The version flying today. Blue Origin has not published the liftoff mass. About 1,500 t is worked out from the liftoff thrust (seven BE-4s, about 2,450 kN each), assuming it leaves the pad with 1.1 to 1.2 times its weight in thrust like most big liquid-fuelled rockets (Saturn V left at 1.20, Atlas V 401 at 1.17): that gives 1,450 to 1,590 t.',
      draw: { segs: [[57.5, 7, 'm'], [21.9, 7, 'h'], [18.6, 7, 'f']], legs: true } },
    { id: '9x4', name: 'New Glenn 9×4', h: 120, d: 8.7, mass: 2300, thrust: 25622, pay: { LEO: 70 }, stages: 2, dev: true, reuse: true, est: ['h', 'd', 'mass'], noTwr: true,
      why: { twr: 'the mass estimate assumes it, so it would only repeat the guess' },
      note: 'Nine BE-4s and four BE-3Us: more than 70 t to low orbit. In development. Liftoff mass is not published; about 2,300 t comes from the same thrust-based estimate as the 7×2 (2,180 to 2,380 t).',
      draw: { segs: [[66, 8.7, 'm'], [28, 8.7, 'h'], [26, 8.7, 'f']], legs: true } },
    { id: '9x4gs3', name: '9×4 with GS3 third stage', why: { mass: 'not published; GS3\'s own mass is not known yet', GTO: 'not released yet: Blue Origin quotes geostationary orbit directly' }, h: 126, d: 8.7, mass: null, thrust: 25622, pay: { LEO: 70, GEO: 14, TLI: 20 }, stages: 3, dev: true, reuse: true, est: ['h', 'd'],
      note: 'GS3, announced November 2026, is a hydrogen stage with a BE-7 engine: 14 t straight to geostationary orbit, 20 t toward the Moon.',
      draw: { segs: [[66, 8.7, 'm'], [28, 8.7, 'h'], [6, 8.7, 'h'], [26, 8.7, 'f']], legs: true } }] },

{ id: 'vulcan', name: 'Vulcan Centaur', maker: 'United Launch Alliance', country: 'USA', st: 'paused', stx: 'Under investigation after its November 2026 failure', first: 2024, flights: '5 launches since 2024; 4 successes', reuse: 'Expendable', cls: 'Heavy',
  blurb: 'ULA\'s replacement for Atlas V and Delta IV: two methane BE-4 engines plus two, four or six solid boosters, topped by the long-burning hydrogen Centaur V. Booster nozzle problems marred two flights, and the first six-booster launch, carrying 40 Amazon Leo satellites, failed on 15 November 2026.',
  stages: [['Solid boosters', '2, 4 or 6 GEM 63XL', 's'], ['First stage', '2 BE-4 engines', 'm'], ['Centaur V upper stage', '2 RL10 engines', 'h']],
  cfg: [
    { id: 'vc2', name: 'VC2: 2 boosters', h: 61.6, d: 5.4, mass: 547, thrust: 9015, pay: { LEO: 19.0, GTO: 8.4, GEO: 2.6, TLI: 6.3 }, b: 2, stages: 2, est: ['thrust'], draw: 'vulcan' },
    { id: 'vc4', name: 'VC4: 4 boosters', h: 61.6, d: 5.4, mass: 653, thrust: 13137, pay: { LEO: 24.6, GTO: 11.7, GEO: 4.9, TLI: 9.2 }, b: 4, stages: 2, est: ['thrust', 'mass'], draw: 'vulcan' },
    { id: 'vc6', name: 'VC6: 6 boosters', h: 61.6, d: 5.4, mass: 759, thrust: 17259, pay: { LEO: 27.2, GTO: 14.4, GEO: 6.5, TLI: 11.5 }, b: 6, stages: 2, est: ['thrust', 'mass'], draw: 'vulcan' }] },

{ id: 'atlas5', name: 'Atlas V', maker: 'United Launch Alliance', country: 'USA', st: 'retiring', stx: 'Retiring; the last six are reserved for Starliner', first: 2002, flights: '110 launches since 2002', reuse: 'Expendable', cls: 'Medium to heavy',
  blurb: 'A Russian RD-180 kerosene engine, up to five solid boosters and the hydrogen Centaur upper stage. Eleven versions let customers buy just the lift they needed. It launched New Horizons, Curiosity and Perseverance. The last 551 flew in July 2026; the six left are all for Boeing\'s Starliner.',
  stages: [['Solid boosters', '0 to 5 GEM 63', 's'], ['Common Core Booster', '1 RD-180 (two chambers)', 'k'], ['Centaur III upper stage', '1 or 2 RL10 engines', 'h']],
  cfg: [0, 1, 2, 3].map((n) => ({ id: '4' + n + '1', name: 'Atlas V 4' + n + '1', h: 58.3, d: 3.8, mass: +(334.5 + 49.3 * n).toFixed(1), thrust: 3827 + 1650 * n, b: n, fair: 4, stages: 2,
    pay: { LEO: [9.797, 12.15, 14.067, 15.718][n], GTO: [4.75, 5.95, 6.89, 7.7][n] }, est: n ? ['mass'] : [], draw: 'atlas4' }))
    .concat([0, 1, 2, 3, 4, 5].map((n) => ({ id: '5' + n + '1', name: 'Atlas V 5' + n + '1', h: 59.7, d: 3.8, mass: +(343.5 + 49.3 * n).toFixed(1), thrust: 3827 + 1650 * n, b: n, fair: 5, stages: 2,
    pay: { LEO: [8.123, 10.986, 13.49, 15.575, 17.443, 18.814][n], GTO: [3.775, 5.25, 6.475, 7.475, 8.29, 8.9][n] }, est: n === 5 ? ['h'] : ['mass', 'h'], draw: 'atlas5' })))
    .concat([{ id: 'n22', why: { GTO: 'used only to launch Starliner to the space station', TLI: 'used only to launch Starliner to the space station' }, name: 'Atlas V N22 (Starliner)', h: 52.4, d: 3.8, mass: 433, thrust: 7127, b: 2, stages: 2, pay: { LEO: 13.25 }, est: ['mass'],
      note: 'No fairing: the crew capsule rides on top. 13.25 t to the space station\'s orbit.',
      draw: { segs: [[32.5, 3.8, 'k'], [3.1, 3.8, 'x', 3.05], [10.5, 3.05, 'h'], [2.0, 3.05, 'x', 4.56], [2.3, 4.56, 'c'], [2.0, 4.56, 'c', 2.4]], boosters: { n: 2, l: 20.1, d: 1.6, k: 's', nose: 'cone' } } }]) },

{ id: 'delta4', name: 'Delta IV', maker: 'United Launch Alliance', country: 'USA', st: 'retired', stx: 'Retired in 2024', first: 2002, flights: '45 launches, 2002 to 2024', reuse: 'Expendable', cls: 'Medium to heavy',
  blurb: 'Hydrogen from the ground up. The Medium could add two or four small solid boosters; the Heavy strapped two whole extra cores beside the first, as Falcon Heavy does. Its hydrogen engines started with a famous fireball that scorched the cores\' orange foam.',
  stages: [['Common Booster Core', '1 RS-68A each', 'h'], ['Solid boosters (Medium+)', '2 or 4 GEM 60', 's'], ['Delta Cryogenic Second Stage', '1 RL10', 'h']],
  cfg: [
    { id: 'm', name: 'Medium', h: 63, d: 5.1, mass: 249.5, thrust: 3137, b: 0, stages: 2, pay: { LEO: 8.51, GTO: 4.44 }, draw: 'd4m', note: 'With the uprated RS-68A engine; the plain Medium last flew in 2019.' },
    { id: 'm42', name: 'Medium+ (4,2)', h: 63, d: 5.1, mass: 316, thrust: 5635, b: 2, stages: 2, pay: { LEO: 12.0, GTO: 6.39 }, est: ['mass'], draw: 'd4m' },
    { id: 'm52', name: 'Medium+ (5,2)', h: 65.6, d: 5.1, mass: 322, thrust: 5635, b: 2, stages: 2, pay: { LEO: 10.22, GTO: 5.49 }, est: ['mass', 'h'], draw: 'd4m5', note: 'The 5 m fairing and bigger upper stage weigh more than they help here.' },
    { id: 'm54', name: 'Medium+ (5,4)', h: 65.6, d: 5.1, mass: 389, thrust: 8133, b: 4, stages: 2, pay: { LEO: 12.82, GTO: 7.3 }, est: ['mass', 'h'], draw: 'd4m5' },
    { id: 'heavy', name: 'Heavy', h: 70.7, d: 5.1, mass: 733.4, thrust: 9411, b: 0, cores: 3, stages: 2, pay: { LEO: 25.98, GTO: 14.22 }, draw: 'd4h', note: 'Two extra cores instead of solid boosters.' }] },

{ id: 'ariane6', name: 'Ariane 6', maker: 'ArianeGroup, Arianespace', country: 'Europe', st: 'active', stx: 'Flying', first: 2024, flights: '10 launches since 2024', reuse: 'Expendable', cls: 'Medium to heavy',
  blurb: 'Europe\'s new launcher: a hydrogen core and the restartable Vinci upper stage, with two or four P120C solid boosters (the same motor is Vega C\'s first stage). The four-booster Ariane 64 first flew in February 2026 and roughly doubles the payload; uprated P160C boosters arrived in June 2026.',
  stages: [['Solid boosters', '2 or 4 P120C (P160C on Block 2)', 's'], ['Core stage', '1 Vulcain 2.1', 'h'], ['Upper stage', '1 Vinci, restartable', 'h']],
  cfg: [
    { id: 'a62', name: 'Ariane 62', h: 57, d: 5.4, mass: 530, thrust: 10300, b: 2, stages: 2, pay: { LEO: 10.35, SSO: 7.2, GTO: 4.5, TLI: 3.5 }, est: ['thrust', 'h'], draw: 'a62' },
    { id: 'a64', name: 'Ariane 64', h: 63, d: 5.4, mass: 860, thrust: 19600, b: 4, stages: 2, pay: { LEO: 21.65, SSO: 15.5, GTO: 11.5, GEO: 5.0, TLI: 8.6 }, est: ['thrust'], draw: 'a64' },
    { id: 'a64b2', name: 'Ariane 64 Block 2', h: 63, d: 5.4, mass: null, thrust: null, b: 4, stages: 2, pay: { LEO: 23.65 }, draw: 'a64', note: 'Longer P160C boosters with about 14 t more propellant each. First flew in June 2026.' }] },

{ id: 'ariane5', name: 'Ariane 5', maker: 'ArianeGroup, Arianespace', country: 'Europe', st: 'retired', stx: 'Retired in 2023', first: 1996, flights: '117 launches, 1996 to 2023', reuse: 'Expendable', cls: 'Heavy',
  blurb: 'Europe\'s heavy lifter for 27 years, famous for carrying two big satellites at once and for sending the James Webb Space Telescope on its way. Its two solid boosters made over 90% of the thrust at liftoff.',
  stages: [['Two solid boosters', 'EAP P241', 's'], ['Core stage', '1 Vulcain 2', 'h'], ['Upper stage', 'ESC-A (hydrogen) or EPS (storable)', 'h']],
  cfg: [
    { id: 'eca', name: 'Ariane 5 ECA', h: 52, d: 5.4, mass: 777, thrust: 15120, b: 2, stages: 2, pay: { GTO: 10.87 }, est: ['thrust', 'h'], draw: 'a5eca', note: 'Built for transfer orbit, usually with two satellites stacked.' },
    { id: 'es', name: 'Ariane 5 ES', h: 50.5, d: 5.4, mass: 777, thrust: 15120, b: 2, stages: 2, pay: { LEO: 20 }, est: ['thrust', 'h', 'mass'], draw: 'a5es', note: 'Storable-propellant upper stage; it launched the ATV cargo ships to the space station.' }] },

{ id: 'h3', name: 'H3', maker: 'JAXA, Mitsubishi Heavy Industries', country: 'Japan', st: 'active', stx: 'Flying again since June 2026', first: 2023, flights: '10 launches since 2023; 2 failures', reuse: 'Expendable', cls: 'Medium',
  blurb: 'Japan\'s successor to H-IIA, built to cut cost: a simpler hydrogen engine (LE-9) and two or four solid boosters, or none at all in the low-cost H3-30, which debuted in June 2026. In October 2026 it launched MMX, Japan\'s mission to Mars\'s moons.',
  stages: [['Solid boosters', '0, 2 or 4 SRB-3', 's'], ['First stage', '2 or 3 LE-9 engines', 'h'], ['Second stage', '1 LE-5B-3', 'h']],
  cfg: [
    { id: 'h30', name: 'H3-30', h: 57, d: 5.2, mass: 271, thrust: 4400, b: 0, stages: 2, pay: { SSO: 4.0, GTO: 2.1 }, est: ['thrust'], draw: 'h3s', note: 'Three LE-9 engines and no boosters.' },
    { id: 'h22', name: 'H3-22', h: 57, d: 5.2, mass: 420, thrust: 7540, b: 2, stages: 2, pay: { GTO: 4.0 }, est: ['thrust'], draw: 'h3s' },
    { id: 'h24', name: 'H3-24', h: 63, d: 5.2, mass: 575, thrust: 12140, b: 4, stages: 2, pay: { LEO: 16, GTO: 6.5 }, est: ['thrust'], draw: 'h3l', note: 'LEO figure is to the space station\'s orbit.' }] },

{ id: 'h2a', name: 'H-IIA', maker: 'JAXA, Mitsubishi Heavy Industries', country: 'Japan', st: 'retired', stx: 'Retired in June 2025', first: 2001, flights: '50 launches, 2001 to 2025; 1 failure', reuse: 'Expendable', cls: 'Medium',
  blurb: 'Japan\'s reliable workhorse for a quarter of a century: a hydrogen core with two or four solid boosters. It launched the asteroid sample-return mission Hayabusa2 and the SLIM Moon lander.',
  stages: [['Solid boosters', '2 or 4 SRB-A', 's'], ['First stage', '1 LE-7A', 'h'], ['Second stage', '1 LE-5B', 'h']],
  cfg: [
    { id: '202', name: 'H-IIA 202', h: 53, d: 4, mass: 285, thrust: 5620, b: 2, stages: 2, pay: { GTO: 4.1 }, est: ['thrust'], draw: 'h2a' },
    { id: '204', name: 'H-IIA 204', h: 53, d: 4, mass: 445, thrust: 10140, b: 4, stages: 2, pay: { GTO: 6.0 }, est: ['thrust'], draw: 'h2a' }] },

{ id: 'cz5', name: 'Long March 5', maker: 'CASC', country: 'China', st: 'active', stx: 'Flying', first: 2016, flights: '18 launches since 2016 (5 and 5B); 1 failure', reuse: 'Expendable', cls: 'Heavy',
  blurb: 'China\'s heaviest rocket in service. Four kerosene boosters do most of the lifting; a hydrogen core and upper stage do the rest. The 5B leaves the upper stage off and carries space-station modules straight to low orbit. It launched Tianwen-1 to Mars and the Chang\'e 5 and 6 Moon sample missions.',
  stages: [['Four boosters', '2 YF-100 each', 'k'], ['Core stage', '2 YF-77', 'h'], ['Upper stage (not on 5B)', '2 YF-75D', 'h'], ['YZ-2 kick stage (optional)', 'storable', 'y']],
  cfg: [
    { id: '5b', name: 'Long March 5B (no upper stage)', h: 53.7, d: 5, mass: 837.5, thrust: 10620, b: 4, stages: 1.5, pay: { LEO: 25 }, draw: 'cz5b', note: 'Without an upper stage it can reach low orbit only.' },
    { id: '5', name: 'Long March 5', h: 57, d: 5, mass: 851.8, thrust: 10620, b: 4, stages: 2.5, pay: { GTO: 14, TLI: 9.4, MARS: 6 }, draw: 'cz5' },
    { id: '5yz2', why: { LEO: 'this version flies straight to geostationary orbit', GTO: 'this version flies straight to geostationary orbit', TLI: 'this version flies straight to geostationary orbit' }, name: 'Long March 5 + YZ-2', h: 57, d: 5, mass: null, thrust: 10620, b: 4, stages: 3.5, pay: { GEO: 4.5 }, draw: 'cz5y', note: 'The YZ-2 stage rides under the fairing and places satellites straight into their final high orbit.' }] },

{ id: 'cz3', name: 'Long March 3', maker: 'CASC', country: 'China', st: 'active', stx: '3B flying; 3A retired', first: 1994, flights: 'More than 150 launches across 3A, 3B and 3C', reuse: 'Expendable', cls: 'Medium',
  blurb: 'One core, three sizes: the same storable-propellant core and hydrogen third stage fly with no boosters (3A), two (3C) or four (3B). The 3B is China\'s most-used rocket for high orbits.',
  stages: [['Strap-on boosters', '0, 2 or 4, one YF-25 each', 'y'], ['First and second stages', 'YF-21C and YF-24E', 'y'], ['Third stage', '2 YF-75', 'h']],
  cfg: [
    { id: '3a', name: 'Long March 3A', h: 52.5, d: 3.35, mass: 241, thrust: 2962, b: 0, stages: 3, pay: { LEO: 6.0, GTO: 2.6 }, draw: 'cz3a' },
    { id: '3c', name: 'Long March 3C', h: 54.8, d: 3.35, mass: 345, thrust: 4442, b: 2, stages: 3, pay: { LEO: 8.0, GTO: 3.8 }, draw: 'cz3c' },
    { id: '3b', name: 'Long March 3B', h: 56.3, d: 3.35, mass: 459, thrust: 5923, b: 4, stages: 3, pay: { LEO: 11.5, SSO: 7.1, GTO: 5.5 }, draw: 'cz3b' }] },

{ id: 'cz2f', name: 'Long March 2F', maker: 'CASC', country: 'China', st: 'active', stx: 'Flying every Shenzhou crew', first: 1999, flights: '30 launches since 1999, no failures', reuse: 'Expendable', cls: 'Medium',
  blurb: 'China\'s crew launcher: every Shenzhou mission has flown on it, with an escape tower on top. It burns storable hypergolic propellants, which ignite on contact and can sit in the tanks for days.',
  stages: [['Four boosters', 'storable', 'y'], ['First and second stages', 'YF-20B and YF-24B', 'y'], ['Shenzhou crew ship', 'with escape tower', 'c']],
  cfg: [{ id: '2f', name: 'Long March 2F/G', h: 62, d: 3.35, mass: 480, thrust: 5923, b: 4, stages: 2, pay: { LEO: 8.4 }, est: ['thrust'],
    draw: { segs: [[23.7, 3.35, 'y'], [1.6, 3.35, 'x'], [9.6, 3.35, 'y'], [11, 3.8, 'f'], [4, 3.8, 'f', 1.0, 'n'], [12.1, 0.9, 't']], boosters: { n: 4, l: 16.1, d: 2.25, k: 'y', nose: 'cone' } } }] },

{ id: 'cz10', name: 'Long March 10', maker: 'CASC', country: 'China', st: 'dev', stx: 'In development; the single-core 10B flew in July 2026', first: 2026, flights: 'Long March 10B: 1 launch (July 2026)', reuse: 'First stage meant to be recovered', cls: 'Super heavy',
  blurb: 'China\'s Moon rocket, in development: three 5 m kerosene cores with seven engines each, to send the Mengzhou crew ship and Lanyue lander toward the Moon around 2030. The single-core 10B reached orbit in July 2026, and its booster was caught by a cable system on a barge at sea.',
  stages: [['Side cores (Long March 10 only)', '7 YF-100K each', 'k'], ['First stage', '7 YF-100K', 'k'], ['Upper stages', 'kerosene and hydrogen (10B: methane)', 'h']],
  cfg: [
    { id: '10b', name: 'Long March 10B', h: 70.2, d: 5, mass: null, thrust: 8750, b: 0, stages: 2, reuse: true, pay: { LEO: 16 }, draw: { segs: [[39, 5, 'k'], [15, 5, 'm'], [11, 5.2, 'f'], [5.2, 5.2, 'f']] }, note: 'A methane upper stage for satellites. Flew 10 July 2026.' },
    { id: '10a', name: 'Long March 10A', h: 67.4, d: 5, mass: null, thrust: 8750, b: 0, stages: 2, dev: true, reuse: true, pay: { LEO: 18 }, draw: { segs: [[39, 5, 'k'], [12.4, 5, 'k'], [6, 5, 'c', 2.5], [10, 0.9, 't']] }, note: '18 t expendable, 14 t with the booster recovered. Carries Mengzhou to low orbit.' },
    { id: '10', name: 'Long March 10 (three cores)', h: 92.5, d: 5, mass: 2189, thrust: 26250, cores: 3, stages: 3, dev: true, pay: { LEO: 70, TLI: 27 }, draw: { segs: [[39, 5, 'k'], [14, 5, 'k'], [11, 5, 'h'], [12, 5.2, 'f'], [4, 5.2, 'f', 1.0, 'n'], [12.5, 0.9, 't']], boosters: { n: 2, l: 43, d: 5, k: 'k', nose: 'ogive' } }, note: 'At least 27 t toward the Moon. First flight expected in 2027.' }] },

{ id: 'zq3', name: 'Zhuque-3', maker: 'LandSpace', country: 'China', st: 'active', stx: 'Test flights; landed its booster in August 2026', first: 2025, flights: '2 launches since 2025, both reached orbit', reuse: 'First stage lands on legs', cls: 'Medium',
  blurb: 'A stainless-steel, methane-burning rocket from the Chinese company LandSpace, built to be reused like Falcon 9. It reached orbit on its first flight in December 2025 and landed its booster on legs on the second, in August 2026.',
  stages: [['First stage', '9 TQ-12A engines, lands on legs', 'm'], ['Second stage', '1 TQ-15A', 'm']],
  cfg: [
    { id: 'reuse', name: 'Booster recovered', h: 65.9, d: 4.5, mass: 550, thrust: 7200, stages: 2, reuse: true, pay: { LEO: 8.0 }, draw: 'zq3' },
    { id: 'exp', name: 'Expendable', h: 65.9, d: 4.5, mass: 550, thrust: 7200, stages: 2, pay: { LEO: 11.8 }, draw: 'zq3' }] },

{ id: 'soyuz2', name: 'Soyuz-2', maker: 'Progress (Roscosmos)', country: 'Russia', st: 'active', stx: 'Flying', first: 2004, flights: 'About 170 launches since 2004; the R-7 family has passed 2,000', reuse: 'Expendable', cls: 'Medium',
  blurb: 'The latest of the R-7 family that launched Sputnik and Yuri Gagarin. Four tapered kerosene boosters fall away in the famous "Korolev cross". The family passed its 2,000th launch in December 2024. The 2.1v version flew without boosters at all.',
  stages: [['Four boosters', '1 RD-107A each', 'k'], ['Core stage', '1 RD-108A', 'k'], ['Third stage', '1 RD-0124 (on 2.1b)', 'k'], ['Fregat upper stage (optional)', 'storable, up to 7 starts', 'y']],
  cfg: [
    { id: '21v', name: 'Soyuz-2.1v (no boosters)', h: 44, d: 2.95, mass: null, thrust: 1515, b: 0, stages: 2, pay: { LEO: 2.85 }, est: ['h'], draw: { segs: [[27.8, 2.95, 'k'], [6.7, 2.66, 'k'], [9.5, 3.7, 'f']] }, note: 'One NK-33 engine and no boosters. No longer flown.' },
    { id: '21b', name: 'Soyuz-2.1b', h: 44, d: 2.95, mass: 312, thrust: 4147, b: 4, stages: 3, pay: { LEO: 8.2 }, est: ['h'], draw: 'soyuz', note: 'From Baikonur.' },
    { id: '21bf', name: 'Soyuz-2.1b + Fregat', h: 46.3, d: 2.95, mass: 312, thrust: 4147, b: 4, stages: 4, pay: { SSO: 4.9, GTO: 3.06 }, draw: 'soyuzf', note: 'The Fregat fourth stage restarts up to seven times to reach high or exact orbits.' }] },

{ id: 'proton', name: 'Proton-M', maker: 'Khrunichev', country: 'Russia', st: 'retiring', stx: 'Final flights; being replaced by Angara', first: 2001, flights: '116 launches since 2001', reuse: 'Expendable', cls: 'Heavy',
  blurb: 'A Soviet-era heavy lifter burning toxic storable propellants. Six fuel tanks ring the oxidizer tank of its first stage. It launched Russia\'s space-station modules and many commercial satellites, and is now being retired in favour of Angara.',
  stages: [['First stage', '6 RD-275M engines', 'y'], ['Second stage', '3 RD-0210 + 1 RD-0211', 'y'], ['Third stage', '1 RD-0212', 'y'], ['Briz-M (optional)', 'storable upper stage', 'y']],
  cfg: [
    { id: 'pm', name: 'Proton-M (3 stages)', h: 58.2, d: 7.4, mass: 705, thrust: 10500, stages: 3, pay: { LEO: 23 }, est: ['thrust'], draw: 'proton', note: 'Carried the Nauka station module in 2021.' },
    { id: 'pmb', name: 'Proton-M + Briz-M', h: 58.2, d: 7.4, mass: 705, thrust: 10500, stages: 4, pay: { GTO: 6.35, GEO: 3.25 }, est: ['thrust'], draw: 'proton' }] },

{ id: 'angara', name: 'Angara', maker: 'Khrunichev', country: 'Russia', st: 'active', stx: 'Flying', first: 2014, flights: '12 launches since 2014 (A1.2 and A5)', reuse: 'Expendable', cls: 'Light to heavy',
  blurb: 'Russia\'s modular family: one Universal Rocket Module for Angara 1.2, five bundled together for Angara A5. The same kerosene module serves as both core and booster.',
  stages: [['Universal Rocket Modules', '1 RD-191 each', 'k'], ['Second stage (URM-2)', '1 RD-0124A', 'k'], ['Briz-M (optional)', 'storable', 'y']],
  cfg: [
    { id: 'a12', name: 'Angara 1.2 (1 module)', h: 41.5, d: 2.9, mass: 171.5, thrust: 1920, b: 0, stages: 2, pay: { LEO: 3.8 }, draw: { segs: [[25.1, 2.9, 'k'], [6.9, 2.9, 'k'], [7, 3.0, 'f'], [2.5, 3.0, 'f', 0.6, 'n']] } },
    { id: 'a5', name: 'Angara A5 (5 modules)', h: 55.4, d: 2.9, mass: 773, thrust: 9600, b: 4, stages: 3, pay: { LEO: 24.5, GTO: 5.4 }, draw: { segs: [[25.1, 2.9, 'k'], [6.9, 3.6, 'k'], [2.6, 4.1, 'y'], [20.8, 4.35, 'f']], boosters: { n: 4, l: 27, d: 2.9, k: 'k', nose: 'cone' } }, note: 'GTO figure with the Briz-M upper stage.' }] },

{ id: 'lvm3', name: 'LVM3', maker: 'ISRO', country: 'India', st: 'active', stx: 'Flying', first: 2017, flights: '8 orbital launches since 2017, no failures', reuse: 'Expendable', cls: 'Medium',
  blurb: 'India\'s heaviest rocket. Only its two giant solid boosters burn at liftoff; the liquid core lights high in the air about 110 seconds later. It sent Chandrayaan-3 to the Moon\'s south polar region and is being rated to carry India\'s first Gaganyaan astronauts.',
  stages: [['Two S200 solid boosters', 'the only engines burning at liftoff', 's'], ['L110 core', '2 Vikas engines, lit in the air', 'y'], ['C25 upper stage', '1 CE-20', 'h']],
  cfg: [{ id: 'lvm3', name: 'LVM3', h: 43.4, d: 4, mass: 640, thrust: 10300, b: 2, stages: 2.5, pay: { LEO: 10, GTO: 4.2, TLI: 3 },
    draw: { segs: [[21.4, 4, 'y'], [11.3, 4, 'h'], [10.7, 5, 'f']], boosters: { n: 2, l: 25, d: 3.2, k: 's', nose: 'cone' } } }] },

{ id: 'pslv', name: 'PSLV', maker: 'ISRO', country: 'India', st: 'paused', stx: 'Grounded after third-stage failures in 2025 and 2026; a redesigned third stage passed a ground test in November 2026', first: 1993, flights: '64 launches since 1993', reuse: 'Expendable', cls: 'Small to medium',
  blurb: 'India\'s workhorse alternates solid and liquid stages (solid, liquid, solid, liquid) and comes with none, two, four or six strap-on boosters. It launched Chandrayaan-1 and the Mars Orbiter Mission, but two failures of its third stage, in May 2025 and January 2026, have kept it on the ground.',
  stages: [['Strap-on boosters', '0, 2, 4 or 6 PSOM-XL', 's'], ['First stage', 'S139 solid', 's'], ['Second stage', '1 Vikas', 'y'], ['Third stage', 'S7 solid', 's'], ['Fourth stage', '2 small engines', 'y']],
  cfg: [
    { id: 'ca', name: 'PSLV-CA (no boosters)', h: 44, d: 2.8, mass: 230, thrust: 4847, b: 0, stages: 4, pay: { LEO: 2.1, SSO: 1.1 }, draw: 'pslv' },
    { id: 'dl', name: 'PSLV-DL (2 boosters)', h: 44, d: 2.8, mass: 259, thrust: 6254, b: 2, stages: 4, pay: { SSO: 1.257 }, est: ['mass'], draw: 'pslv' },
    { id: 'ql', name: 'PSLV-QL (4 boosters)', h: 44, d: 2.8, mass: 288, thrust: 7661, b: 4, stages: 4, pay: { SSO: 1.523 }, est: ['mass'], draw: 'pslv' },
    { id: 'xl', name: 'PSLV-XL (6 boosters)', h: 44, d: 2.8, mass: 320, thrust: 7661, b: 6, stages: 4, pay: { LEO: 3.8, SSO: 1.75, GTO: 1.3 }, draw: 'pslv', note: 'Only four boosters light on the pad; the other two light in the air.' }] },

{ id: 'vegac', name: 'Vega C', maker: 'Avio', country: 'Europe', st: 'active', stx: 'Flying', first: 2022, flights: '8 launches since 2022; 1 failure', reuse: 'Expendable', cls: 'Small',
  blurb: 'Europe\'s small launcher: three solid stages and a small liquid upper stage, AVUM+, that places satellites precisely. Its first stage is the same P120C motor that Ariane 6 uses as a booster.',
  stages: [['First stage', 'P120C solid', 's'], ['Second stage', 'Zefiro 40 solid', 's'], ['Third stage', 'Zefiro 9 solid', 's'], ['AVUM+ upper stage', 'storable', 'y']],
  cfg: [{ id: 'c', name: 'Vega C', h: 34.8, d: 3.4, mass: 210, thrust: 4323, stages: 4, pay: { LEO: 3.3, SSO: 2.3 },
    draw: { segs: [[13.4, 3.4, 's'], [1.0, 3.4, 'x', 2.4], [8.1, 2.4, 's'], [3.0, 1.9, 's'], [5.5, 3.3, 'f'], [3.8, 3.3, 'f', 0.5, 'n']] } }] },

{ id: 'electron', name: 'Electron', maker: 'Rocket Lab', country: 'New Zealand, USA', st: 'active', stx: 'Flying', first: 2017, flights: '100 launches since 2017, counting suborbital HASTE flights; the 100th was in November 2026', reuse: 'Boosters recovered from the sea (trial)', cls: 'Small',
  blurb: 'Rocket Lab\'s small launcher, made mostly of carbon composite. Its Rutherford engines use battery-powered electric pumps instead of a turbine. A Kick Stage on top places each satellite exactly; a beefed-up version called Photon took the CAPSTONE probe to the Moon in 2022.',
  stages: [['First stage', '9 Rutherford engines', 'k'], ['Second stage', '1 Rutherford Vacuum', 'k'], ['Kick Stage or Photon', 'small third stage', 'y']],
  cfg: [
    { id: 'kick', name: 'Electron + Kick Stage', h: 18, d: 1.2, mass: 13, thrust: 224, stages: 3, pay: { LEO: 0.3, SSO: 0.2 }, draw: 'electron' },
    { id: 'photon', name: 'Electron + Photon (Moon)', h: 18, d: 1.2, mass: 13, thrust: 224, stages: 3, pay: { TLI: 0.03 }, est: ['pay'], draw: 'electron', note: 'CAPSTONE, 25 kg, reached lunar orbit in 2022 after Photon raised its orbit over several days.' }] },

{ id: 'neutron', name: 'Neutron', maker: 'Rocket Lab', country: 'USA', st: 'dev', stx: 'In development; first launch expected in 2027', first: 2027, flights: 'Not yet flown', reuse: 'First stage meant to land', cls: 'Medium',
  blurb: 'Rocket Lab\'s reusable medium launcher: a tapered carbon-composite first stage whose built-in "Hungry Hippo" fairing opens to release the second stage, then closes and flies home. Its first launch has slipped to 2027.',
  stages: [['First stage', '9 Archimedes engines, fairing built in', 'm'], ['Second stage', '1 Archimedes Vacuum', 'm']],
  cfg: [
    { id: 'rtls', name: 'Booster flies home', h: 42.8, d: 7, mass: 480, thrust: 6600, stages: 2, reuse: true, dev: true, pay: { LEO: 8.5, SSO: 6.0 }, draw: 'neutron' },
    { id: 'ship', name: 'Booster lands on a ship', h: 42.8, d: 7, mass: 480, thrust: 6600, stages: 2, reuse: true, dev: true, pay: { LEO: 13, SSO: 9.7, GTO: 1.8 }, draw: 'neutron' },
    { id: 'exp', name: 'Expendable', h: 42.8, d: 7, mass: 480, thrust: 6600, stages: 2, dev: true, pay: { LEO: 15, SSO: 11.5, GTO: 2.8, MARS: 1.5 }, draw: 'neutron' }] }
];

/* Shared drawings, referred to by name above */
const SHAPES = {
  f9: { segs: [[40, 3.7, 'k'], [4.5, 3.7, 'x'], [12.4, 3.7, 'k'], [13.1, 5.2, 'f']], legs: true },
  fh: { segs: [[40, 3.7, 'k'], [4.5, 3.7, 'x'], [12.4, 3.7, 'k'], [13.1, 5.2, 'f']], boosters: { n: 2, l: 44.5, d: 3.7, k: 'k', nose: 'ogive', legs: true }, legs: true },
  vulcan: { segs: [[33.3, 5.4, 'm'], [1.1, 5.4, 'x'], [11.7, 5.4, 'h'], [15.5, 5.4, 'f']], boosters: { l: 22, d: 1.6, k: 's', nose: 'cone' } },
  atlas4: { segs: [[32.5, 3.8, 'k'], [3.1, 3.8, 'x', 3.05], [10.5, 3.05, 'h'], [12.2, 4.2, 'f']], boosters: { l: 20.1, d: 1.6, k: 's', nose: 'cone' } },
  atlas5: { segs: [[32.5, 3.8, 'k'], [2.4, 3.8, 'x', 5.4], [24.8, 5.4, 'f']], boosters: { l: 20.1, d: 1.6, k: 's', nose: 'cone' } },
  d4m: { segs: [[40.8, 5.1, 'h'], [3, 5.1, 'x', 4.0], [6, 4.0, 'h'], [13.2, 4.0, 'f']], boosters: { l: 13.2, d: 1.5, k: 's', nose: 'cone' } },
  d4m5: { segs: [[40.8, 5.1, 'h'], [3, 5.1, 'x'], [7.5, 5.1, 'h'], [14.3, 5.1, 'f']], boosters: { l: 13.2, d: 1.5, k: 's', nose: 'cone' } },
  d4h: { segs: [[40.8, 5.1, 'h'], [3, 5.1, 'x'], [7.5, 5.1, 'h'], [19.4, 5.1, 'f']], boosters: { n: 2, l: 44.3, d: 5.1, k: 'h', nose: 'ogive' } },
  a62: { segs: [[31, 5.4, 'h'], [12, 5.4, 'h'], [14, 5.4, 'f']], boosters: { l: 19.3, d: 3.4, k: 's', nose: 'cone' } },
  a64: { segs: [[31, 5.4, 'h'], [12, 5.4, 'h'], [20, 5.4, 'f']], boosters: { l: 19.3, d: 3.4, k: 's', nose: 'cone' } },
  a5eca: { segs: [[30.5, 5.4, 'h'], [4.7, 5.4, 'h'], [1.6, 5.4, 'x'], [15.2, 5.4, 'f']], boosters: { n: 2, l: 31.6, d: 3.06, k: 's', nose: 'cone' } },
  a5es: { segs: [[30.5, 5.4, 'h'], [3.4, 5.4, 'y'], [1.6, 5.4, 'x'], [15, 5.4, 'f']], boosters: { n: 2, l: 31.6, d: 3.06, k: 's', nose: 'cone' } },
  h3s: { segs: [[37.2, 5.2, 'h'], [9.4, 5.2, 'h'], [10.4, 5.2, 'f']], boosters: { l: 14.6, d: 2.5, k: 's', nose: 'cone' } },
  h3l: { segs: [[37.2, 5.2, 'h'], [9.4, 5.2, 'h'], [16.4, 5.2, 'f']], boosters: { l: 14.6, d: 2.5, k: 's', nose: 'cone' } },
  h2a: { segs: [[35, 4, 'h'], [7, 4, 'h'], [11, 4.07, 'f']], boosters: { l: 15.2, d: 2.5, k: 's', nose: 'cone' } },
  cz5: { segs: [[33.2, 5, 'h'], [11.5, 5, 'h'], [12.3, 5.2, 'f']], boosters: { n: 4, l: 27.6, d: 3.35, k: 'k', nose: 'cone' } },
  cz5y: { segs: [[33.2, 5, 'h'], [11.5, 5, 'h'], [2.4, 5, 'y'], [9.9, 5.2, 'f']], boosters: { n: 4, l: 27.6, d: 3.35, k: 'k', nose: 'cone' } },
  cz5b: { segs: [[33.2, 5, 'h'], [20.5, 5.2, 'f']], boosters: { n: 4, l: 27.6, d: 3.35, k: 'k', nose: 'cone' } },
  cz3a: { segs: [[23.3, 3.35, 'y'], [1.6, 3.35, 'x'], [9.9, 3.35, 'y'], [7.9, 3.0, 'h'], [9.8, 3.35, 'f']] },
  cz3c: { segs: [[23.3, 3.35, 'y'], [1.6, 3.35, 'x'], [9.9, 3.35, 'y'], [7.9, 3.0, 'h'], [12.1, 4.0, 'f']], boosters: { n: 2, l: 16.1, d: 2.25, k: 'y', nose: 'cone' } },
  cz3b: { segs: [[23.3, 3.35, 'y'], [1.6, 3.35, 'x'], [9.9, 3.35, 'y'], [7.9, 3.0, 'h'], [13.6, 4.2, 'f']], boosters: { n: 4, l: 16.1, d: 2.25, k: 'y', nose: 'cone' } },
  zq3: { segs: [[40, 4.5, 'm'], [12, 4.5, 'm'], [13.9, 5.2, 'f']], legs: true },
  soyuz: { segs: [[27.8, 2.95, 'k'], [6.7, 2.66, 'k'], [9.5, 3.7, 'f']], boosters: { n: 4, l: 19.6, d: 2.68, k: 'k', nose: 'taper' } },
  soyuzf: { segs: [[27.8, 2.95, 'k'], [6.7, 2.66, 'k'], [1.5, 3.35, 'y'], [10.3, 4.1, 'f']], boosters: { n: 4, l: 19.6, d: 2.68, k: 'k', nose: 'taper' } },
  proton: { segs: [[21.2, 4.1, 'y'], [17.1, 4.1, 'y'], [4.1, 4.1, 'y'], [2.6, 4.1, 'y'], [13.2, 4.35, 'f']], pods: { n: 6, l: 21.2, d: 1.6, k: 'y' } },
  pslv: { segs: [[20.3, 2.8, 's'], [12.8, 2.8, 'y'], [2.9, 2.0, 's'], [8.0, 3.2, 'f']], boosters: { l: 13.5, d: 1.0, k: 's', nose: 'cone' } },
  electron: { segs: [[12.1, 1.2, 'k'], [2.4, 1.2, 'k'], [3.5, 1.2, 'f']] },
  neutron: { segs: [[28, 7, 'm', 5.0], [14.8, 5.0, 'f', 0.8, 'n']], legs: true }
};

const PROP = {
  k: { name: 'Kerosene', full: 'Refined kerosene (RP-1) with liquid oxygen', css: 'pk', why: 'Dense and punchy: lots of thrust from compact tanks. Burns a little sooty, which complicates reuse.' },
  h: { name: 'Hydrogen', full: 'Liquid hydrogen with liquid oxygen', css: 'ph', why: 'The most efficient chemical propellant (highest exhaust speed), but very light, so the tanks are huge and must be kept at -253 °C.' },
  m: { name: 'Methane', full: 'Liquid methane with liquid oxygen', css: 'pm', why: 'Between the two: denser than hydrogen, more efficient than kerosene, and burns clean, which suits reusable engines.' },
  s: { name: 'Solid', full: 'Solid propellant: aluminium powder and an oxidizer in a rubbery binder', css: 'ps', why: 'Simple, storable and very powerful for its size, but less efficient, and once lit it cannot be shut down.' },
  y: { name: 'Storable', full: 'Storable (hypergolic) liquids such as UDMH with nitrogen tetroxide', css: 'py', why: 'Ignite on contact and keep for long periods at room temperature, so they are reliable and restartable, but toxic.' }
};

const ORBITS = [
  { id: 'LEO', most: 'Most to low Earth orbit', name: 'Low Earth orbit', short: 'Low orbit', alt: '160 to 2,000 km', speed: '7.8 km/s at 200 km', period: 'About 90 minutes', dv: 9.4, past: 0,
    what: 'The space stations (ISS at about 420 km, Tiangong), Starlink and most crewed flights. Every journey further out usually starts with a low parking orbit.' },
  { id: 'SSO', most: 'Most to sun-synchronous orbit', name: 'Sun-synchronous orbit', short: 'Sun-sync', alt: '500 to 800 km, almost over the poles', speed: '7.5 km/s', period: 'About 100 minutes', dv: 9.9, past: 0.5,
    what: 'Earth-watching satellites. The orbit\'s plane swings round once a year, so each place is passed at the same local time every day. Launching toward the poles gets no help from Earth\'s spin.' },
  { id: 'GTO', most: 'Most to geostationary transfer orbit', name: 'Geostationary transfer orbit', short: 'Transfer', alt: 'An ellipse from about 200 km up to 35,786 km', speed: '10.2 km/s at the low point', period: 'About 10.5 hours', dv: 11.9, past: 2.4,
    what: 'Where most communication satellites are dropped off. Each satellite then fires its own engine at the high point to make the orbit round.' },
  { id: 'GEO', most: 'Most delivered straight to geostationary orbit', name: 'Geostationary orbit', short: 'Geostationary', alt: '35,786 km above the equator', speed: '3.1 km/s', period: '23 h 56 min: once round per day', dv: 13.8, past: 4.2,
    what: 'Weather and TV satellites that hang over one spot. Only a few rockets deliver straight here; it takes an upper stage that can coast for hours and fire again.' },
  { id: 'TLI', most: 'Most sent toward the Moon', name: 'Toward the Moon', short: 'Moon', alt: 'Out to 384,400 km', speed: '10.9 km/s at departure', period: 'About 3 days to get there', dv: 12.5, past: 3.1,
    what: 'Trans-lunar injection: the burn that sends a spacecraft from Earth orbit to the Moon. Apollo, Artemis, Chang\'e and Chandrayaan all left this way.' },
  { id: 'MARS', most: 'Most sent toward Mars', name: 'Toward Mars', short: 'Mars', alt: 'Escape from Earth', speed: 'About 11.5 km/s at departure', period: 'About 7 months to Mars', dv: 13.0, past: 3.6,
    what: 'Leaving Earth for good. Launch windows to Mars open every 26 months, when the planets line up.' }
];

/* Lessons: each sets a view and a state, and says what to notice. */
const LESSONS = [
  { title: 'Lined up to scale', view: 'lineup', set: { sort: 'h', show: 'all', pick: 'starship' },
    text: 'Every rocket here is drawn to the same scale, on one ground line. <b>Starship</b> (124 m) and <b>Saturn V</b> (111 m) tower over the rest; <b>Electron</b> is 18 m. Height says little about what a rocket can lift: the next lessons show why.' },
  { title: 'Thrust lifts the rocket, not the payload', view: 'compare', set: { cmp: ['n1', 'saturn5', 'sls', 'starship'] },
    text: 'The <b>N1</b> had more thrust than <b>Saturn V</b> but never reached orbit. Thrust only has to beat the rocket\'s own weight; what reaches orbit depends on how efficiently the stages turn propellant into speed. Look at the "share of liftoff mass" row.' },
  { title: 'Thrust-to-weight: why rockets leave slowly', view: 'compare', set: { cmp: ['atlas5:401', 'atlas5:551', 'falcon9:exp', 'lvm3:lvm3'] },
    text: 'An <b>Atlas V 401</b> lifts off with only 1.17 times its own weight in thrust, so it creeps away from the pad. Every second spent climbing slowly is a second of thrust spent holding the rocket up against gravity, not making it faster. Boosters fix that.' },
  { title: 'Higher orbits cost payload', view: 'orbits', set: { orbit: 'GTO', hi: 'falconheavy' },
    text: 'Reaching low orbit takes about <b>9.4 km/s</b> of delta-v. Going on to a transfer orbit takes another 2.4 km/s, the Moon 3.1, Mars 3.6, and each extra km/s costs a big share of the payload. Falcon Heavy: 63.8 t to low orbit, 26.7 t to transfer orbit, 16.8 t toward Mars.' },
  { title: 'Why rockets have stages', view: 'lab', set: { preset: 'sat5' },
    text: 'The rocket equation says speed grows only with the <b>logarithm</b> of how much heavier the full rocket is than the empty one. Dropping empty tanks resets that. Try removing Saturn V\'s third stage: it still carries a huge load to low orbit, but what it can send toward the Moon drops by nearly half, too little for Apollo\'s 44 t of spacecraft.' },
  { title: 'Boosters, and diminishing returns', view: 'configure', set: { fam: 'atlas5', cfg: '551' },
    text: 'Each solid booster on <b>Atlas V</b> adds thrust when the rocket is heaviest and slowest. The first adds 2,863 kg to low orbit (with the 5 m fairing); the fifth adds only 1,371 kg, because every booster is also 49 t more to lift.' },
  { title: 'An extra stage opens new orbits', view: 'configure', set: { fam: 'cz5', cfg: '5' },
    text: '<b>Long March 5B</b> has no upper stage: 25 t to low orbit, and nowhere higher. Add the hydrogen upper stage and the same rocket sends 14 t to transfer orbit and 9.4 t toward the Moon. A third stage, YZ-2, goes straight to geostationary orbit.' },
  { title: 'Reuse costs payload', view: 'configure', set: { fam: 'falcon9', cfg: 'asds' },
    text: 'A <b>Falcon 9</b> booster that flies back to the pad saves fuel for the trip home: 13 t to low orbit. Landing on a ship downrange: about 18.5 t. Thrown away: 22.8 t. Reuse pays off because the booster is the expensive part.' },
  { title: 'Four ways to burn', view: 'lineup', set: { sort: 'first', show: 'all', pick: 'h3' },
    text: 'The colours show what each stage burns. Old rockets lean on <b>kerosene</b> (orange) and <b>storable</b> liquids (plum); hydrogen (blue) wins on efficiency for upper stages; <b>methane</b> (green) is the choice for new reusable rockets; <b>solids</b> (gold) give cheap, brute liftoff thrust.' }
];

/* Physics lab presets. Masses in kg, thrust in kN, Isp in seconds. Stage data mostly from published figures (see sources). */
const LAB_PRESETS = {
  f9: { name: 'Falcon 9 (Block 5)', fairing: 1900, area: 10.5, pub: { LEO: 22.8, GTO: 8.3, MARS: 4.02 }, recover: 'none',
    stages: [{ name: 'First stage', k: 'k', prop: 410900, dry: 22200, thrustSL: 7607, thrustVac: 8227, isp: 311 }, { name: 'Second stage', k: 'k', prop: 107500, dry: 4000, thrustSL: 934, thrustVac: 934, isp: 348 }] },
  a401: { name: 'Atlas V 401', fairing: 2100, area: 11.4, pub: { LEO: 9.797, GTO: 4.75 }, recover: 'none',
    stages: [{ name: 'Common Core Booster', k: 'k', prop: 284090, dry: 21050, thrustSL: 3827, thrustVac: 4152, isp: 337.8 }, { name: 'Centaur III', k: 'h', prop: 20830, dry: 2316, thrustSL: 99.2, thrustVac: 99.2, isp: 450.5 }] },
  sat5: { name: 'Saturn V', fairing: 4000, area: 80.1, pub: { TLI: 43.5 }, recover: 'none',
    stages: [{ name: 'S-IC', k: 'k', prop: 2077000, dry: 137000, thrustSL: 34500, thrustVac: 38850, isp: 304 }, { name: 'S-II', k: 'h', prop: 443800, dry: 41400, thrustSL: 5141, thrustVac: 5141, isp: 421 }, { name: 'S-IVB', k: 'h', prop: 107000, dry: 13500, thrustSL: 1033, thrustVac: 1033, isp: 421 }] },
  electron: { name: 'Electron', fairing: 50, area: 1.13, pub: { LEO: 0.3 }, recover: 'none',
    stages: [{ name: 'First stage', k: 'k', prop: 9250, dry: 950, thrustSL: 224, thrustVac: 232, isp: 330 }, { name: 'Second stage', k: 'k', prop: 2050, dry: 250, thrustSL: 25.8, thrustVac: 25.8, isp: 343 }] }
};
/* Strap-on booster types for the lab: gross and propellant mass (kg), vacuum Isp (s), burn time (s); 'core' copies stage 1. */
const LAB_BOOSTERS = {
  gem63: { name: 'Solid booster, GEM 63 size (49 t)', gross: 49342, prop: 44087, isp: 279, burn: 97.6, d: 1.6 },
  p120: { name: 'Big solid, P120C size (155 t)', gross: 155027, prop: 142000, isp: 279, burn: 132, d: 3.4 },
  gem40: { name: 'Small solid, GEM 40 size (13 t)', gross: 12962, prop: 11770, isp: 274, burn: 63.3, d: 1.03 },
  core: { name: 'Liquid side core (a copy of stage 1)', core: true }
};
/* Typical values when a stage's propellant is changed: vacuum Isp as an upper stage, Isp and sea-level/vacuum thrust ratio as a first stage, structure as a share of propellant. */
const LAB_PROP = {
  k: { upper: 348, first: 311, sl: 0.92, dry1: 0.055, dryU: 0.045 },
  h: { upper: 450, first: 412, sl: 0.88, dry1: 0.13, dryU: 0.11 },
  m: { upper: 375, first: 350, sl: 0.92, dry1: 0.065, dryU: 0.055 },
  s: { upper: 290, first: 279, sl: 0.9, dry1: 0.11, dryU: 0.09 },
  y: { upper: 325, first: 316, sl: 0.9, dry1: 0.07, dryU: 0.07 }
};
