{
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G0 = 9.80665;
const ORB_KEYS = ['LEO', 'SSO', 'GTO', 'GEO', 'TLI', 'MARS'];
const ORB_NAME = { LEO: 'Low orbit', SSO: 'Sun-synchronous', GTO: 'Transfer orbit', GEO: 'Geostationary', TLI: 'Toward the Moon', MARS: 'Toward Mars' };
const DEF = { falcon9: 'asds', falconheavy: 'exp', newglenn: '7x2', vulcan: 'vc4', atlas5: '551', delta4: 'heavy', ariane6: 'a64', ariane5: 'eca', h3: 'h22', h2a: '202', cz5: '5', cz3: '3b', cz10: '10b', zq3: 'reuse', soyuz2: '21b', proton: 'pmb', angara: 'a5', pslv: 'xl', electron: 'kick', neutron: 'ship', saturn5: 'apollo', sls: 'b1' };

/* Resolve shared drawings and give every config a link to its family */
for (const r of ROCKETS) for (const c of r.cfg) {
  if (typeof c.draw === 'string') c.draw = JSON.parse(JSON.stringify(SHAPES[c.draw]));
  const b = c.draw.boosters;
  if (b && b.n == null) b.n = c.b || 0;
  if (b && !b.n) delete c.draw.boosters;
  c.fam = r; c.est = c.est || [];
}
const FAM = Object.fromEntries(ROCKETS.map((r) => [r.id, r]));
const cfgOf = (r, id) => r.cfg.find((c) => c.id === id) || r.cfg.find((c) => c.id === DEF[r.id]) || r.cfg[r.cfg.length - 1];

/* ---------- state ---------- */
const store = { get(k, d) { try { const v = localStorage.getItem('rocketatlas.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('rocketatlas.' + k, JSON.stringify(v)); } catch (e) { /* storage may be unavailable */ } } };
const S = {
  view: 'lineup', sort: 'h', show: 'all', pick: 'falcon9', sel: {},
  cmp: ['saturn5', 'starship', 'sls', 'falconheavy'], orbit: 'GTO', hi: 'falconheavy',
  fam: 'atlas5', cfg: '551', units: store.get('units', 'metric'), lesson: -1
};
const cur = (r) => cfgOf(r, S.sel[r.id]);

/* ---------- units ---------- */
const us = () => S.units === 'us';
const trim = (x, d) => { const s = x.toFixed(d); return d ? s.replace(/\.?0+$/, '') : s; };
const comma = (x) => Math.round(x).toLocaleString('en-US');
const F = {
  len(m) { if (m == null) return '–'; return us() ? comma(m * 3.28084) + ' ft' : (m >= 100 ? trim(m, 1) : trim(m, 1)) + ' m'; },
  mass(t) { if (t == null) return 'not published'; if (us()) { const lb = t * 2204.62; return lb >= 1e6 ? trim(lb / 1e6, 2) + ' million lb' : comma(lb) + ' lb'; } return t >= 100 ? comma(t) + ' t' : trim(t, 1) + ' t'; },
  pay(t) { if (t == null) return '–'; if (us()) { const lb = t * 2204.62; return comma(lb >= 1000 ? Math.round(lb / 10) * 10 : lb) + ' lb'; } if (t < 1) return comma(t * 1000) + ' kg'; return (t >= 100 ? comma(t) : t >= 10 ? trim(t, 1) : trim(t, 2)) + ' t'; },
  thrust(kN) { if (kN == null) return 'not published'; if (us()) { const l = kN * 224.809; return l >= 1e6 ? trim(l / 1e6, 2) + ' million lbf' : comma(Math.round(l / 1000) * 1000) + ' lbf'; } return kN >= 10000 ? trim(kN / 1000, 1) + ' MN' : comma(kN) + ' kN'; },
  pct(x) { return (x * 100).toFixed(x < 0.1 ? 1 : 0) + '%'; },
  twr(x) { return x == null ? '–' : x.toFixed(2) + '×'; }
};
const twrOf = (c) => (c.mass && c.thrust && !c.noTwr ? c.thrust / (c.mass * G0) : null);
// why a figure is missing: a reason from the data if there is one, else an honest generic one
const SHORT = {
  'never flown to transfer orbit: it was built for the Moon': 'Moon only',
  'flown once, to put Skylab into low orbit': 'Low orbit only',
  'the orbiter never left low orbit; probes went further on their own upper stages, and none to the Moon': 'Low orbit only',
  'flew only twice, both times aiming for low orbit': 'Low orbit only',
  'not offered: SLS flies to the Moon and deep space': 'Not offered',
  'reaching the Moon needs refuelling in orbit first, so there is no single-launch figure': 'Needs refuelling',
  'the mass estimate assumes it, so it would only repeat the guess': 'Assumed in estimate',
  'used only to launch Starliner to the space station': 'Starliner only',
  'this version flies straight to geostationary orbit': 'Geostationary only',
  'needs the liftoff mass': 'No mass figure',
  'needs the liftoff thrust': 'No thrust figure',
  'dropped before it flew': 'Never flew',
  'not worked out': 'Not worked out'
};
function whyShort(c, f) {
  const w = why(c, f);
  if (SHORT[w]) return SHORT[w];
  if (/^not released/.test(w)) return 'Not released';
  return 'Not published';
}
const naCell = (c, f) => `<span title="${esc(why(c, f))}">– ${esc(whyShort(c, f))}</span>`;
function why(c, f) {
  if (c.why && c.why[f]) return c.why[f];
  if (f === 'share') return c.pay.LEO == null ? why(c, 'LEO') : why(c, 'twr');
  if (f === 'twr') return c.mass == null ? 'needs the liftoff mass' : c.thrust == null ? 'needs the liftoff thrust' : 'not worked out';
  if (c.gone) return 'dropped before it flew';
  if (c.dev) return 'not released yet';
  if (f === 'mass' || f === 'thrust' || f === 'h') return 'not published';
  return 'no figure published for this version';
}
const est = (c, f) => (c.est.includes(f) ? '≈ ' : '');
const statusLabel = { active: 'Flying', paused: 'Paused', retiring: 'Retiring', retired: 'Retired', dev: 'In development' };
const pill = (r) => `<span class="status st-${r.st}"><i></i>${statusLabel[r.st]}</span>`;
const propChip = (k) => `<i class="${PROP[k] ? PROP[k].css : ''}" style="${PROP[k] ? '' : 'background:var(--capsule);border:1.5px solid var(--fair-edge)'}"></i>`;

/* ---------- drawing a rocket ---------- */
const KCOL = { k: 'var(--pk)', h: 'var(--ph)', m: 'var(--pm)', s: 'var(--ps)', y: 'var(--py)', x: 'var(--struct)', f: 'var(--fair)', c: 'var(--capsule)', t: 'var(--ink2)' };
function widthOf(draw) {
  let w = Math.max(...draw.segs.map((s) => Math.max(s[1], s[3] || 0)));
  const b = draw.boosters;
  if (b && b.n && b.layout !== 'front') w = Math.max(w, draw.segs[0][1] + 2 * b.d);
  if (draw.pods) w = Math.max(w, draw.segs[0][1] + 2 * draw.pods.d);
  if (draw.orbiter) w += 7.5 + 5.5;
  return w;
}
/* SVG for one rocket: x is the centre line, y0 the ground (px), k pixels per metre. */
function rocketSVG(c, x, y0, k, o = {}) {
  const d = c.draw, dev = c.dev, out = [];
  const Y = (z) => y0 - z * k;
  const dash = dev ? ' stroke-dasharray="4 3"' : '';
  const op = dev ? ' fill-opacity="0.55"' : '';
  const edge = 'var(--ink)';
  const sw = Math.max(0.6, Math.min(1.3, k * 0.25));
  const shapePath = (z, l, d1, d2, nose, cx) => {
    const a = (d1 / 2) * k, b = (d2 / 2) * k, yb = Y(z), yt = Y(z + l);
    if (nose) { const ym = yb - (yb - yt) * 0.15; return `M${cx - a},${yb} L${cx - a},${ym} Q${cx - a},${yt + (yb - yt) * 0.25} ${cx - b},${yt} L${cx + b},${yt} Q${cx + a},${yt + (yb - yt) * 0.25} ${cx + a},${ym} L${cx + a},${yb} Z`; }
    return `M${cx - a},${yb} L${cx - b},${yt} L${cx + b},${yt} L${cx + a},${yb} Z`;
  };
  const seg = (z, l, d1, d2, kind, nose, cx) => {
    const p = shapePath(z, l, d1, d2, nose, cx);
    const stroke = kind === 'f' || kind === 'c' ? 'var(--fair-edge)' : 'none';
    out.push(`<path d="${p}" fill="${KCOL[kind]}"${op} stroke="${dev ? edge : stroke}" stroke-width="${dev ? 1.2 : sw}"${dash}/>`);
  };
  const bells = (cx, z, dd) => {
    const h = Math.min(2.6, Math.max(0.5, dd * 0.55)) * k, w1 = dd * 0.32 * k, w2 = dd * 0.44 * k, yb = Y(z);
    if (h < 1.2) return;
    out.push(`<path d="M${cx - w1},${yb - h * 0.15} L${cx - w2},${yb + h * 0.85} L${cx + w2},${yb + h * 0.85} L${cx + w1},${yb - h * 0.15} Z" fill="var(--ink)" opacity="0.85"/>`);
  };
  const stick = (cx, b, ring) => {           // one booster at centre cx
    const l = b.l, dd = b.d, z = b.z || 0;
    const noseL = b.nose === 'ogive' ? Math.min(5, dd * 1.3) : b.nose === 'cone' ? Math.min(4, dd * 1.25) : 0;
    if (b.nose === 'taper') {
      const p = `M${cx - dd / 2 * k},${Y(z)} L${cx - dd * 0.18 * k},${Y(z + l)} L${cx + dd * 0.18 * k},${Y(z + l)} L${cx + dd / 2 * k},${Y(z)} Z`;
      out.push(`<path d="${p}" fill="${KCOL[b.k]}"${op}${ring ? ' opacity="0.78"' : ''}/>`);
    } else {
      seg(z, l - noseL, dd, dd, b.k, false, cx);
      if (noseL) seg(z + l - noseL, noseL, dd, b.nose === 'ogive' ? 0.3 : 0.15, b.k === 'h' || b.k === 'k' || b.k === 'm' ? b.k : 's', b.nose === 'ogive', cx);
      if (ring) out.push(`<path d="M${cx - dd / 2 * k},${Y(z)} h${dd * k} v${-l * k} h${-dd * k} Z" fill="var(--panel)" opacity="0.28"/>`);
    }
    bells(cx, z, dd);
    if (b.legs) legs(cx, z, l, dd);
  };
  const legs = (cx, z, l, dd) => {
    const w = Math.max(1, 0.22 * k), h = Math.min(l * 0.22, 9) * k;
    out.push(`<rect x="${cx - dd / 2 * k - w * 0.4}" y="${Y(z) - h}" width="${w}" height="${h}" fill="var(--ink)" opacity="0.8"/><rect x="${cx + dd / 2 * k - w * 0.6}" y="${Y(z) - h}" width="${w}" height="${h}" fill="var(--ink)" opacity="0.8"/>`);
  };
  const core0 = d.segs[0][1];
  const place = (n, bd) => {                // [dx, ring] for n strap-ons around a core
    const off = (core0 + bd) / 2, list = [];
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, ring = Math.floor(i / 2);
      if (ring === 0) list.push([side * off, 0]);
      else if (ring === 1) list.push([side * off * 0.5, 1]);
    }
    return list;
  };
  // strap-ons and pods behind the core
  const b = d.boosters, pods = d.pods;
  if (pods) for (const [dx, ring] of place(Math.min(pods.n, 4), pods.d)) if (ring) stick(x + dx * k, { ...pods, nose: 'flat' }, 1);
  if (b && b.n && b.layout !== 'front') for (const [dx, ring] of place(b.n, b.d)) if (ring) stick(x + dx * k, b, 1);
  // the core stack
  let z = d.z0 || 0;
  d.segs.forEach((s, i) => {
    const [l, d1, kind, d2, shape] = s;
    const last = i === d.segs.length - 1;
    if (kind === 'f' && last && !d2) { seg(z, l * 0.55, d1, d1, 'f', false, x); seg(z + l * 0.55, l * 0.45, d1, 0.4, 'f', true, x); }
    else if (kind === 't') { out.push(`<rect x="${x - Math.max(0.8, d1 * k / 2)}" y="${Y(z + l)}" width="${Math.max(1.6, d1 * k)}" height="${l * k}" fill="var(--ink2)"/>`); }
    else seg(z, l, d1, d2 == null ? d1 : d2, kind, shape === 'n', x);
    if (i > 0 && kind !== 't' && kind !== 'f' && d.segs[i - 1][2] !== 'x' && kind !== 'x') out.push(`<line x1="${x - (d1 / 2) * k}" x2="${x + (d1 / 2) * k}" y1="${Y(z)}" y2="${Y(z)}" stroke="var(--panel)" stroke-width="${Math.max(0.8, k * 0.18)}" opacity="0.9"/>`);
    z += l;
  });
  if (!(d.z0 > 0)) bells(x, 0, core0);
  if (d.legs) legs(x, 0, d.segs[0][0], core0);
  if (pods) for (const [dx, ring] of place(Math.min(pods.n, 4), pods.d)) if (!ring) stick(x + dx * k, { ...pods, nose: 'flat' }, 0);
  if (b && b.n && b.layout !== 'front') for (const [dx, ring] of place(b.n, b.d)) if (!ring) stick(x + dx * k, b, 0);
  if (b && b.n && b.layout === 'front') stick(x, b, 0);
  if (d.orbiter) {
    const ob = d.orbiter, xl = x + (core0 / 2 + 0.3) * k, w = 5.3 * k, zb = ob.z, zt = ob.z + ob.l;
    const p = `M${xl},${Y(zb)} L${xl},${Y(zt - 3)} Q${xl},${Y(zt)} ${xl + w * 0.55},${Y(zt)} Q${xl + w},${Y(zt - 0.5)} ${xl + w},${Y(zt - 4)} L${xl + w},${Y(zb)} Z`;
    out.push(`<path d="M${xl + w},${Y(zb + 1.5)} L${xl + w + 7 * k},${Y(zb + 0.2)} L${xl + w + 7 * k},${Y(zb + 3.5)} L${xl + w},${Y(zb + 12)} Z" fill="var(--fair)" stroke="var(--fair-edge)" stroke-width="${sw}"/>`);
    out.push(`<path d="${p}" fill="var(--fair)" stroke="var(--fair-edge)" stroke-width="${sw}"/>`);
    out.push(`<rect x="${xl}" y="${Y(zt - 1)}" width="${w * 0.22}" height="${(ob.l - 2) * k}" fill="var(--ink)" opacity="0.75"/>`);
    for (const f of [0.25, 0.5, 0.75]) out.push(`<path d="M${xl + w * f - 0.7 * k},${Y(zb)} L${xl + w * f - 1.1 * k},${Y(zb - 2.2)} L${xl + w * f + 1.1 * k},${Y(zb - 2.2)} L${xl + w * f + 0.7 * k},${Y(zb)} Z" fill="var(--ink)" opacity="0.85"/>`);
  }
  if (o.mark) out.push(`<circle cx="${x}" cy="${y0 + 9}" r="5" fill="var(--burn)" stroke="var(--panel)" stroke-width="2"/>`);
  return out.join('');
}
/* A small view from above: core and strap-ons, to count them at a glance */
function topView(c, size) {
  const d = c.draw, core = d.segs[0][1], b = d.boosters, pods = d.pods;
  const n = b && b.n ? b.n : pods ? pods.n : 0, bd = b && b.n ? b.d : pods ? pods.d : 0;
  const span = core + 2 * bd + 1, k = (size - 6) / span, cx = size / 2;
  let s = `<circle cx="${cx}" cy="${cx}" r="${core / 2 * k}" fill="${KCOL[d.segs[0][2]]}" stroke="var(--panel)" stroke-width="1.5"/>`;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = (core + bd) / 2 * k; s += `<circle cx="${cx + Math.cos(a) * r}" cy="${cx + Math.sin(a) * r}" r="${bd / 2 * k}" fill="${KCOL[(b && b.n ? b : pods).k]}" stroke="var(--panel)" stroke-width="1.5"/>`; }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Seen from above: ${n} strap-on ${n === 1 ? 'booster' : 'boosters'}">${s}</svg>`;
}

/* ---------- tooltip ---------- */
const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; document.body.appendChild(tip);
function showTip(html, ev) { tip.innerHTML = html; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let x = ev.clientX + 14, y = ev.clientY + 14; if (x + w > innerWidth - 8) x = ev.clientX - w - 14; if (y + h > innerHeight - 8) y = ev.clientY - h - 14; tip.style.position = 'fixed'; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
const hideTip = () => { tip.hidden = true; };

/* ---------- views ---------- */
const VIEWS = ['lineup', 'compare', 'orbits', 'configure', 'lab'];
function go(view) { if (location.hash !== '#' + view) location.hash = view; else route(); }
function route() {
  const v = location.hash.slice(1);
  S.view = VIEWS.includes(v) ? v : 'lineup';
  for (const id of VIEWS) $('#v-' + id).hidden = id !== S.view;
  for (const a of $$('.views a')) a.setAttribute('aria-current', a.getAttribute('href') === '#' + S.view ? 'page' : 'false');
  render();
}
function render() { ({ lineup: renderLineup, compare: renderCompare, orbits: renderOrbits, configure: renderConfigure, lab: renderLab })[S.view](); renderBrief(); }

/* ---------- Lineup ---------- */
function shown() {
  let list = ROCKETS.filter((r) => S.show === 'all' || (S.show === 'active' ? ['active', 'paused', 'retiring'].includes(r.st) : r.st === S.show));
  const key = { h: (r) => -cur(r).h, thrust: (r) => -(cur(r).thrust || 0), leo: (r) => -(cur(r).pay.LEO || 0), first: (r) => r.first }[S.sort];
  return list.sort((a, b) => key(a) - key(b));
}
function renderLineup() {
  const list = shown();
  for (const b of $$('#lu-show button')) { b.setAttribute('aria-pressed', b.dataset.v === S.show); const n = ROCKETS.filter((r) => b.dataset.v === 'all' || (b.dataset.v === 'active' ? ['active', 'paused', 'retiring'].includes(r.st) : r.st === b.dataset.v)).length; const ct = b.querySelector('.ct'); if (ct) ct.textContent = n; }
  $('#lu-sort').value = S.sort;
  const box = $('#lu-scroll'), axis = $('#lu-axis');
  const H = box.clientHeight || 460, top = 26, bottom = 64, plotH = H - top - bottom;
  const maxH = Math.max(125, ...list.map((r) => cur(r).h));
  const k = plotH / maxH, y0 = top + plotH;
  let x = 18, items = [];
  for (const r of list) { const c = cur(r), w = widthOf(c.draw) * k; const slot = Math.max(w + 14, 50); items.push({ r, c, x: x + slot / 2, slot, w }); x += slot; }
  let personX = x + 40; x += 80; // a person, drawn to the same scale, after the last rocket
  const W = Math.max(x + 18, box.clientWidth);
  if (W > x + 18) { const pad = (W - x - 18) / 2; items.forEach((it) => { it.x += pad; }); personX += pad; }
  const grid = [];
  for (let m = 0; m <= maxH; m += 25) grid.push(`<line x1="0" x2="${W}" y1="${y0 - m * k}" y2="${y0 - m * k}" stroke="var(--line)" stroke-width="1" ${m ? 'stroke-dasharray="2 5"' : ''}/>`);
  const labels = items.map((it, i) => {
    const row = i % 2, ly = y0 + 22 + row * 22, sel = it.r.id === S.pick;
    return `<line x1="${it.x}" x2="${it.x}" y1="${y0 + 4}" y2="${ly - 13}" stroke="var(--line)"/>` +
      `<text x="${it.x}" y="${ly}" text-anchor="middle" font-size="13" font-weight="${sel ? 500 : 400}" fill="${sel ? 'var(--ink)' : 'var(--ink2)'}">${esc(it.r.name)}</text>`;
  }).join('');
  const rockets = items.map((it) => `<g class="rk" data-id="${it.r.id}" tabindex="0" role="button" aria-label="${esc(it.r.name)}, ${esc(F.len(it.c.h))} tall">` +
    `<rect class="hit" x="${it.x - it.slot / 2}" y="${top - 10}" width="${it.slot}" height="${plotH + 60}" fill="transparent"/>` +
    // the selection outline hugs the rocket itself, from its tip to just below the ground line
    (it.r.id === S.pick ? (() => { const bw = Math.max(it.w + 14, 24), ty = y0 - it.c.h * k - 8; return `<rect x="${it.x - bw / 2}" y="${ty}" width="${bw}" height="${y0 + 14 - ty}" fill="none" rx="0" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 4" pointer-events="none"/>`; })() : '') +
    rocketSVG(it.c, it.x, y0, k, { mark: it.r.id === S.pick }) + '</g>').join('');
  const ph = 1.8 * k, hr = Math.max(ph * 0.12, 0.9);
  const person = `<g aria-label="A person, ${us() ? '6 ft' : '1.8 m'} tall"><circle cx="${personX}" cy="${y0 - ph + hr}" r="${hr}" fill="var(--ink)"/><line x1="${personX}" x2="${personX}" y1="${y0 - ph + 2 * hr}" y2="${y0}" stroke="var(--ink)" stroke-width="${Math.max(ph * 0.14, 1.2)}" stroke-linecap="round"/></g>` +
    `<line x1="${personX}" x2="${personX}" y1="${y0 + 4}" y2="${y0 + 9}" stroke="var(--line)"/><text x="${personX}" y="${y0 + 22}" text-anchor="middle" font-size="13" fill="var(--ink2)">A person</text><text x="${personX}" y="${y0 + 38}" text-anchor="middle" font-size="12" fill="var(--ink2)">${us() ? '6 ft' : '1.8 m'}</text>`;
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Rockets drawn to scale, with a person for size">${grid.join('')}<line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="var(--ink3)" stroke-width="1.5"/>${rockets}${labels}${person}</svg>`;
  // the fixed ruler on the left
  let ax = '';
  for (let m = 0; m <= maxH; m += 25) ax += `<text x="38" y="${y0 - m * k + 4}" text-anchor="end" font-size="12" fill="var(--ink2)">${us() ? comma(m * 3.28084) : m}</text>`;
  ax += `<text x="38" y="${top - 8}" text-anchor="end" font-size="12" font-weight="500" fill="var(--ink2)">${us() ? 'ft' : 'm'}</text>`;
  axis.innerHTML = `<svg width="44" height="${H}" aria-hidden="true">${ax}</svg>`;
  $('#lu-hint').hidden = W <= box.clientWidth + 4;
  for (const g of $$('.rk', box)) {
    const r = FAM[g.dataset.id], c = cur(r);
    g.addEventListener('click', () => { S.pick = r.id; renderLineup(); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.pick = r.id; renderLineup(); $(`.rk[data-id="${r.id}"]`)?.focus(); } });
    g.addEventListener('mousemove', (e) => showTip(`<b>${esc(r.name)}</b>${esc(r.cfg.length > 1 ? c.name : r.maker)}<br>${esc(F.len(c.h))} tall<br>${esc(F.thrust(c.thrust))} at liftoff<br>${c.pay.LEO ? 'Low orbit: ' + esc(F.pay(c.pay.LEO)) : c.pay.GTO ? 'Transfer orbit: ' + esc(F.pay(c.pay.GTO)) : ''}`, e));
    g.addEventListener('mouseleave', hideTip);
  }
  renderDetail();
}
const ALLC = () => ROCKETS.map(cur);
const shortName = (r, x) => (x.name.startsWith(r.name + ' ') ? x.name.slice(r.name.length + 1) : x.name);
function versionPicker(r, c, id) {
  if (r.cfg.length > 7) return `<select class="vpick" id="${id}" aria-label="Version of ${esc(r.name)}">${r.cfg.map((x) => `<option value="${x.id}"${x === c ? ' selected' : ''}>${esc(shortName(r, x))}</option>`).join('')}</select>`;
  return `<div class="seg vpick" role="group" aria-label="Version of ${esc(r.name)}">${r.cfg.map((x) => `<button data-v="${x.id}" aria-pressed="${x === c}">${esc(shortName(r, x))}</button>`).join('')}</div>`;
}
function bindVersionPicker(el, set) {
  const p = $('.vpick', el);
  if (!p) return;
  if (p.tagName === 'SELECT') p.addEventListener('change', () => set(p.value));
  else for (const b of $$('button', p)) b.addEventListener('click', () => set(b.dataset.v));
}
function rankOf(val, key) { const vals = ALLC().map(key).filter((v) => v != null).sort((a, b) => b - a); return vals.indexOf(val) + 1; }
const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function fact(label, val, txt, key, small) {
  const vals = ALLC().map(key).filter((v) => v != null), max = Math.max(...vals);
  const pct = val != null && max ? Math.max(2, (val / max) * 100) : 0;
  if (val == null) return `<div class="fact"><span>${label}</span><b class="na">${small || '– Not published'}</b></div>`;
  return `<div class="fact"><span>${label}</span><b>${txt}</b><div class="meter"><i style="width:${pct}%"></i></div><small>${esc(ordinal(rankOf(val, key)))} of ${vals.length}</small></div>`;
}
function renderDetail() {
  const r = FAM[S.pick], c = cur(r), el = $('#lu-detail');
  const t = twrOf(c), inCmp = S.cmp.some((e) => parsePick(e).c === c);
  const cfgChips = r.cfg.length > 1 ? `<div class="cbar2 group">${versionPicker(r, c, 'd-ver')}</div>` : '';
  el.innerHTML = `<div class="panel detail">
      <h2>${esc(r.name)}</h2>
      <div class="meta"><span class="status st-${r.st}"><i></i>${esc(r.stx)}</span><span class="mk">${esc(r.maker)}, ${esc(r.country)}</span></div>
      <p class="blurb">${esc(r.blurb)}</p>
      <ul class="stages">${r.stages.map((s) => `<li>${propChip(s[2])}<span><b>${esc(s[0])}</b>: ${esc(s[1])}${PROP[s[2]] ? ', ' + PROP[s[2]].name.toLowerCase() : ''}</span></li>`).join('')}</ul>
      ${cfgChips}
      <div class="row-acts"><button id="d-cmp">${inCmp ? 'In the comparison' : 'Add to Compare'}</button>${r.cfg.length > 1 ? '<button id="d-cfg">Open in Configure</button>' : ''}<button id="d-orb" class="quiet">Payload by orbit</button></div>
    </div>
    <div class="panel">
      <div class="facts">
        ${fact('Height', c.h, est(c, 'h') + F.len(c.h), (x) => x.h)}
        ${fact('Liftoff mass', c.mass, c.mass == null ? '–' : est(c, 'mass') + F.mass(c.mass), (x) => x.mass, naCell(c, 'mass'))}
        ${fact('Liftoff thrust', c.thrust, c.thrust == null ? '–' : est(c, 'thrust') + F.thrust(c.thrust), (x) => x.thrust, naCell(c, 'thrust'))}
        ${fact('Thrust ÷ weight', t, F.twr(t), twrOf, naCell(c, 'twr'))}
        ${fact('To low orbit', c.pay.LEO ?? null, F.pay(c.pay.LEO), (x) => x.pay.LEO ?? null, naCell(c, 'LEO'))}
        ${fact('To transfer orbit', c.pay.GTO ?? null, F.pay(c.pay.GTO), (x) => x.pay.GTO ?? null, naCell(c, 'GTO'))}
        ${fact('Toward the Moon', c.pay.TLI ?? null, F.pay(c.pay.TLI), (x) => x.pay.TLI ?? null, naCell(c, 'TLI'))}
        <div class="fact wide"><span>Flights</span><b>${esc(r.flights)}</b></div>
        <div class="fact wide"><span>Reuse</span><b>${esc(r.reuse)}</b></div>
      </div>
      ${(r.cfg.length === 1 && c.note) || c.est.length ? `<p class="note">${r.cfg.length === 1 ? esc(c.note || '') : ''} ${c.est.length ? '≈ worked out from published parts, not published itself.' : ''}</p>` : ''}
    </div>`;
  bindVersionPicker(el, (id) => { S.sel[r.id] = id; renderLineup(); });
  $('#d-cmp', el).addEventListener('click', () => { if (!inCmp) { S.cmp = [...S.cmp.map((e) => pin(parsePick(e))).slice(-3), r.id + ':' + c.id]; } go('compare'); });
  $('#d-cfg', el)?.addEventListener('click', () => { S.fam = r.id; S.cfg = c.id; go('configure'); });
  $('#d-orb', el).addEventListener('click', () => { S.hi = r.id; S.orbit = c.pay.LEO ? 'LEO' : Object.keys(c.pay)[0] || 'LEO'; go('orbits'); });
}

/* ---------- Compare ---------- */
const parsePick = (e) => { const [f, id] = e.split(':'); const r = FAM[f]; return { r, c: id ? cfgOf(r, id) : cur(r) }; };
const pin = (p) => p.r.id + ':' + p.c.id; // a pick with its version fixed, so it no longer follows the Lineup's choice
const vname = (p) => (p.c.name.startsWith(p.r.name + ' ') ? p.c.name.slice(p.r.name.length + 1) : p.c.name); // the version without the family name
function renderCompare() {
  const picks = S.cmp.map(parsePick);
  const pk = $('#cmp-picks');
  // the add list offers new rockets and, for a rocket already here, each of its versions not yet shown
  const used = new Set(picks.map((p) => p.c));
  const more = ROCKETS.filter((r) => picks.some((p) => p.r === r) && r.cfg.some((c) => !used.has(c)));
  const others = ROCKETS.filter((r) => !picks.some((p) => p.r === r)).map((r) => `<option value="${r.id}:${cur(r).id}">${esc(r.name)}</option>`).join('');
  const addOpts = more.length
    ? more.map((r) => `<optgroup label="More ${esc(r.name)} versions">${r.cfg.filter((c) => !used.has(c)).map((c) => `<option value="${r.id}:${c.id}">${esc(c.name)}</option>`).join('')}</optgroup>`).join('') + `<optgroup label="Other rockets">${others}</optgroup>`
    : others;
  pk.innerHTML = picks.map((p, i) => `<div class="pick"><b>${esc(p.r.name)}</b>${p.r.cfg.length > 1 ? `<select data-i="${i}" aria-label="Version of ${esc(p.r.name)}">${p.r.cfg.map((c) => `<option value="${c.id}" ${c === p.c ? 'selected' : ''}>${esc(shortName(p.r, c))}</option>`).join('')}</select>` : '<span></span>'}<button class="icon" data-rm="${i}" title="Remove" aria-label="Remove ${esc(p.r.name)}${p.r.cfg.length > 1 ? ' ' + esc(vname(p)) : ''}" ${picks.length <= 2 ? 'disabled' : ''}>✕</button></div>`).join('') +
    `<div class="pick add"><b>Add</b>${picks.length < 4 ? `<select id="cmp-add" aria-label="Add a rocket"><option value="">${more.length ? 'A rocket or version' : 'A rocket'}</option>${addOpts}</select>` : '<span class="one">Four at most</span>'}<span></span></div>`;
  for (const s of $$('select[data-i]', pk)) s.addEventListener('change', () => { S.cmp = picks.map(pin); S.cmp[+s.dataset.i] = picks[+s.dataset.i].r.id + ':' + s.value; renderCompare(); });
  for (const b of $$('[data-rm]', pk)) b.addEventListener('click', () => { S.cmp.splice(+b.dataset.rm, 1); renderCompare(); });
  $('#cmp-add', pk)?.addEventListener('change', (e) => { if (e.target.value) { S.cmp = [...picks.map(pin), e.target.value]; renderCompare(); } });
  drawCompare(picks);
  // the table
  const n = picks.length;
  const rows = [
    ['Height', (p) => p.c.h, (p) => est(p.c, 'h') + F.len(p.c.h), '', 'h'],
    ['Liftoff mass', (p) => p.c.mass, (p) => est(p.c, 'mass') + F.mass(p.c.mass), '', 'mass'],
    ['Liftoff thrust', (p) => p.c.thrust, (p) => est(p.c, 'thrust') + F.thrust(p.c.thrust), '', 'thrust'],
    ['Thrust ÷ weight at liftoff', (p) => twrOf(p.c), (p) => F.twr(twrOf(p.c)), 'Above 1 or it cannot leave the pad', 'twr'],
    ['To low orbit', (p) => p.c.pay.LEO ?? null, (p) => F.pay(p.c.pay.LEO), '', 'LEO'],
    ['To transfer orbit', (p) => p.c.pay.GTO ?? null, (p) => F.pay(p.c.pay.GTO), '', 'GTO'],
    ['Toward the Moon', (p) => p.c.pay.TLI ?? null, (p) => F.pay(p.c.pay.TLI), '', 'TLI'],
    ['Share of liftoff mass reaching low orbit', (p) => (p.c.pay.LEO && p.c.mass ? p.c.pay.LEO / p.c.mass : null), (p) => (est(p.c, 'mass') ? '≈ ' : '') + F.pct(p.c.pay.LEO / p.c.mass), 'The rest is propellant and structure', 'share']
  ];
  const head = `<div class="crow" style="--n:${n}"><span></span>${picks.map((p) => `<span class="chead">${esc(p.r.name)}${p.r.cfg.length > 1 ? `<small>${esc(vname(p))}</small>` : ''}</span>`).join('')}</div>`;
  const body = rows.map(([label, val, txt, hint, f]) => {
    const vals = picks.map(val), max = Math.max(...vals.filter((v) => v != null));
    return `<div class="crow" style="--n:${n}"><span>${label}${hint ? `<small class="note" style="display:block;font-weight:500">${hint}</small>` : ''}</span>${picks.map((p, i) => { const v = vals[i]; return `<div class="cell ${v != null && v === max ? 'top' : ''}">${v == null ? `<b class="na">${naCell(p.c, f)}</b>` : `<b>${esc(txt(p))}</b>`}<div class="meter"><i style="width:${v != null && max > 0 ? Math.max(2, v / max * 100) : 0}%"></i></div></div>`; }).join('')}</div>`;
  }).join('');
  const kinds = `<div class="crow" style="--n:${n}"><span>What it burns</span>${picks.map((p) => `<div class="cell legend" style="flex-direction:column;align-items:flex-start;gap:2px">${[...new Set(p.r.stages.map((s) => s[2]).filter((k) => PROP[k]))].map((k) => `<span>${propChip(k)}${PROP[k].name}</span>`).join('')}</div>`).join('')}</div>`;
  const misc = `<div class="crow" style="--n:${n}"><span>Stages</span>${picks.map((p) => `<div class="cell"><b>${p.c.stages}</b><small>${p.c.b ? p.c.b + ' strap-on boosters' : p.c.cores ? p.c.cores + ' cores side by side' : p.c.draw.boosters ? (p.c.draw.boosters.d >= p.c.draw.segs[0][1] * 0.9 ? p.c.draw.boosters.n + ' side cores' : p.c.draw.boosters.n + ' strap-ons') : 'no boosters'}</small></div>`).join('')}</div>` +
    `<div class="crow" style="--n:${n}"><span>Reuse</span>${picks.map((p) => `<div class="cell"><small style="font-size:14px;color:var(--ink)">${esc(p.r.reuse)}</small></div>`).join('')}</div>` +
    `<div class="crow" style="--n:${n}"><span>Status</span>${picks.map((p) => `<div class="cell">${pill(p.r)}<small>${esc(p.r.flights)}</small></div>`).join('')}</div>`;
  $('#cmp-table').innerHTML = head + body + kinds + misc;
  $('#cmp-table').style.setProperty('--n', n);
  $('#cmp-insights').innerHTML = insights(picks).map((s) => `<li>${s}</li>`).join('');
}
function drawCompare(picks) {
  const box = $('#cmp-fig'), W = box.clientWidth || 600, H = box.clientHeight || 360;
  const twin = (p) => picks.filter((q) => q.r === p.r).length > 1; // two versions of one rocket: label each with its version
  const top = 18, bottom = picks.some(twin) ? 66 : 50, plotH = H - top - bottom;
  const maxH = Math.max(...picks.map((p) => p.c.h)) * 1.04, totalW = picks.reduce((a, p) => a + widthOf(p.c.draw), 0);
  const k = Math.min(plotH / maxH, (W * 0.8) / (totalW + picks.length * 4)), y0 = top + plotH;
  const colW = W / picks.length;
  let s = '';
  for (let m = 0; m <= maxH; m += 25) s += `<line x1="0" x2="${W}" y1="${y0 - m * k}" y2="${y0 - m * k}" stroke="var(--line)" ${m ? 'stroke-dasharray="2 5"' : ''}/><text x="4" y="${y0 - m * k - 4}" font-size="12" fill="var(--ink3)">${us() ? comma(m * 3.28084) + ' ft' : m + ' m'}</text>`;
  const fs = colW < 110 ? 12 : 14;
  const clip = (t) => { const n = Math.max(6, Math.floor((colW - 8) / 7)); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  picks.forEach((p, i) => {
    const x = colW * (i + 0.5), v = twin(p);
    s += rocketSVG(p.c, x, y0, k) + `<text x="${x}" y="${y0 + 22}" text-anchor="middle" font-size="${fs}" font-weight="500" fill="var(--ink)">${esc(p.r.name)}</text>` +
      (v ? `<text x="${x}" y="${y0 + 40}" text-anchor="middle" font-size="12.5" font-weight="500" fill="var(--ink2)">${esc(clip(vname(p)))}</text>` : '') +
      `<text x="${x}" y="${y0 + (v ? 57 : 40)}" text-anchor="middle" font-size="12.5" fill="var(--ink2)">${esc(F.len(p.c.h))}</text>`;
  });
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="The rockets side by side, to scale"><line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="var(--ink3)" stroke-width="1.5"/>${s}</svg>`;
}
function insights(picks) {
  const twin = (r) => picks.filter((q) => q.r === r).length > 1;
  const name = (p) => (!twin(p.r) ? `<b>${esc(p.r.name)}</b>` : p.c.name.startsWith(p.r.name + ' ') ? `<b>${esc(p.c.name)}</b>` : `<b>${esc(p.r.name)}</b> (${esc(p.c.name)})`);
  const out = [], ver = [];
  // versions of one rocket side by side: what the bigger version buys
  const FAR = { GEO: 'straight to geostationary orbit', TLI: 'toward the Moon', MARS: 'toward Mars' };
  for (const r of ROCKETS.filter(twin)) {
    const vs = picks.filter((p) => p.r === r);
    const lo = vs.filter((p) => p.c.pay.LEO != null).sort((a, b) => a.c.pay.LEO - b.c.pay.LEO || b.c.stages - a.c.stages);
    if (lo.length > 1 && lo[lo.length - 1].c.pay.LEO > lo[0].c.pay.LEO) { const a = lo[0], b = lo[lo.length - 1]; ver.push(`${name(b)} carries ${F.pay(b.c.pay.LEO - a.c.pay.LEO)} more to low orbit than ${name(a)}: ${F.pay(b.c.pay.LEO)} against ${F.pay(a.c.pay.LEO)}.`); }
    const st = vs.slice().sort((a, b) => a.c.stages - b.c.stages), a = st[0], b = st[st.length - 1];
    const far = b.c.stages > a.c.stages ? Object.keys(FAR).filter((k) => b.c.pay[k] != null && !(a.c.pay[k] >= b.c.pay[k])) : [];
    if (far.length) ver.push(`With its extra stage, ${name(b)} reaches further: ${far.map((k) => `${F.pay(b.c.pay[k])} ${FAR[k]}` + (a.c.pay[k] != null ? ` (${name(a)}: ${F.pay(a.c.pay[k])})` : '')).join(', ')}.`);
  }
  const th = picks.filter((p) => p.c.thrust).sort((a, b) => b.c.thrust - a.c.thrust);
  if (th.length > 1) out.push(`${name(th[0])} makes ${(th[0].c.thrust / th[th.length - 1].c.thrust).toFixed(1)} times the liftoff thrust of ${name(th[th.length - 1])}.`);
  const eff = picks.filter((p) => p.c.pay.LEO && p.c.mass).map((p) => ({ p, e: p.c.pay.LEO / p.c.mass })).sort((a, b) => b.e - a.e);
  if (eff.length > 1) out.push(`For every 100 t on the pad, ${name(eff[0].p)} puts ${(eff[0].e * 100).toFixed(1)} t into low orbit, ${name(eff[eff.length - 1].p)} ${(eff[eff.length - 1].e * 100).toFixed(1)} t. Most of any rocket is propellant.`);
  const tw = picks.filter((p) => twrOf(p.c)).sort((a, b) => twrOf(b.c) - twrOf(a.c));
  if (tw.length > 1) out.push(`${name(tw[tw.length - 1])} leaves the pad with the least spare thrust (${F.twr(twrOf(tw[tw.length - 1].c))} its weight), so it accelerates slowest at first; ${name(tw[0])} has the most (${F.twr(twrOf(tw[0].c))}).`);
  const n1 = picks.find((p) => p.r.id === 'n1'), sv = picks.find((p) => p.r.id === 'saturn5');
  if (n1 && sv) out.push(`${name(n1)} out-thrust ${name(sv)} by a third, yet all four of its launches failed: the 30 first-stage engines had to work in step.`);
  const moon = picks.filter((p) => p.c.pay.TLI);
  if (moon.length && moon.length < picks.length && !ver.length) out.push(`Published Moon figures: ${moon.map((p) => `${name(p)} ${F.pay(p.c.pay.TLI)}`).join(', ')}.`);
  return [...out.slice(0, 3), ...ver, ...out.slice(3)].slice(0, ver.length ? 5 : 4);
}

/* ---------- Orbits ---------- */
function bestFor(r, key) { let b = null; for (const c of r.cfg) if (c.pay[key] != null && (!b || c.pay[key] > b.pay[key])) b = c; return b; }
function renderOrbits() {
  const o = ORBITS.find((x) => x.id === S.orbit);
  $('#orb-key').innerHTML = ORBITS.map((x) => `<button data-o="${x.id}" aria-pressed="${x.id === S.orbit}">${esc(x.short)}</button>`).join('');
  for (const b of $$('#orb-key button')) b.addEventListener('click', () => { S.orbit = b.dataset.o; renderOrbits(); });
  drawOrbits();
  $('#orb-info').innerHTML = `<h2 style="font-size:26px;letter-spacing:-.02em;line-height:1.1">${esc(o.name)}</h2>
    <div class="facts text" style="margin-top:12px">
      <div class="fact wide"><span>Height</span><b>${esc(o.alt)}</b></div>
      <div class="fact wide"><span>Speed</span><b>${esc(o.speed)}</b></div>
      <div class="fact wide"><span>Once round</span><b>${esc(o.period)}</b></div>
      <div class="fact wide"><span>Delta-v from the ground</span><b>≈ ${o.dv} km/s${o.past ? ', ' + o.past + ' km/s past low orbit' : ', counting losses on the way up'}</b></div>
    </div>
    <p style="margin-top:14px">${esc(o.what)}</p>`;
  // all rockets, or just the ones in the Compare tab with the versions chosen there
  const cmp = !!S.orbCmp;
  $('#orb-mode').innerHTML = [['all', 'All rockets'], ['cmp', 'My comparison']].map(([m, t]) => `<button data-m="${m}" aria-pressed="${(m === 'cmp') === cmp}">${t}</button>`).join('');
  for (const b of $$('#orb-mode button')) b.addEventListener('click', () => { S.orbCmp = b.dataset.m === 'cmp'; renderOrbits(); });
  $('#orb-hi-wrap').hidden = cmp;
  if (cmp) {
    const picks = S.cmp.map(parsePick).map((p, i) => ({ ...p, col: `var(--s${i + 1})`, i }));
    const twin = (p) => picks.filter((q) => q.r === p.r).length > 1;
    const sub = (p) => (p.r.cfg.length > 1 ? (twin(p) ? vname(p) : p.c.name) : statusLabel[p.r.st]);
    const v = (p) => p.c.pay[S.orbit] ?? null;
    const has = picks.filter((p) => v(p) != null).sort((a, b) => v(b) - v(a)), not = picks.filter((p) => v(p) == null);
    const max = has.length ? v(has[0]) : 1;
    $('#orb-who-h').textContent = o.most;
    $('#orb-all').hidden = true;
    $('#orb-who').innerHTML = has.map((p) => `<div class="brow"><span><b style="text-align:left;font-weight:500">${esc(p.r.name)}</b><small>${esc(sub(p))}</small></span><span class="track"><i style="width:${Math.max(1, v(p) / max * 100)}%;background:${p.col}"></i></span><b>${esc(F.pay(v(p)))}</b></div>`).join('') +
      not.map((p) => `<div class="brow"><span><b style="text-align:left;font-weight:500">${esc(p.r.name)}</b><small>${esc(sub(p))}</small></span><small style="font-size:13px">${naCell(p.c, S.orbit)}</small><b></b></div>`).join('');
    drawCliff([], picks.map((p) => ({ r: p.r, c: p.c, col: p.col, name: twin(p) ? `${p.r.name} ${vname(p)}` : p.r.name })));
    return;
  }
  const rows = ROCKETS.map((r) => ({ r, c: bestFor(r, S.orbit) })).filter((x) => x.c).sort((a, b) => b.c.pay[S.orbit] - a.c.pay[S.orbit]);
  const max = rows.length ? rows[0].c.pay[S.orbit] : 1;
  $('#orb-who-h').textContent = rows.length ? o.most : 'No published figures';
  const nShow = S.orbAll ? rows.length : 8;
  $('#orb-all').hidden = rows.length <= 8;
  $('#orb-all').textContent = S.orbAll ? 'Show fewer' : `Show all ${rows.length}`;
  $('#orb-who').innerHTML = rows.slice(0, nShow).map(({ r, c }) => `<div class="brow ${r.id === S.hi ? 'hot' : ''}" data-id="${r.id}" style="cursor:pointer"><span><b style="text-align:left;font-weight:500">${esc(r.name)}</b><small>${esc(r.cfg.length > 1 && c.name !== r.name ? vname({ r, c }) : statusLabel[r.st])}</small></span><span class="track"><i style="width:${Math.max(1, c.pay[S.orbit] / max * 100)}%"></i></span><b>${esc(F.pay(c.pay[S.orbit]))}</b></div>`).join('') || '<p class="small">No rocket in the atlas publishes a figure for this orbit.</p>';
  for (const row of $$('#orb-who .brow')) row.addEventListener('click', () => { S.hi = row.dataset.id; renderOrbits(); });
  // the payload cliff
  const sel = $('#orb-hi');
  const cands = ROCKETS.map((r) => ({ r, c: cliffCfg(r) })).filter((x) => x.c);
  sel.innerHTML = cands.map(({ r }) => `<option value="${r.id}" ${r.id === S.hi ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
  if (!cands.some((x) => x.r.id === S.hi)) S.hi = 'falconheavy';
  sel.value = S.hi;
  drawCliff(cands);
}
function cliffCfg(r) {
  let best = null;
  for (const c of r.cfg) { const n = ['GTO', 'TLI', 'MARS'].filter((k) => c.pay[k]).length; if (c.pay.LEO && n && (!best || n > best.n || (n === best.n && c.pay.LEO > best.c.pay.LEO))) best = { c, n }; }
  return best ? best.c : null;
}
function drawOrbits() {
  const box = $('#orb-fig'), W = box.clientWidth || 600, H = box.clientHeight || 480;
  const narrow = W < 520, cx = W * 0.44, cy = H * 0.56, R = Math.min(W, H) * 0.075;
  const rLEO = R * 1.28, rMEO = R * 2.4, rGEO = Math.min(W * 0.36, H * 0.4);
  const sel = S.orbit, col = (id) => (id === sel ? 'var(--burn)' : 'var(--ink3)'), wd = (id) => (id === sel ? 3.2 : 1.6);
  const a = (rLEO + rGEO) / 2, c = a - rLEO, bb = Math.sqrt(rLEO * rGEO);
  const orb = (id, d, extra = '') => `<g class="orb" data-o="${id}" tabindex="0" role="button" aria-label="${esc(ORBITS.find((o) => o.id === id).name)}"><path d="${d}" fill="none" stroke="transparent" stroke-width="16"/><path d="${d}" fill="none" stroke="${col(id)}" stroke-width="${wd(id)}" ${extra}/></g>`;
  const circ = (r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`;
  const mx = W - 18 - R * 0.32, my = H * 0.13;
  let s = '';
  s += orb('GEO', circ(rGEO));
  s += orb('GTO', `M${cx + rLEO},${cy} A${a},${bb} 0 1,1 ${cx + rLEO - 2 * a},${cy} A${a},${bb} 0 1,1 ${cx + rLEO},${cy}`, 'stroke-dasharray="6 5"');
  s += orb('SSO', `M${cx},${cy - rLEO * 1.08} A${rLEO * 0.32},${rLEO * 1.08} 0 1,0 ${cx},${cy + rLEO * 1.08} A${rLEO * 0.32},${rLEO * 1.08} 0 1,0 ${cx},${cy - rLEO * 1.08}`);
  s += orb('TLI', `M${cx},${cy + rLEO} C${cx + rGEO * 0.9},${cy + rLEO * 1.6} ${mx - 60},${my + 110} ${mx - 14},${my + 14}`);
  s += orb('MARS', `M${cx - rLEO * 0.7},${cy - rLEO * 0.75} C${cx - rGEO * 0.4},${cy - rGEO * 1.2} ${W * 0.1},${H * 0.02} ${W * 0.04},${H * 0.03}`, 'marker-end="url(#arr)"');
  s += `<circle cx="${cx}" cy="${cy}" r="${rMEO}" fill="none" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="2 4"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--earth)"/><path d="M${cx - R * 0.55},${cy - R * 0.35} q${R * 0.3},${-R * 0.35} ${R * 0.6},${-R * 0.1} q${R * 0.1},${R * 0.35} ${-R * 0.25},${R * 0.4} q${-R * 0.3},${R * 0.05} ${-R * 0.35},${-R * 0.3}Z M${cx + R * 0.1},${cy + R * 0.2} q${R * 0.4},${-R * 0.1} ${R * 0.5},${R * 0.3} q${-R * 0.1},${R * 0.35} ${-R * 0.45},${R * 0.25}Z" fill="var(--land)"/>`;
  s += orb('LEO', circ(rLEO));
  s += `<circle cx="${mx}" cy="${my}" r="${R * 0.32}" fill="var(--ink3)"/><text x="${mx - R * 0.5}" y="${my + 4}" text-anchor="end" font-size="13" fill="var(--ink2)">${narrow ? 'Moon' : 'Moon, 384,400 km away'}</text>`;
  const lab = (x, y, t, id, anchor = 'start') => `<text x="${x}" y="${y}" font-size="13.5" font-weight="${id === sel ? 800 : 600}" fill="${id === sel ? 'var(--ink)' : 'var(--ink2)'}" text-anchor="${anchor}">${t}</text>`;
  s += lab(cx + rLEO + 6, cy - 6, 'Low orbit', 'LEO');
  s += lab(cx, cy - rLEO * 1.08 - 8, 'Sun-synchronous', 'SSO', 'middle');
  s += lab(cx + rLEO - a, cy + bb + 18, 'Transfer orbit', 'GTO', 'middle');
  s += lab(cx + rGEO * 0.72, cy + rGEO * 0.72 + 16, 'Geostationary', 'GEO');
  if (!narrow) s += lab(cx + rMEO * 0.72 + 6, cy - rMEO * 0.72, 'GPS satellites', 'none');
  s += lab(narrow ? mx : mx - 40, narrow ? my + 46 : my + 90, 'To the Moon', 'TLI', 'end');
  s += lab(W * 0.04, H * 0.03 + 30, 'To Mars', 'MARS');
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Diagram of the main orbits, not to scale"><defs><marker id="arr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col('MARS')}"/></marker></defs>${s}</svg>`;
  for (const g of $$('.orb', box)) { const pickO = () => { S.orbit = g.dataset.o; renderOrbits(); }; g.addEventListener('click', pickO); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickO(); } }); }
}
function drawCliff(cands, series) {
  const box = $('#orb-cliff'), W = box.clientWidth || 600, H = box.clientHeight || 300;
  const keys = ['LEO', 'GTO', 'TLI', 'MARS'], names = W < 520 ? ['Low', 'Transfer', 'Moon', 'Mars'] : ['Low orbit', 'Transfer orbit', 'Toward the Moon', 'Toward Mars'];
  const L = 48, R = W < 520 ? 24 : 120, T = 28, B = 34, pw = W - L - R, ph = H - T - B;
  const X = (i) => L + (i / 3) * pw, Yv = (v) => T + ph - v * ph;
  let s = '';
  for (const v of [0, 0.25, 0.5, 0.75, 1]) s += `<line x1="${L}" x2="${L + pw}" y1="${Yv(v)}" y2="${Yv(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Yv(v) + 4}" text-anchor="end" font-size="12" fill="var(--ink2)">${v * 100}%</text>`;
  keys.forEach((k, i) => { s += `<text x="${X(i)}" y="${H - 10}" text-anchor="${i === 0 ? 'start' : 'middle'}" font-size="12.5" fill="var(--ink2)">${names[i]}</text>`; });
  const line = (c, hot) => { const pts = keys.map((k, i) => (c.pay[k] != null ? [X(i), Yv(c.pay[k] / c.pay.LEO), k] : null)).filter(Boolean); return { pts, d: pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join(' ') }; };
  $('#orb-cliff-legend').innerHTML = ''; $('#orb-cliff-note').textContent = '';
  if (series) {
    // one line per rocket in the comparison, in its own colour, labelled at its end
    const drawn = series.filter((x) => x.c.pay.LEO && ['GTO', 'TLI', 'MARS'].some((k) => x.c.pay[k] != null));
    const ends = [];
    for (const x of drawn) {
      const l = line(x.c);
      s += `<path d="${l.d}" fill="none" stroke="${x.col}" stroke-width="3"/>` + l.pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${x.col}" stroke="var(--panel)" stroke-width="2" data-tip="${esc(x.name)}: ${esc(ORB_NAME[p[2]])} ${esc(F.pay(x.c.pay[p[2]]))} (${Math.round(x.c.pay[p[2]] / x.c.pay.LEO * 100)}% of low orbit)"/>`).join('');
      const last = l.pts[l.pts.length - 1]; ends.push({ x: last[0], y: last[1], name: x.name });
    }
    if (W >= 520) { ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16; for (const e of ends) s += `<text x="${e.x + 10}" y="${e.y + 4}" font-size="12.5" font-weight="500" fill="var(--ink)">${esc(e.name)}</text>`; }
    $('#orb-cliff-legend').innerHTML = series.map((x) => `<span><i style="background:${drawn.includes(x) ? x.col : 'transparent'};border:2px solid ${x.col}"></i>${esc(x.name)}</span>`).join('');
    const left = series.filter((x) => !drawn.includes(x));
    $('#orb-cliff-note').textContent = left.map((x) => `${x.name} has no line: ${x.c.pay.LEO ? 'nothing published beyond low orbit' : x.c.why && x.c.why.LEO ? whyShort(x.c, 'LEO').toLowerCase() : 'no low-orbit figure'}.`).join(' ');
    box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Payload to each destination as a share of payload to low orbit, for the rockets in your comparison">${s}</svg>`;
    for (const c of $$('circle[data-tip]', box)) { c.addEventListener('mousemove', (e) => showTip(esc(c.dataset.tip), e)); c.addEventListener('mouseleave', hideTip); }
    const g = drawn.filter((x) => x.c.pay.GTO).map((x) => ({ x, k: x.c.pay.GTO / x.c.pay.LEO })).sort((a, b) => b.k - a.k);
    $('#orb-find').innerHTML = g.length > 1 ? `Of these, <b>${esc(g[0].x.name)}</b> keeps the most of its low-orbit payload at transfer orbit: ${Math.round(g[0].k * 100)}%, against ${Math.round(g[g.length - 1].k * 100)}% for <b>${esc(g[g.length - 1].x.name)}</b>.` : '';
    return;
  }
  const hiC = cands.find((x) => x.r.id === S.hi);
  for (const { r, c } of cands) if (r.id !== S.hi) { const l = line(c); s += `<path d="${l.d}" fill="none" stroke="var(--ink3)" stroke-width="1.6" opacity="0.6"/>` + l.pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--ink3)" opacity="0.7" data-tip="${esc(r.name)}: ${esc(ORB_NAME[p[2]])} ${esc(F.pay(c.pay[p[2]]))} (${Math.round(c.pay[p[2]] / c.pay.LEO * 100)}% of low orbit)"/>`).join(''); }
  if (hiC) { const l = line(hiC.c); s += `<path d="${l.d}" fill="none" stroke="var(--burn)" stroke-width="3"/>` + l.pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--burn)" stroke="var(--panel)" stroke-width="2" data-tip="${esc(hiC.r.name)}: ${esc(ORB_NAME[p[2]])} ${esc(F.pay(hiC.c.pay[p[2]]))}"/>` + (W >= 520 ? `<text x="${p[0] + (p[2] === 'MARS' ? 10 : 8)}" y="${p[1] - 9}" font-size="12.5" font-weight="500" fill="var(--ink)">${esc(F.pay(hiC.c.pay[p[2]]))}</text>` : '')).join(''); const last = l.pts[l.pts.length - 1]; if (W >= 520) s += `<text x="${last[0] + 10}" y="${last[1] + 16}" font-size="13" font-weight="600" fill="var(--ink)">${esc(hiC.r.name)}</text>`; }
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Payload to each destination as a share of payload to low orbit">${s}</svg>`;
  for (const c of $$('circle[data-tip]', box)) { c.addEventListener('mousemove', (e) => showTip(esc(c.dataset.tip), e)); c.addEventListener('mouseleave', hideTip); }
  // the finding, worked out from the data
  const ratio = (kind) => { const v = cands.filter(({ r, c }) => c.pay.GTO && r.stages[r.stages.length - 1][2] === kind).map(({ c }) => c.pay.GTO / c.pay.LEO); return v.length ? v.reduce((a, b) => a + b) / v.length : null; };
  const rh = ratio('h'), rk = ratio('k');
  $('#orb-find').innerHTML = rh && rk ? `Rockets whose top stage burns <b>hydrogen</b> keep about ${Math.round(rh * 100)}% of their low-orbit payload when they go on to transfer orbit; those with a <b>kerosene</b> top stage keep about ${Math.round(rk * 100)}%.` : '';
}

/* ---------- Configure ---------- */
const WHY = {
  atlas5: 'Solid boosters add their thrust at the start, when the rocket is heaviest and slowest and gravity steals the most. But each one is 49 t more to carry, and the core hauls the empty casings until they drop, so every extra booster adds a little less than the one before. The 5 m fairing (the 5xx versions) holds bigger satellites but weighs more, so a 501 carries less than a 401.',
  vulcan: 'Two to four boosters adds 5.6 t to low orbit; four to six adds only 2.6 t. The gain to transfer orbit holds up better (3.3 t, then 2.7 t), because boosters help most on high-energy trips that need every bit of speed.',
  ariane6: 'The two extra P120C boosters on Ariane 64 more than double what reaches low orbit (21.65 t against 10.35 t) and lift about 2.6 times as much to transfer orbit. Core and upper stage are the same; the boosters do the heavy lifting in the first two and a quarter minutes.',
  delta4: 'Two ways to grow: strap on solid motors (Medium+) or strap on whole extra cores (Heavy). A bigger fairing and upper stage cost payload: compare Medium+ (4,2) with (5,2). Three hydrogen cores lift three times as much as one.',
  h3: 'H3-30 drops the boosters and adds a third main engine, the cheapest way to fly modest payloads. Two boosters about double what reaches transfer orbit; four add another 60%.',
  h2a: 'Two extra SRB-A boosters raise transfer-orbit payload from 4.1 t to 6.0 t, nearly half as much again.',
  cz3: 'The cleanest booster experiment in the atlas: the same core and upper stages with none, two or four boosters. Transfer-orbit payload goes 2.6 t, 3.8 t, 5.5 t.',
  pslv: 'PSLV\'s strap-ons are small, so gains come in steps: 1.10 t to sun-synchronous orbit with none, 1.26 t with two, 1.52 t with four, 1.75 t with six bigger XL boosters, two of which light in the air.',
  soyuz2: 'Without its four boosters (the 2.1v, which also used a different main engine) only 2.85 t reaches orbit; with them, 8.2 t. The small Fregat stage on top then unlocks high orbits: about 3 t to transfer orbit.',
  angara: 'The same module, one or five times. Five modules give about six times the low-orbit payload, because the four outer modules drop away when empty and the core flies on lighter.',
  cz5: 'Without an upper stage, Long March 5B can reach only low orbit, but it carries 25 t there. Add the hydrogen upper stage and the same rocket reaches transfer orbit (14 t), the Moon (9.4 t) and Mars (6 t). The YZ-2 stage adds burns hours later, straight into geostationary orbit.',
  cz10: 'Long March 10 is to 10A what Falcon Heavy is to Falcon 9: two extra first stages strapped alongside. Low-orbit payload grows from 18 t to 70 t, and a third stage reaches the Moon.',
  saturn5: 'Saturn V needed its third stage for the Moon, not for Earth orbit. Skylab, a station of about 77 t, flew on just the first two stages in 1973. Try removing the third stage in the Physics lab.',
  sls: 'A bigger upper stage is the cheapest way to send more to the Moon: the Exploration Upper Stage would have raised Moon payload from 27 t to about 38 t with a crew. NASA cancelled it in 2026 and plans to use a Centaur V upper stage after Artemis III.',
  newglenn: 'Two ways to grow: more engines (9×4 has nine BE-4s and four BE-3Us, for over 70 t to low orbit) and a third stage (GS3) for high-energy trips: 14 t straight to geostationary orbit, 20 t toward the Moon.',
  falcon9: 'Landing needs fuel kept back for the burns that slow and steer the booster, plus legs and grid fins. Flying back to the pad needs the most, because the booster must reverse its sideways speed. That fuel is payload the rocket cannot carry.',
  falconheavy: 'Recovering all three cores cuts transfer-orbit payload from 26.7 t to about 8 t, under a third. Many missions land just the two side boosters, which costs less.',
  proton: 'Proton-M\'s three stages take 23 t to low orbit. The Briz-M fourth stage then burns several times over hours to raise a satellite to transfer or geostationary orbit.',
  zq3: 'Recovering the booster costs about a third of the low-orbit payload: 8.0 t against 11.8 t.',
  neutron: 'The same trade as Falcon 9: 8.5 t if the booster flies home, 13 t if it lands on a ship, 15 t if it is thrown away.',
  ariane5: 'Swapping the upper stage changed the job: the hydrogen ECA was built for transfer orbit; the storable, restartable ES delivered heavy ATV cargo ships to the space station.',
  electron: 'A tiny rocket can still reach the Moon if the payload is tiny: the Photon stage spent days raising CAPSTONE\'s orbit before a final push.'
};
// A section heading names the topic; the finding after its colon becomes the one-line takeaway under it
function setCfgHead(t) {
  const i = t.indexOf(':'), take = $('#cfg-take');
  $('#cfg-chart-h').textContent = i > 0 ? t.slice(0, i) : t;
  take.textContent = i > 0 ? t.slice(i + 1).trim().replace(/^./, (m) => m.toUpperCase()) + '.' : '';
  take.hidden = i < 0;
}
function renderConfigure() {
  const fams = ROCKETS.filter((r) => r.cfg.length > 1);
  if (!FAM[S.fam] || FAM[S.fam].cfg.length < 2) S.fam = 'atlas5';
  const r = FAM[S.fam], c = cfgOf(r, S.cfg);
  S.cfg = c.id;
  const fsel = $('#cfg-fam');
  fsel.innerHTML = fams.map((f) => `<option value="${f.id}"${f === r ? ' selected' : ''}>${esc(f.name)}</option>`).join('');
  fsel.onchange = () => { S.fam = fsel.value; S.cfg = DEF[S.fam] || FAM[S.fam].cfg[0].id; renderConfigure(); };
  $('#cfg-opts').innerHTML = versionPicker(r, c, 'cfg-vsel');
  bindVersionPicker($('#cfg-opts'), (id) => { S.cfg = id; renderConfigure(); });
  // drawing, at the scale of the tallest version so the change is visible
  const box = $('#cfg-draw'), W = box.clientWidth || 300, H = box.clientHeight || 460;
  const maxH = Math.max(...r.cfg.map((x) => x.h)), maxW = Math.max(...r.cfg.map((x) => widthOf(x.draw)));
  const k = Math.min((H - 70) / maxH, (W - 40) / maxW), y0 = H - 40;
  const tv = c.draw.boosters || c.draw.pods ? `<g transform="translate(${W - 88},6)">${topView(c, 72).replace('<svg ', '<svg x="6" y="0" ')}<text x="42" y="90" text-anchor="middle" font-size="12" fill="var(--ink2)">from above</text></g>` : '';
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(c.name)} drawn to scale"><line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="var(--ink3)" stroke-width="1.5"/>${rocketSVG(c, W / 2 - (tv ? 30 : 0), y0, k)}<text x="${W / 2 - (tv ? 30 : 0)}" y="${y0 + 24}" text-anchor="middle" font-size="14" font-weight="500" fill="var(--ink)">${esc(c.name)}</text>${tv}</svg>`;
  // numbers and what changed
  const base = c.b != null ? r.cfg.filter((x) => x.b != null && x.fair === c.fair && x.id !== 'n22').sort((p, q) => p.b - q.b)[0] || r.cfg[0] : r.cfg[0];
  const showD = c !== base, bname = base.name.replace(r.name + ' ', '');
  const delta = (k2) => { const a = base.pay[k2], b = c.pay[k2]; if (a == null) return '<td class="n"></td>'; const d = b - a; return `<td class="n ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '+' : '−'}${esc(F.pay(Math.abs(d)))}</td>`; };
  const prow = (k2) => c.pay[k2] == null ? `<tr><td>${ORB_NAME[k2]}</td><td class="na" colspan="${showD ? 2 : 1}">${naCell(c, k2)}</td></tr>` : `<tr><td>${ORB_NAME[k2]}</td><td class="n">${esc(F.pay(c.pay[k2]))}</td>${showD ? delta(k2) : ''}</tr>`;
  const keys = ORB_KEYS.filter((k2) => r.cfg.some((x) => x.pay[k2] != null));
  $('#cfg-title').textContent = c.name;
  $('#cfg-meta').innerHTML = `${c.dev ? '<span class="status st-dev"><i></i>' + (c.gone ? 'Cancelled' : 'Not yet flown') + '</span>' : pill(r)}<span>${c.mass == null ? '' : esc(est(c, 'mass') + F.mass(c.mass)) + ' and '}${esc(est(c, 'thrust') + F.thrust(c.thrust))} at liftoff</span>${twrOf(c) ? '<span>thrust ÷ weight ' + F.twr(twrOf(c)) + '</span>' : ''}`;
  $('#cfg-lead').textContent = c.note || '';
  $('#cfg-lead').hidden = !c.note;
  $('#cfg-nums').innerHTML = `<table class="data"><thead><tr><th>Destination</th><th class="n">Payload</th>${showD ? `<th class="n">vs ${esc(bname)}</th>` : ''}</tr></thead><tbody>${keys.map(prow).join('')}</tbody></table>`;
  $('#cfg-why').textContent = WHY[r.id] || '';
  $('#cfg-why-d').hidden = !WHY[r.id];
  drawFamilyChart(r, c, keys);
}
const VTITLE = { falcon9: 'Payload against recovery: every landing costs payload', falconheavy: 'Payload against recovery', zq3: 'Payload against recovery', neutron: 'Payload against recovery', newglenn: 'Payload for each version: more engines, then a third stage', saturn5: 'Payload with and without the third stage', sls: 'Payload with each upper stage' };
function drawFamilyChart(r, c, keys) {
  const box = $('#cfg-chart'); box.style.minHeight = '';
  const W = box.clientWidth || 600, H = box.clientHeight || 300;
  const boosterFam = ['atlas5', 'vulcan', 'h3', 'cz3', 'pslv'].includes(r.id);   // families whose versions differ only in strap-on count
  let s = '';
  // destinations that at least two versions publish (two at most, like the booster chart); none means the versions go to different places
  const vser = ['LEO', 'GTO', 'TLI', 'SSO', 'GEO', 'MARS'].filter((k2) => r.cfg.filter((x) => x.pay[k2] != null).length >= 2).slice(0, 2);
  box.style.minHeight = '';
  const L = 52, Rm = 24, T = 18, B = 40, pw = W - L - Rm, ph = H - T - B;
  if (boosterFam) {
    // payload against the number of strap-on boosters; Atlas V splits by fairing
    const group = r.cfg.filter((x) => x.b != null && (x.fair == null || x.fair === c.fair) && x.id !== 'n22');
    const series = ['LEO', 'GTO', 'SSO'].filter((k2) => group.filter((x) => x.pay[k2] != null).length >= 2).slice(0, 2);
    const nmax = Math.max(...group.map((x) => x.b)), vmax = Math.max(...group.flatMap((x) => series.map((k2) => x.pay[k2] || 0))) * 1.12;
    const X = (n) => L + (nmax ? n / nmax : 0.5) * pw, Y = (v) => T + ph - (v / vmax) * ph;
    const step = vmax > 20 ? 10 : vmax > 8 ? 2 : vmax > 3 ? 1 : 0.5;
    for (let v = 0; v <= vmax; v += step) s += `<line x1="${L}" x2="${L + pw}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--ink2)">${us() ? comma(v * 2.20462) + 'k' : trim(v, 1)}</text>`;
    s += `<text x="${L - 8}" y="${T - 4}" text-anchor="end" font-size="12" font-weight="500" fill="var(--ink2)">${us() ? 'lb' : 't'}</text>`;
    for (let n = 0; n <= nmax; n++) if (group.some((x) => x.b === n)) s += `<text x="${X(n)}" y="${H - 18}" text-anchor="middle" font-size="12.5" fill="var(--ink2)">${n}</text>`;
    s += `<text x="${L + pw / 2}" y="${H - 2}" text-anchor="middle" font-size="12.5" font-weight="500" fill="var(--ink2)">strap-on boosters</text>`;
    series.forEach((k2, si) => {
      const pts = group.filter((x) => x.pay[k2] != null).sort((a, b) => a.b - b.b);
      const color = si === 0 ? 'var(--ink)' : 'var(--earth)';
      s += `<path d="${pts.map((x, i) => (i ? 'L' : 'M') + X(x.b) + ',' + Y(x.pay[k2])).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>`;
      pts.forEach((x, i) => {
        const on = x === c;
        s += `<circle cx="${X(x.b)}" cy="${Y(x.pay[k2])}" r="${on ? 7 : 5}" fill="${on ? 'var(--burn)' : color}" stroke="var(--panel)" stroke-width="2" data-tip="${esc(x.name)}: ${esc(ORB_NAME[k2])} ${esc(F.pay(x.pay[k2]))}"/>`;
        if (i && W >= 420) { const p = pts[i - 1], d = x.pay[k2] - p.pay[k2]; s += `<text x="${(X(x.b) + X(p.b)) / 2}" y="${(Y(x.pay[k2]) + Y(p.pay[k2])) / 2 - 9}" text-anchor="middle" font-size="12" font-weight="500" fill="${si === 0 ? 'var(--target-ink)' : 'var(--earth)'}">+${esc(F.pay(d))}</text>`; }
      });
      const last = pts[pts.length - 1];
      if (W >= 420) s += `<text x="${X(last.b) - 4}" y="${Y(last.pay[k2]) + 20}" text-anchor="end" font-size="12.5" font-weight="500" fill="var(--ink)">${ORB_NAME[k2]}</text>`;
    });
    setCfgHead(r.id === 'atlas5' ? `Payload against boosters, ${c.fair} m fairing: each booster adds less` : 'Payload against boosters: each pair adds less');
  } else if (vser.length) {
    // the same kind of chart for any family: its versions along the bottom, payload up the side
    const vs = r.cfg, n = vs.length, Bv = 54, phv = H - T - Bv;
    const pad = Math.min(70, pw / (2 * n)), span = pw - 2 * pad, colW = n > 1 ? span / (n - 1) : span;
    const X = (i) => L + pad + (n > 1 ? (i / (n - 1)) * span : span / 2);
    const vmax = Math.max(...vs.flatMap((x) => vser.map((k2) => x.pay[k2] || 0))) * 1.15, Y = (v) => T + phv - (v / vmax) * phv;
    const step = vmax > 40 ? 20 : vmax > 20 ? 10 : vmax > 8 ? 2 : vmax > 3 ? 1 : 0.5;
    for (let v = 0; v <= vmax; v += step) s += `<line x1="${L}" x2="${L + pw}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--ink2)">${us() ? comma(v * 2.20462) + 'k' : trim(v, 1)}</text>`;
    s += `<text x="${L - 8}" y="${T - 4}" text-anchor="end" font-size="12" font-weight="500" fill="var(--ink2)">${us() ? 'lb' : 't'}</text>`;
    const nch = Math.max(8, Math.floor(Math.min(colW, 220) / 7));
    const wrap2 = (t) => { const out = ['']; for (const w of t.split(' ')) { const cur = out[out.length - 1]; if (!cur || (cur + ' ' + w).length <= nch) out[out.length - 1] = (cur ? cur + ' ' : '') + w; else out.push(w); } return out.length > 2 ? [out[0], (out.slice(1).join(' ')).slice(0, nch - 1) + '…'] : out; };
    vs.forEach((x, i) => { const on = x === c; wrap2(x.name.replace(r.name + ' ', '')).forEach((ln, j) => { s += `<text x="${X(i)}" y="${T + phv + 20 + j * 15}" text-anchor="${n > 1 && i === 0 && pad < 40 ? 'start' : n > 1 && i === n - 1 && pad < 40 ? 'end' : 'middle'}" font-size="12.5" font-weight="${on ? 800 : 600}" fill="${on ? 'var(--ink)' : 'var(--ink2)'}">${esc(ln)}</text>`; }); });
    vser.forEach((k2, si) => {
      const color = si === 0 ? 'var(--ink)' : 'var(--earth)';
      const pts = vs.map((x, i) => ({ x, i })).filter(({ x }) => x.pay[k2] != null);
      // solid between neighbouring versions; dashed across a version with no figure for this destination
      pts.forEach((p, j) => { if (!j) return; const q = pts[j - 1]; s += `<line x1="${X(q.i)}" y1="${Y(q.x.pay[k2])}" x2="${X(p.i)}" y2="${Y(p.x.pay[k2])}" stroke="${color}" stroke-width="${p.i - q.i > 1 ? 1.6 : 2.5}" ${p.i - q.i > 1 ? 'stroke-dasharray="4 5"' : ''}/>`; });
      pts.forEach(({ x, i }) => {
        const on = x === c;
        s += `<circle cx="${X(i)}" cy="${Y(x.pay[k2])}" r="${on ? 7 : 5}" fill="${on ? 'var(--burn)' : color}" stroke="var(--panel)" stroke-width="2" data-tip="${esc(x.name)}: ${esc(ORB_NAME[k2])} ${esc(F.pay(x.pay[k2]))}"/>`;
        if (W >= 420) s += `<text x="${X(i)}" y="${Y(x.pay[k2]) + (si === 0 ? -12 : 22)}" text-anchor="middle" font-size="12" font-weight="500" fill="${si === 0 ? 'var(--ink)' : 'var(--earth)'}">${esc(F.pay(x.pay[k2]))}</text>`;
      });
      const last = pts[pts.length - 1];
      if (W >= 420) s += `<text x="${X(last.i) + (last.i === n - 1 ? -10 : 10)}" y="${Y(last.x.pay[k2]) + (si === 0 ? 24 : -12)}" text-anchor="${last.i === n - 1 ? 'end' : 'start'}" font-size="12.5" font-weight="500" fill="var(--ink)">${ORB_NAME[k2]}</text>`;
    });
    setCfgHead(VTITLE[r.id] || `Payload for each version of ${r.name}`);
  } else {
    // payload to each destination for every version
    const vmax = Math.max(...r.cfg.flatMap((x) => keys.map((k2) => x.pay[k2] || 0)));
    const rowH = 22;
    const lab = Math.min(170, W * 0.32);
    let y = T;
    for (const x of r.cfg) {
      s += `<text x="0" y="${y + 12}" font-size="13" font-weight="${x === c ? 500 : 400}" fill="${x === c ? 'var(--ink)' : 'var(--ink2)'}">${esc(x.name.replace(r.name + ' ', '').slice(0, 34))}</text>`;
      y += 18;
      for (const k2 of keys) {
        const v = x.pay[k2];
        const w = v ? Math.max(2, (v / vmax) * (W - lab - 80)) : 0;
        s += `<text x="12" y="${y + rowH * 0.62}" font-size="12" fill="var(--ink2)">${ORB_NAME[k2]}</text>`;
        s += v ? `<rect x="${lab}" y="${y + 3}" width="${w}" height="${rowH - 8}" rx="4" fill="${x === c ? 'var(--burn)' : 'var(--ink3)'}" data-tip="${esc(x.name)}: ${esc(ORB_NAME[k2])} ${esc(F.pay(v))}"/><text x="${lab + w + 6}" y="${y + rowH * 0.62}" font-size="12.5" font-weight="500" fill="var(--ink)">${esc(F.pay(v))}</text>` : `<text x="${lab}" y="${y + rowH * 0.62}" font-size="12" fill="var(--ink2)">${x.pay.LEO && !x.pay.GTO && k2 !== 'LEO' && r.id === 'cz5' ? 'cannot reach' : W >= 600 ? esc(why(x, k2)) : '–'}</text>`;
        y += rowH;
      }
      y += 8;
    }
    box.style.minHeight = Math.max(240, y + 10) + 'px';
    setCfgHead('Payload by destination, every version');
  }
  box.innerHTML = `<svg width="${W}" height="${Math.max(H, box.clientHeight)}" role="img" aria-label="Payload for each version">${s}</svg>`;
  for (const el of $$('[data-tip]', box)) { el.addEventListener('mousemove', (e) => showTip(esc(el.dataset.tip), e)); el.addEventListener('mouseleave', hideTip); }
}

