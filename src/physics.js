/* Rocket Atlas physics lab: a launch flown step by step, in the spirit of Orbital Breeze's
   Launch page (launch/js/ascent.js), extended to strap-on boosters and any number of stages.
   The first stage rises, tips over by a small kick and flies a gravity turn. Upper stages steer
   so they level off at 200 km just as they reach orbital speed. Whatever propellant is left then
   is delta-v for going further (transfer orbit, Moon, Mars). SI units. No DOM. */
(function (G) {
  'use strict';
  const MU = 3.986004418e14, RE = 6371e3, G0 = 9.80665;
  const SPIN = 408;                    // m/s eastward ground speed at Cape Canaveral, flying due east
  const ALT = 200e3, rT = RE + ALT;
  const VCIRC = Math.sqrt(MU / rT);
  const BEYOND = { LEO: 0, GTO: 2440, TLI: 3130, MARS: 3600 };   // delta-v past a 200 km parking orbit
  const P = { HELD: 0.015, CD: 0.5, HS: 7200, MAXQ: 60e3, DT: 0.5, SHAPE: 0.6 };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const air = (h) => (h > 150e3 ? 0 : 1.225 * Math.exp(-Math.max(h, 0) / P.HS));
  const mdotOf = (u) => u.thrustVac / (u.ispVac * G0);
  const thrustAt = (u, h) => u.thrustVac - (u.thrustVac - u.thrustSL) * Math.exp(-Math.max(h, 0) / P.HS);

  /* r: { stages:[{prop,dry,thrustSL,thrustVac,ispVac}], boosters:{n,prop,dry,thrustSL,thrustVac,ispVac,liquid}|null,
          throttle: core share while boosters burn, fairing: kg, area: m^2,
          landing: share of stage-1 propellant kept to land it, landingDry: kg of legs and fins } */
  /* Seconds until the first stage (and any boosters) burn out. */
  function firstBurn(r) {
    const s = r.stages[0], b = r.boosters && r.boosters.n > 0 ? r.boosters : null, thr = b ? (r.throttle ?? 1) : 1;
    const use = s.prop * (1 - P.HELD - (r.landing || 0));
    if (!b) return use / mdotOf(s);
    const tb = b.prop * (1 - (b.liquid ? P.HELD : 0)) / mdotOf(b), core = mdotOf(s) * thr * tb;
    return core >= use ? use / (mdotOf(s) * thr) : tb + (use - core) / mdotOf(s);
  }

  function fly(r, payload, kickDeg) {
    const st = r.stages.map((s, i) => ({ ...s, left: s.prop * (1 - P.HELD - (i === 0 ? (r.landing || 0) : 0)) }));
    const dead = (i) => r.stages[i].prop * (P.HELD + (i === 0 ? (r.landing || 0) : 0));   // propellant that rides along unburned
    const b = r.boosters && r.boosters.n > 0 ? { ...r.boosters } : null;
    if (b) b.left = b.prop * (1 - (b.liquid ? P.HELD : 0));
    const dryOf = (i) => st[i].dry + (i === 0 ? (r.landingDry || 0) : 0);
    let m = payload + (r.fairing || 0);
    st.forEach((s, i) => { m += dryOf(i) + s.prop; });
    if (b) m += b.n * (b.dry + b.prop);
    const thr0 = b ? (r.throttle ?? 1) : 1;
    const F0 = thrustAt(st[0], 0) * thr0 + (b ? b.n * thrustAt(b, 0) : 0);
    const out = { ok: false, twr: F0 / (m * G0), m0: m, F0, kick: kickDeg };
    if (out.twr <= 1.02) { out.why = 'pad'; return out; }

    // Pitch programme: tilt from vertical grows with the share of the first stage's delta-v already used,
    // reaching 'kickDeg' at first-stage burnout. Boosters make that share grow faster, so the turn keeps pace.
    const tilt = (Array.isArray(kickDeg) ? kickDeg[0] : kickDeg) * Math.PI / 180, shape = Array.isArray(kickDeg) ? kickDeg[1] : P.SHAPE;
    let dv1 = 0;
    {
      const s = st[0]; let mm = m, use = s.left;
      if (b) {
        const tb = b.left / mdotOf(b), core = Math.min(use, mdotOf(s) * thr0 * tb);
        const F = s.thrustVac * thr0 + b.n * b.thrustVac, md = mdotOf(s) * thr0 + b.n * mdotOf(b);
        const burnt = b.n * b.left + core;
        dv1 += (F / md) * Math.log(mm / (mm - burnt)); mm -= burnt + b.n * b.dry; use -= core;
      }
      if (use > 0) dv1 += s.ispVac * G0 * Math.log(mm / (mm - use));
    }
    let rr = RE, vr = 0, vt = SPIN, t = 0, k = 0, boost = !!b, fairing = r.fairing || 0;
    let phase = 'rise', kickedAt = 0, pitch = 0, spent = 0, drag = 0, maxQ = 0;
    const steps = []; out.steps = steps;
    for (let n = 0; n < 20000; n++) {
      const s = st[k], h = rr - RE;
      if (phase === 'rise' && h > 250) { phase = 'turn'; kickedAt = t; }
      if (fairing && h > 110e3) { m -= fairing; fairing = 0; }
      const thr = (k === 0 && boost) ? thr0 : 1;
      let md = 0, burn = P.DT;
      if (s.left > 0) { md += mdotOf(s) * thr; burn = Math.min(burn, s.left / (mdotOf(s) * thr)); }
      if (boost) { md += b.n * mdotOf(b); burn = Math.min(burn, b.left / mdotOf(b)); }
      if (md <= 0 || burn <= 1e-9) {
        if (boost && b.left <= 1e-6) { boost = false; m -= b.n * (b.dry + (b.prop - b.prop * (1 - (b.liquid ? P.HELD : 0)))); continue; }
        if (s.left <= 1e-6 && k < st.length - 1) { m -= dryOf(k) + dead(k); k++; if (k === 1) phase = 'guide'; continue; }
        out.why = 'short'; out.end = { h, v: Math.hypot(vr, vt), t }; return out;
      }
      if (k >= 1 || phase === 'guide') {
        // Upper-stage steering (as in Orbital Breeze): level off at 200 km just as orbital speed is reached
        const aT = (thrustAt(s, h) * thr) / m, go = VCIRC - vt;
        if (go <= 0) break;
        const ve = s.ispVac * G0;
        const tgo = Math.max(6, (m / mdotOf(s)) * (1 - Math.exp(-go / ve)) / Math.max(0.5, Math.cos(pitch)));
        const up = (6 * (rT - rr) - 4 * vr * tgo) / (tgo * tgo);
        pitch = Math.asin(clamp((up + MU / (rr * rr) - vt * vt / rr) / aT, -0.7, 0.92));
        burn = Math.min(burn, go / (aT * Math.cos(pitch)) + 1e-6);
        if (h < 40e3 && vr < 0) { out.why = 'fall'; return out; }
      }
      // RK4 over the step, mass falling as it goes
      const deriv = (y, mass) => {
        const [R, VR, VT] = y, hh = R - RE;
        const ar = VR, at = VT - SPIN * R / RE, va = Math.hypot(ar, at);
        const q = 0.5 * air(hh) * va * va, Dm = q * P.CD * r.area / mass;
        let T = 0;
        if (st[k].left > 0) T += thrustAt(st[k], hh) * thr;
        if (boost) T += b.n * thrustAt(b, hh);
        T /= mass;
        let ur = 1, ut = 0;
        if (k >= 1 || phase === 'guide') { ur = Math.sin(pitch); ut = Math.cos(pitch); }
        else if (phase === 'turn') { const th = tilt * Math.pow(clamp(spent / dv1, 0, 1), shape); ur = Math.cos(th); ut = Math.sin(th); }
        const g = MU / (R * R);
        return { d: [VR, VT * VT / R - g + T * ur - (va > 0 ? Dm * ar / va : 0), -VR * VT / R + T * ut - (va > 0 ? Dm * at / va : 0)], T, Dm, q };
      };
      const y0 = [rr, vr, vt], mm = m - md * burn / 2, me = m - md * burn;
      const k1 = deriv(y0, m), y1 = y0.map((x, i) => x + k1.d[i] * burn / 2);
      const k2 = deriv(y1, mm), y2 = y0.map((x, i) => x + k2.d[i] * burn / 2);
      const k3 = deriv(y2, mm), y3 = y0.map((x, i) => x + k3.d[i] * burn);
      const k4 = deriv(y3, me);
      [rr, vr, vt] = y0.map((x, i) => x + burn / 6 * (k1.d[i] + 2 * k2.d[i] + 2 * k3.d[i] + k4.d[i]));
      spent += k2.T * burn; drag += k2.Dm * burn; maxQ = Math.max(maxQ, k2.q);
      m = me; t += burn;
      if (s.left > 0) s.left -= mdotOf(s) * thr * burn;
      if (boost) b.left -= mdotOf(b) * burn;
      if (rr < RE - 1) { out.why = 'fall'; return out; }
      if (n % 8 === 0) steps.push({ t, h: rr - RE, v: Math.hypot(vr, vt), k, vr, boost, m });
    }
    if (k === 0 && phase !== 'guide') { out.why = 'short'; return out; }
    const h = rr - RE, v = Math.hypot(vr, vt);
    // still bound to a low orbit? its low point must clear the air
    const en = v * v / 2 - MU / rr, hm = rr * vt, a = -MU / (2 * en), e = Math.sqrt(Math.max(0, 1 + 2 * en * hm * hm / (MU * MU)));
    if (a * (1 - e) - RE < 120e3) { out.why = 'fall'; return out; }
    if (fairing) { m -= fairing; fairing = 0; }
    // Delta-v still in the tanks: the rest of this stage, then any stages above it
    let dv = 0, mass = m;
    const left = Math.max(0, st[k].left);
    dv += st[k].ispVac * G0 * Math.log(mass / (mass - left)); mass -= left;
    for (let j = k + 1; j < st.length; j++) {
      mass -= dryOf(j - 1) + dead(j - 1);
      const burnable = st[j].prop * (1 - P.HELD);
      dv += st[j].ispVac * G0 * Math.log(mass / (mass - burnable)); mass -= burnable;
    }
    const speed = VCIRC;
    return Object.assign(out, { ok: true, dvLeft: dv, t, h, spent, drag, gravity: spent - (speed - SPIN) - drag, maxQ, steps, stageAtOrbit: k });
  }

  // Pitch programmes to try: [tilt from vertical at first-stage burnout (deg), how early the turn comes]
  const KICKS = [];
  for (const tilt of [66, 74, 80, 85, 89]) for (const shape of [0.3, 0.45, 0.6, 0.8]) KICKS.push([tilt, shape]);
  const GUESS = { LEO: 0.03, GTO: 0.013, TLI: 0.01, MARS: 0.008 };

  /* Heaviest payload to a target. Each pitch programme is scored with one trial flight, then the
     payload is found by bisection for the three best. */
  function best(r, target, opts) {
    const need = BEYOND[target] || 0, o = opts || {};
    const m0 = fly(r, 0, [80, 0.45]).m0;
    const probe = o.guess || GUESS[target] * m0;
    const score = (f) => f.ok ? f.dvLeft - need : f.why === 'short' && f.end ? -(VCIRC - f.end.v) - 200 : -9e9;
    const ranked = (o.kicks || KICKS).map((k) => ({ k, s: score(fly(r, probe, k)) })).sort((a, b) => b.s - a.s).slice(0, o.keep || 3);
    let top = { payload: -1 };
    for (const { k } of ranked) {
      const okAt = (p) => { const f = fly(r, p, k); return f.ok && f.dvLeft >= need ? f : null; };
      let lo = -1, good = null;
      for (const f of [probe / m0, 0, 0.003, 0.008, 0.015, 0.025, 0.04, 0.06]) { const g = okAt(f * m0); if (g) { lo = f * m0; good = g; break; } }
      if (!good) continue;
      let hi = Math.max(lo * 1.3, lo + 500);
      while (hi < 5e6) { const g = okAt(hi); if (!g) break; lo = hi; good = g; hi *= 1.3; }
      for (let i = 0; i < (o.steps || 15); i++) { const mid = (lo + hi) / 2; const g = okAt(mid); if (g) { lo = mid; good = g; } else hi = mid; }
      if (lo > top.payload) top = { payload: lo, flight: good, kick: k };
    }
    if (top.payload < 0) { const f = fly(r, 0, [80, 0.45]); return { payload: 0, flight: f, kick: [80, 0.45] }; }
    return top;
  }

  const api = { G0, SPIN, VCIRC, BEYOND, P, fly, best, thrustAt, mdotOf, KICKS, firstBurn };
  if (typeof module !== 'undefined') module.exports = api; else G.RocketPhysics = api;
})(typeof window !== 'undefined' ? window : globalThis);
