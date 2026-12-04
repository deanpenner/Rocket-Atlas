// Model vs published for the lab's presets, using the same physics and preset data as the page.
const fs = require('fs');
const P = require('../src/physics.js');
const src = fs.readFileSync(require('path').join(__dirname, '../src/data.js'), 'utf8');
const { LAB_PRESETS } = new Function(src + '; return { LAB_PRESETS };')();
const G0 = 9.80665;
const conv = (p) => ({ stages: p.stages.map((s) => ({ prop: s.prop, dry: s.dry, thrustSL: s.thrustSL * 1000, thrustVac: s.thrustVac * 1000, ispVac: s.isp })), fairing: p.fairing, area: p.area });
const rows = [];
const add = (name, r, pub) => { const m = {}; for (const k of Object.keys(pub)) m[k] = P.best(r, k).payload / 1000; rows.push({ name, pub, m }); };
add('Falcon 9, expendable', conv(LAB_PRESETS.f9), { LEO: 22.8, GTO: 8.3, MARS: 4.02 });
add('Falcon 9, lands on a ship', { ...conv(LAB_PRESETS.f9), landing: 0.08, landingDry: 0.005 * 410900 }, { LEO: 18.5, GTO: 5.5 });
add('Falcon 9, flies back to the pad', { ...conv(LAB_PRESETS.f9), landing: 0.16, landingDry: 0.005 * 410900 }, { LEO: 13.0, GTO: 3.5 });
const f9 = conv(LAB_PRESETS.f9);
add('Falcon Heavy (Falcon 9 + 2 side cores, 55% throttle)', { ...f9, boosters: { ...f9.stages[0], n: 2, liquid: true, dry: f9.stages[0].dry * 1.06 }, throttle: 0.55, area: f9.area * 3 }, { LEO: 63.8, GTO: 26.7, MARS: 16.8 });
const a = conv(LAB_PRESETS.a401);
add('Atlas V 401', a, { LEO: 9.797, GTO: 4.75 });
const gem = (n) => { const tv = 44087 * 279 * G0 / 97.6; return { n, prop: 44087, dry: 49342 - 44087, thrustVac: tv, thrustSL: tv * 0.9, ispVac: 279 }; };
add('Atlas V 431 (Atlas V 401 + 3 GEM 63)', { ...a, boosters: gem(3), area: a.area + 3 * Math.PI * 0.8 ** 2 }, { LEO: 15.718, GTO: 7.7 });
add('Saturn V', conv(LAB_PRESETS.sat5), { TLI: 43.5 });
add('Electron', conv(LAB_PRESETS.electron), { LEO: 0.3 });
const fmt = (x) => x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(2);
const name = { LEO: 'low orbit', GTO: 'transfer orbit', MARS: 'Mars', TLI: 'Moon' };
let html = '<div class="table-wrap"><table class="data"><thead><tr><th>Rocket</th><th>Destination</th><th class="n">Published</th><th class="n">This model</th><th class="n">Difference</th></tr></thead><tbody>';
const errs = [];
for (const r of rows) for (const k of Object.keys(r.pub)) { const d = (r.m[k] / r.pub[k] - 1) * 100; errs.push(Math.abs(d)); html += `<tr><td>${r.name}</td><td>${name[k]}</td><td class="n">${fmt(r.pub[k])} t</td><td class="n">${fmt(r.m[k])} t</td><td class="n">${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(0)}%</td></tr>`; }
html += '</tbody></table></div>';
const out = { html, mean: errs.reduce((x, y) => x + y) / errs.length, max: Math.max(...errs) };
fs.writeFileSync(require('path').join(__dirname, 'trust.json'), JSON.stringify(out));
console.log('trust.json: mean ' + out.mean.toFixed(1) + '%, max ' + out.max.toFixed(1) + '%');