/* ---------- Physics lab ---------- */
const P = window.RocketPhysics;
let lab = null, labPristine = true, labJob = 0;
function labLoad(id) {
  const p = LAB_PRESETS[id];
  lab = { preset: id, fairing: p.fairing, area: p.area, recover: 'none', bn: 0, bt: 'gem63', throttle: 0.6, stages: p.stages.map((s) => ({ ...s })) };
  labPristine = true;
}
function labRocket(d) {
  const st = d.stages.map((s) => ({ prop: s.prop, dry: s.dry, thrustSL: s.thrustSL * 1000, thrustVac: s.thrustVac * 1000, ispVac: s.isp }));
  let boosters = null, area = d.area;
  if (d.bn > 0) {
    const bt = LAB_BOOSTERS[d.bt];
    if (bt.core) { boosters = { ...st[0], n: d.bn, liquid: true, dry: st[0].dry * 1.06 }; area += d.bn * d.area; }
    else { const tv = bt.prop * bt.isp * G0 / bt.burn; boosters = { n: d.bn, prop: bt.prop, dry: bt.gross - bt.prop, thrustVac: tv, thrustSL: tv * 0.9, ispVac: bt.isp }; area += d.bn * Math.PI * (bt.d / 2) ** 2; }
  }
  const rec = { none: [0, 0], ship: [0.08, 0.005], pad: [0.16, 0.005] }[d.recover];
  return { stages: st, boosters, throttle: d.bt === 'core' && d.bn ? d.throttle : 1, fairing: d.fairing, area, landing: rec[0], landingDry: rec[1] * d.stages[0].prop };
}
/* Work runs in a background worker so the page stays responsive; if a worker cannot start, it runs here. */
let worker = null;
try {
  const src = $('#physics-src').textContent + `\nself.onmessage = (e) => { const { id, rocket, targets, sweep } = e.data; const P = self.RocketPhysics;
    const res = {}; for (const t of targets) { const b = P.best(rocket, t); res[t] = { payload: b.payload, kick: b.kick, f: b.flight ? { ok: b.flight.ok, why: b.flight.why, twr: b.flight.twr, m0: b.flight.m0, spent: b.flight.spent, gravity: b.flight.gravity, drag: b.flight.drag, t: b.flight.t, dvLeft: b.flight.dvLeft } : null }; }
    self.postMessage({ id, kind: 'main', res });
    if (sweep) for (const n of sweep.ns) { const r = JSON.parse(JSON.stringify(rocket)); if (sweep.base) { if (n === 0) r.boosters = null; else { r.boosters = Object.assign({}, sweep.base, { n }); r.area = sweep.area0 + n * sweep.areaEach; } }
      const out = {}; for (const t of sweep.targets) out[t] = P.best(r, t, { steps: 11, keep: 2 }).payload; self.postMessage({ id, kind: 'sweep', n, out }); } };`;
  worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
} catch (e) { worker = null; }
const sweepData = {};
function labCompute() {
  const id = ++labJob, rocket = labRocket(lab), targets = ['LEO', 'GTO', 'TLI', 'MARS'];
  const bt = LAB_BOOSTERS[lab.bt], maxN = bt.core ? 4 : 8;
  const r1 = labRocket({ ...lab, bn: 1 });
  const sweep = { ns: [...Array(maxN + 1).keys()], targets: ['LEO', 'GTO'], base: r1.boosters ? { ...r1.boosters, n: 1 } : null, area0: labRocket({ ...lab, bn: 0 }).area, areaEach: r1.area - labRocket({ ...lab, bn: 0 }).area };
  sweepData.id = id; sweepData.points = {};
  $('#lab-out').classList.add('busy');
  if (worker) { worker.onmessage = (e) => { if (e.data.id !== labJob) return; if (e.data.kind === 'main') showLab(e.data.res, rocket); else { sweepData.points[e.data.n] = e.data.out; drawSweep(); } }; worker.postMessage({ id, rocket, targets, sweep }); }
  else setTimeout(() => {
    const res = {}; for (const t of targets) { const b = P.best(rocket, t); res[t] = { payload: b.payload, kick: b.kick, f: b.flight }; }
    if (id === labJob) showLab(res, rocket);
    let i = 0; const next = () => { if (id !== labJob || i >= sweep.ns.length) return; const n = sweep.ns[i++]; const r = JSON.parse(JSON.stringify(rocket)); if (n === 0) r.boosters = null; else if (sweep.base) { r.boosters = { ...sweep.base, n }; r.area = sweep.area0 + n * sweep.areaEach; } sweepData.points[n] = { LEO: P.best(r, 'LEO', { steps: 11, keep: 2 }).payload, GTO: P.best(r, 'GTO', { steps: 11, keep: 2 }).payload }; drawSweep(); setTimeout(next, 0); }; next();
  }, 20);
}
function renderLab() {
  if (!lab) labLoad('f9');
  $('#lab-preset').value = lab.preset;
  const st = $('#lab-stages');
  st.innerHTML = lab.stages.map((s, i) => `<div class="srow"><i class="${PROP[s.k].css}"></i><div><div class="name">${esc(s.name)}</div><div class="sub">${i === 0 ? 'Lights on the pad' : 'Upper stage'}, Isp ${Math.round(s.isp)} s, structure ${F.pay(s.dry / 1000)}</div></div>
      <select data-k="${i}" aria-label="Propellant for ${esc(s.name)}">${Object.entries(PROP).map(([k, p]) => `<option value="${k}" ${k === s.k ? 'selected' : ''}>${p.name}</option>`).join('')}</select>
      <div class="full"><label class="field"><span>Propellant (t)</span><input type="number" min="0.1" step="any" data-p="${i}" value="${+(s.prop / 1000).toPrecision(4)}"></label><label class="field"><span>${i === 0 ? 'Thrust at liftoff (kN)' : 'Thrust (kN)'}</span><input type="number" min="1" step="any" data-t="${i}" value="${+(i === 0 ? s.thrustSL : s.thrustVac).toPrecision(4)}"></label></div></div>`).join('');
  for (const el of $$('[data-k]', st)) el.addEventListener('change', () => { const s = lab.stages[+el.dataset.k], i = +el.dataset.k, q = LAB_PROP[el.value]; s.k = el.value; s.isp = i === 0 ? q.first : q.upper; s.dry = s.prop * (i === 0 ? q.dry1 : q.dryU); if (i === 0) s.thrustSL = s.thrustVac * q.sl; labChanged(); });
  for (const el of $$('[data-p]', st)) el.addEventListener('change', () => { const s = lab.stages[+el.dataset.p], v = Math.max(0.1, +el.value || 0.1) * 1000; s.dry *= v / s.prop; s.prop = v; labChanged(); });
  for (const el of $$('[data-t]', st)) el.addEventListener('change', () => { const s = lab.stages[+el.dataset.t], v = Math.max(1, +el.value || 1); if (+el.dataset.t === 0) { s.thrustVac *= v / s.thrustSL; s.thrustSL = v; } else { s.thrustSL = v; s.thrustVac = v; } labChanged(); });
  $('#lab-rm').disabled = lab.stages.length < 2;
  $('#lab-add').disabled = lab.stages.length > 4;
  $('#lab-bn').textContent = lab.bn;
  $('#lab-bt').value = lab.bt;
  $('#lab-thr-row').hidden = !(lab.bt === 'core' && lab.bn > 0);
  $('#lab-thr').value = Math.round(lab.throttle * 100);
  $('#lab-thr').style.setProperty('--fill', ((lab.throttle * 100 - 40) / 60 * 100) + '%');
  $('#lab-thr-v').textContent = Math.round(lab.throttle * 100) + '%';
  for (const b of $$('#lab-rec button')) b.setAttribute('aria-pressed', b.dataset.v === lab.recover);
  drawLabRocket();
  labCompute();
}
function labChanged() { labPristine = false; renderLab(); }
function drawLabRocket() {
  const dens = { k: 1030, h: 360, m: 830, s: 1800, y: 1180 }, preset = LAB_PRESETS[lab.preset];
  const d0 = Math.sqrt(lab.area / Math.PI) * 2;
  const segs = lab.stages.map((s, i) => { const dd = i === 0 ? d0 : Math.min(d0, d0 * 0.95); return [Math.max(1.2, (s.prop / dens[s.k]) * 1.2 / (Math.PI * (dd / 2) ** 2)), dd, s.k]; });
  segs.push([Math.max(3, d0 * 2.2), d0 * 1.05, 'f']);
  const bt = LAB_BOOSTERS[lab.bt];
  let boosters = null;
  if (lab.bn) boosters = bt.core ? { n: lab.bn, l: segs[0][0] + d0 * 1.1, d: d0, k: lab.stages[0].k, nose: 'ogive' } : { n: lab.bn, l: Math.max(4, (bt.prop / 1800) * 1.25 / (Math.PI * (bt.d / 2) ** 2)), d: bt.d, k: 's', nose: 'cone' };
  const c = { draw: { segs, boosters, legs: lab.recover !== 'none' }, est: [] };
  const box = $('#lab-draw'), W = box.clientWidth || 220, H = box.clientHeight || 360;
  const h = segs.reduce((a, s) => a + s[0], 0), k = Math.min((H - 40) / h, (W - 20) / widthOf(c.draw)), y0 = H - 26;
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Your rocket, roughly to scale"><line x1="0" x2="${W}" y1="${y0}" y2="${y0}" stroke="var(--ink3)" stroke-width="1.5"/>${rocketSVG(c, W / 2, y0, k)}<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="12.5" fill="var(--ink2)">about ${esc(F.len(h))} tall</text></svg>`;
}
function showLab(res, rocket) {
  $('#lab-out').classList.remove('busy');
  const pub = labPristine && lab.recover === 'none' && lab.bn === 0 ? LAB_PRESETS[lab.preset].pub : null;
  const L = res.LEO, f = L.f;
  const twr = f ? f.twr : 0;
  let html = '';
  if (!f || (!f.ok && L.payload === 0)) {
    const why = !f ? '' : f.why === 'pad' ? `Too heavy to leave the pad: its thrust is only ${F.twr(twr)} its weight. Add thrust or boosters, or take propellant out.` : 'It cannot reach orbit even empty. Add propellant to an upper stage, or another stage.';
    html = `<p class="warn">${why}</p>`;
    $('#lab-big').textContent = '0';
    $('#lab-big-pub').textContent = '';
    $('#lab-budget').innerHTML = '';
  } else {
    $('#lab-big').textContent = F.pay(L.payload / 1000);
    $('#lab-big-pub').innerHTML = pub && pub.LEO ? `Published: ${esc(F.pay(pub.LEO))} (model ${L.payload / 1000 / pub.LEO >= 1 ? '+' : ''}${Math.round((L.payload / 1000 / pub.LEO - 1) * 100)}%)` : `Thrust ÷ weight at liftoff ${F.twr(twr)}`;
    // where the delta-v went on the way to low orbit
    const v = P.VCIRC / 1000, spin = P.SPIN / 1000, g = f.gravity / 1000, dr = f.drag / 1000, sum = f.spent / 1000, mx = Math.max(v, sum);
    const row = (n, val, cls, sign) => `<tr><td>${n}</td><td>${sign}${val.toFixed(2)}</td><td><span class="dvbar ${cls}" style="width:${Math.max(1, Math.abs(val) / mx * 100)}%"></span></td></tr>`;
    $('#lab-budget').innerHTML = row('Orbital speed at 200 km', v, 'speed', '') + row('Earth\'s spin', -spin, 'help', '') + row('Lost to gravity and steering', g, 'cost', '+') + row('Lost to air drag', dr, 'hurt', '+') + `<tr class="sum"><td>The rocket supplies</td><td>${sum.toFixed(2)}</td><td>km/s of delta-v</td></tr>`;
  }
  const more = ['GTO', 'TLI', 'MARS'].map((t) => { const p = res[t].payload / 1000, pb = pub && pub[t]; return `<div class="brow"><span><b style="text-align:left">${ORB_NAME[t]}</b><small>${pb ? 'published ' + esc(F.pay(pb)) : '+' + (P.BEYOND[t] / 1000).toFixed(1) + ' km/s past low orbit'}</small></span><span class="track"><i style="width:${L.payload ? Math.max(1, p / (L.payload / 1000) * 100) : 0}%"></i></span><b>${p > 0 ? esc(F.pay(p)) : 'cannot'}</b></div>`; }).join('');
  $('#lab-more').innerHTML = html + more;
  // rocket equation, stage by stage, carrying the low-orbit payload
  const pay = L.payload, st = rocket.stages;
  let above = pay + (rocket.fairing || 0);
  const rowsEq = [];
  for (let i = st.length - 1; i >= 0; i--) { const s = st[i], m0 = above + s.dry + s.prop, m1 = above + s.dry; rowsEq.unshift({ i, m0, m1, isp: s.ispVac, dv: s.ispVac * G0 * Math.log(m0 / m1) }); above = m0; }
  if (rocket.boosters) { const b = rocket.boosters; rowsEq[0].note = `${b.n} booster${b.n > 1 ? 's' : ''} add ${F.mass(b.n * (b.prop + b.dry) / 1000)} at liftoff`; }
  $('#lab-eq').innerHTML = `<table class="data"><thead><tr><th>Stage</th><th class="n">Full</th><th class="n">Empty</th><th class="n">Isp</th><th class="n">Delta-v</th></tr></thead><tbody>${rowsEq.map((x) => `<tr><td>${esc(lab.stages[x.i].name)}${x.note ? `<br><small class="note">${esc(x.note)}</small>` : ''}</td><td class="n">${esc(F.mass(x.m0 / 1000))}</td><td class="n">${esc(F.mass(x.m1 / 1000))}</td><td class="n">${Math.round(x.isp)} s</td><td class="n">${(x.dv / 1000).toFixed(2)} km/s</td></tr>`).join('')}<tr><td><b>Total, ideal</b></td><td></td><td></td><td></td><td class="n"><b>${(rowsEq.reduce((a, x) => a + x.dv, 0) / 1000).toFixed(2)} km/s</b></td></tr></tbody></table><p class="note">Delta-v = Isp × 9.81 × ln(full ÷ empty), counting everything above a stage as its payload. The flight itself is simulated, not added up.</p>`;
  drawSweep();
}
function drawSweep() {
  const box = $('#lab-sweep'); if (!box || !lab) return;
  const W = box.clientWidth || 500, H = box.clientHeight || 240;
  const pts = Object.entries(sweepData.points || {}).map(([n, v]) => ({ n: +n, ...v })).sort((a, b) => a.n - b.n);
  const bt = LAB_BOOSTERS[lab.bt], nmax = bt.core ? 4 : 8;
  const L = 52, R = 20, T = 16, B = 40, pw = W - L - R, ph = H - T - B;
  const vmax = Math.max(1, ...pts.map((p) => p.LEO)) * 1.12 / 1000;
  const X = (n) => L + (n / nmax) * pw, Y = (v) => T + ph - (v / vmax) * ph;
  const raw = vmax / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s2) => s2 >= raw);
  let s = '';
  for (let v = 0; v <= vmax + 1e-9; v += step) s += `<line x1="${L}" x2="${L + pw}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--ink2)">${us() ? comma(v * 2.20462) + 'k' : trim(v, 2)}</text>`;
  s += `<text x="${L - 8}" y="${T - 3}" text-anchor="end" font-size="12" font-weight="500" fill="var(--ink2)">${us() ? 'lb' : 't'}</text>`;
  for (let n = 0; n <= nmax; n++) s += `<text x="${X(n)}" y="${H - 20}" text-anchor="middle" font-size="12.5" fill="${n === lab.bn ? 'var(--ink)' : 'var(--ink2)'}" font-weight="${n === lab.bn ? 800 : 500}">${n}</text>`;
  s += `<text x="${L + pw / 2}" y="${H - 3}" text-anchor="middle" font-size="12.5" font-weight="500" fill="var(--ink2)">number of ${bt.core ? 'side cores' : 'boosters'} (model)</text>`;
  [['LEO', 'var(--ink)'], ['GTO', 'var(--earth)']].forEach(([k2, col]) => {
    const p2 = pts.filter((p) => p[k2] > 0);
    if (p2.length > 1) s += `<path d="${p2.map((p, i) => (i ? 'L' : 'M') + X(p.n) + ',' + Y(p[k2] / 1000)).join(' ')}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
    for (const p of p2) s += `<circle cx="${X(p.n)}" cy="${Y(p[k2] / 1000)}" r="${p.n === lab.bn ? 6.5 : 4.5}" fill="${p.n === lab.bn ? 'var(--burn)' : col}" stroke="var(--panel)" stroke-width="2" data-tip="${p.n} ${bt.core ? 'side cores' : 'boosters'}: ${esc(ORB_NAME[k2])} ${esc(F.pay(p[k2] / 1000))}"/>`;
    const last = p2[p2.length - 1];
    if (last && W > 420) s += `<text x="${X(last.n) + 2}" y="${Y(last[k2] / 1000) - 10}" text-anchor="end" font-size="12.5" font-weight="500" fill="var(--ink)">${ORB_NAME[k2]}</text>`;
  });
  if (pts.length <= nmax) s += `<text x="${L + pw}" y="${T + 12}" text-anchor="end" font-size="12.5" fill="var(--ink2)">working out ${pts.length} of ${nmax + 1}…</text>`;
  box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Model payload against number of boosters">${s}</svg>`;
  for (const el of $$('[data-tip]', box)) { el.addEventListener('mousemove', (e) => showTip(esc(el.dataset.tip), e)); el.addEventListener('mouseleave', hideTip); }
}

/* ---------- lessons ---------- */
function applyLesson(i) {
  S.lesson = i;
  const l = LESSONS[i], s = l.set || {};
  if (s.sort) S.sort = s.sort; if (s.show) S.show = s.show; if (s.pick) S.pick = s.pick;
  if (s.cmp) S.cmp = s.cmp.slice();
  if (s.orbit) S.orbit = s.orbit; if (s.hi) S.hi = s.hi;
  S.orbCmp = false;
  if (s.fam) { S.fam = s.fam; S.cfg = s.cfg; }
  if (s.preset) { labLoad(s.preset); }
  go(l.view);
  scrollTo({ top: 0, behavior: 'smooth' });
}
function renderBrief() {
  const b = $('#brief');
  if (S.lesson < 0) { b.hidden = true; return; }
  const l = LESSONS[S.lesson];
  b.hidden = false;
  $('#brief-count').textContent = `Lesson ${S.lesson + 1} of ${LESSONS.length}`;
  $('#brief-title').textContent = l.title;
  $('#brief-text').innerHTML = l.text;
  $('#brief-prev').disabled = S.lesson === 0;
  $('#brief-next').disabled = S.lesson === LESSONS.length - 1;
  $('#brief-onward').textContent = S.lesson === LESSONS.length - 1 ? 'Finish' : 'Next lesson';
}

/* ---------- wiring ---------- */
$('#lu-sort').addEventListener('change', (e) => { S.sort = e.target.value; renderLineup(); });
for (const b of $$('#lu-show button')) b.addEventListener('click', () => { S.show = b.dataset.v; const list = shown(); if (!list.some((r) => r.id === S.pick) && list.length) S.pick = list[0].id; renderLineup(); });
$('#orb-hi').addEventListener('change', (e) => { S.hi = e.target.value; renderOrbits(); });
$('#orb-all').addEventListener('click', () => { S.orbAll = !S.orbAll; renderOrbits(); });
$('#lab-preset').addEventListener('change', (e) => { labLoad(e.target.value); renderLab(); });
$('#lab-add').addEventListener('click', () => { const top = lab.stages[lab.stages.length - 1]; const prop = Math.max(200, top.prop * 0.22); lab.stages.push({ name: 'Stage ' + (lab.stages.length + 1), k: 'h', prop, dry: prop * 0.11, thrustSL: Math.max(5, top.thrustVac * 0.12), thrustVac: Math.max(5, top.thrustVac * 0.12), isp: 450 }); labChanged(); });
$('#lab-rm').addEventListener('click', () => { if (lab.stages.length > 1) { lab.stages.pop(); labChanged(); } });
$('#lab-bminus').addEventListener('click', () => { lab.bn = Math.max(0, lab.bn - 1); labChanged(); });
$('#lab-bplus').addEventListener('click', () => { lab.bn = Math.min(LAB_BOOSTERS[lab.bt].core ? 4 : 8, lab.bn + 1); labChanged(); });
$('#lab-bt').addEventListener('change', (e) => { lab.bt = e.target.value; if (LAB_BOOSTERS[lab.bt].core) lab.bn = Math.min(lab.bn, 4); labChanged(); });
$('#lab-thr').addEventListener('change', (e) => { lab.throttle = +e.target.value / 100; labChanged(); });
$('#lab-thr').addEventListener('input', (e) => { $('#lab-thr-v').textContent = e.target.value + '%'; e.target.style.setProperty('--fill', ((e.target.value - 40) / 60 * 100) + '%'); });
for (const b of $$('#lab-rec button')) b.addEventListener('click', () => { lab.recover = b.dataset.v; labChanged(); });
$('#lab-reset').addEventListener('click', () => { labLoad(lab.preset); renderLab(); });
$('#start-lessons').addEventListener('click', () => applyLesson(S.lesson < 0 ? 0 : S.lesson));
$('#brief-prev').addEventListener('click', () => applyLesson(Math.max(0, S.lesson - 1)));
$('#brief-next').addEventListener('click', () => applyLesson(Math.min(LESSONS.length - 1, S.lesson + 1)));
$('#brief-onward').addEventListener('click', () => { if (S.lesson === LESSONS.length - 1) { S.lesson = -1; renderBrief(); } else applyLesson(S.lesson + 1); });
$('#brief-close').addEventListener('click', () => { S.lesson = -1; renderBrief(); });
for (const b of $$('#units button')) b.addEventListener('click', () => { S.units = b.dataset.v; store.set('units', S.units); for (const x of $$('#units button')) x.setAttribute('aria-pressed', x.dataset.v === S.units); b.closest('details').open = false; render(); });
for (const x of $$('#units button')) x.setAttribute('aria-pressed', x.dataset.v === S.units);
$('#legend').innerHTML = Object.values(PROP).map((p) => `<span title="${esc(p.full)}"><i class="${p.css}"></i>${p.name}</span>`).join('');
$('#prop-notes').innerHTML = Object.values(PROP).map((p) => `<li><i class="${p.css}"></i><span><b>${p.name}</b>: ${esc(p.why)}</span></li>`).join('');
addEventListener('hashchange', route);
let rz = 0, lastW = 0;
const ro = new ResizeObserver((entries) => {
  const w = Math.round(entries[0].contentRect.width);
  if (w === lastW) return;            // only a change of width needs a redraw
  lastW = w;
  cancelAnimationFrame(rz);
  rz = requestAnimationFrame(() => { if (S.view === 'lab') { drawLabRocket(); drawSweep(); } else render(); });
});
ro.observe(document.body);
route();
// Light and dark: starts from the device setting, then remembers the choice
(() => {
  const root = document.documentElement, btn = $('#theme');
  const sys = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const apply = (t) => { root.dataset.theme = t; btn.textContent = t === 'dark' ? 'Light' : 'Dark'; btn.setAttribute('aria-label', t === 'dark' ? 'Switch to the light look' : 'Switch to the dark look'); };
  apply(store.get('theme', null) || sys());
  btn.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', t); apply(t); render(); });
})();
}
