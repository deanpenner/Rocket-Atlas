const P = require('../src/physics.js');
const kN = 1000, t = 1000;
const solid = (gross, prop, isp, burn, n) => { const tv = prop * isp * 9.80665 / burn; return { n, prop, dry: gross - prop, thrustVac: tv, thrustSL: tv * 0.9, ispVac: isp }; };
const f9s1 = { prop: (433.1 - 22.2) * t, dry: 22.2 * t, thrustSL: 7607 * kN, thrustVac: 8227 * kN, ispVac: 311 };
const f9s2 = { prop: (111.5 - 4.0) * t, dry: 4.0 * t, thrustSL: 934 * kN, thrustVac: 934 * kN, ispVac: 348 };
const R = {
  F9: { stages: [f9s1, f9s2], fairing: 1900, area: Math.PI * 1.83 ** 2, pub: { LEO: 22.8, GTO: 8.3, MARS: 4.02 } },
  FH: { stages: [{ ...f9s1, dry: 26 * t }, f9s2], boosters: { ...f9s1, n: 2, liquid: true, dry: 23.5 * t }, throttle: 0.55, fairing: 1900, area: 3 * Math.PI * 1.83 ** 2, pub: { LEO: 63.8, GTO: 26.7, MARS: 16.8 } },
  A401: { stages: [{ prop: 284.09 * t, dry: 21.05 * t, thrustSL: 3827 * kN, thrustVac: 4152 * kN, ispVac: 337.8 }, { prop: 20.83 * t, dry: 2.316 * t, thrustSL: 99.2 * kN, thrustVac: 99.2 * kN, ispVac: 450.5 }], fairing: 2100, area: Math.PI * 1.905 ** 2, pub: { LEO: 9.797, GTO: 4.75 } },
  SatV: { stages: [{ prop: 2077 * t, dry: 137 * t, thrustSL: 34500 * kN, thrustVac: 38850 * kN, ispVac: 304 }, { prop: 443.8 * t, dry: 41.4 * t, thrustSL: 5141 * kN, thrustVac: 5141 * kN, ispVac: 421 }, { prop: 107 * t, dry: 13.5 * t, thrustSL: 1033 * kN, thrustVac: 1033 * kN, ispVac: 421 }], fairing: 4000, area: Math.PI * 5.05 ** 2, pub: { TLI: 45 } },
  D4H: { stages: [{ prop: 202 * t, dry: 26.8 * t, thrustSL: 3137 * kN, thrustVac: 3560 * kN, ispVac: 412 }, { prop: 27.2 * t, dry: 3.49 * t, thrustSL: 110 * kN, thrustVac: 110 * kN, ispVac: 465.5 }], boosters: { prop: 202 * t, dry: 26.8 * t, thrustSL: 3137 * kN, thrustVac: 3560 * kN, ispVac: 412, n: 2, liquid: true }, throttle: 0.58, fairing: 3500, area: 3 * Math.PI * 2.55 ** 2, pub: { LEO: 25.98, GTO: 14.22 } },
};
R.A551 = { ...R.A401, boosters: solid(49342, 44087, 279.06, 97.6, 5), fairing: 4000, area: R.A401.area + 5 * Math.PI * 0.81 ** 2, pub: { LEO: 18.814, GTO: 8.9 } };
R.A501 = { ...R.A401, fairing: 4000, pub: { LEO: 8.123, GTO: 3.775 } };
const args = process.argv.slice(2).map(Number);
for (const K of [1]) {

  let line = 'K=' + K + ' ', err = [];
  for (const [n, r] of Object.entries(R)) {
    for (const [k, pub] of Object.entries(r.pub)) {
      const m = P.best(r, k).payload / 1000; const e = (m - pub) / pub * 100; err.push(Math.abs(e));
      line += `${n}.${k} ${m.toFixed(1)}(${e > 0 ? '+' : ''}${e.toFixed(0)}%) `;
    }
  }
  const bb = P.best(R.F9, 'LEO'), f = bb.flight;
  console.log(line, '| meanAbs', (err.reduce((a, b) => a + b) / err.length).toFixed(1), '| F9 grav', f.gravity.toFixed(0), 'drag', f.drag.toFixed(0), 'kick', bb.kick, 'maxQ kPa', (f.maxQ/1000).toFixed(0));
}
