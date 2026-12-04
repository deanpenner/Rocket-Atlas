const P = require('../src/physics.js');
const kN = 1000, t = 1000;
const solid = (gross, prop, thrustVacAvg, isp, n) => ({ n, prop: prop, dry: gross - prop, thrustVac: thrustVacAvg, thrustSL: thrustVacAvg * 0.9, ispVac: isp });
// Falcon 9 Block 5 (expendable)
const f9s1 = { prop: (433.1 - 22.2) * t, dry: 22.2 * t, thrustSL: 7607 * kN, thrustVac: 8227 * kN, ispVac: 311 };
const f9s2 = { prop: (111.5 - 4.0) * t, dry: 4.0 * t, thrustSL: 934 * kN, thrustVac: 934 * kN, ispVac: 348 };
const F9 = { stages: [f9s1, f9s2], boosters: null, fairing: 1900, area: Math.PI * 1.83 ** 2 };
const FH = { stages: [{ ...f9s1, dry: 26 * t }, f9s2], boosters: { ...f9s1, n: 2, liquid: true, dry: 23.5 * t }, throttle: 0.55, fairing: 1900, area: 3 * Math.PI * 1.83 ** 2 };
// Atlas V
const ccb = { prop: 284.09 * t, dry: 21.05 * t, thrustSL: 3827 * kN, thrustVac: 4152 * kN, ispVac: 337.8 };
const cen = { prop: 20.83 * t, dry: 2.316 * t, thrustSL: 99.2 * kN, thrustVac: 99.2 * kN, ispVac: 450.5 };
// GEM 63: average vacuum thrust from propellant, Isp and burn time
const gem63avg = 44087 * 279.06 * 9.80665 / 97.6;
const atlas = (n, five) => ({ stages: [ccb, cen], boosters: n ? solid(49342, 44087, gem63avg, 279.06, n) : null, fairing: five ? 4000 : 2100, area: Math.PI * 1.905 ** 2 + n * Math.PI * 0.81 ** 2, extraDry: five ? 0 : 0 });
// Saturn V
const sat = { stages: [
  { prop: 2077 * t, dry: 137 * t, thrustSL: 34500 * kN, thrustVac: 38850 * kN, ispVac: 304 },
  { prop: (480 - 36.2) * t, dry: 36.2 * t + 5.2 * t, thrustSL: 5141 * kN, thrustVac: 5141 * kN, ispVac: 421 },
  { prop: (120.5 - 13.5) * t, dry: 13.5 * t, thrustSL: 1033 * kN, thrustVac: 1033 * kN, ispVac: 421 } ], boosters: null, fairing: 4000, area: Math.PI * 5.05 ** 2 };
// Delta IV Heavy (RS-68A), rough stage figures
const cbc = { prop: 202 * t, dry: 26.8 * t, thrustSL: 3137 * kN, thrustVac: 3560 * kN, ispVac: 412 };
const dcss = { prop: 27.2 * t, dry: 3.49 * t, thrustSL: 110 * kN, thrustVac: 110 * kN, ispVac: 465.5 };
const D4H = { stages: [cbc, dcss], boosters: { ...cbc, n: 2, liquid: true }, throttle: 0.58, fairing: 3500, area: 3 * Math.PI * 2.55 ** 2 };
const show = (name, r, pub) => {
  const out = ['LEO', 'GTO', 'TLI', 'MARS'].map((k) => { const b = P.best(r, k); return k + ' ' + (b.payload / 1000).toFixed(1); }).join('  ');
  const f = P.fly(r, 0);
  console.log(name.padEnd(18), out, '| twr', f.twr.toFixed(2), '| pub', pub);
};
show('Falcon 9 exp', F9, 'LEO 22.8 GTO 8.3 MARS 4.0');
show('Falcon Heavy exp', FH, 'LEO 63.8 GTO 26.7 MARS 16.8');
for (const [n, l, g] of [[0, 9.797, 4.75], [1, 12.15, 5.95], [2, 14.067, 6.89], [3, 15.718, 7.7]]) show('Atlas V 4' + n + '1', atlas(n, false), `LEO ${l} GTO ${g}`);
for (const [n, l, g] of [[0, 8.123, 3.775], [1, 10.986, 5.25], [2, 13.49, 6.475], [3, 15.575, 7.475], [4, 17.443, 8.29], [5, 18.814, 8.9]]) show('Atlas V 5' + n + '1', atlas(n, true), `LEO ${l} GTO ${g}`);
show('Saturn V', sat, 'LEO ~118-140 TLI 43.5-48.6');
show('Delta IV Heavy', D4H, 'LEO 25.98 GTO 14.22');
const b = P.best(F9, 'LEO'); console.log('F9 LEO flight', JSON.stringify({ grav: b.flight.gravity.toFixed(0), drag: b.flight.drag.toFixed(0) }));
