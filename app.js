'use strict';
/* =========================================================
   GaByFiT · app.js
   Estado en localStorage + vistas renderizadas con plantillas
   ========================================================= */

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const todayIso = () => iso(new Date());
const dowIdx = (d) => (d.getDay() + 6) % 7; // 0 = lunes
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const DAYS_S = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MON_S = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, dec = 0) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' }).format(Number.isFinite(n) ? n : 0);
const eur = (n) => fmt(n, 2) + ' €';
const clone = (o) => JSON.parse(JSON.stringify(o));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = (d) => `${cap(DAYS[dowIdx(d)])}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
const monthYear = (d) => `${cap(MONTHS[d.getMonth()])} ${d.getFullYear()}`;
const fmtMonth = (s) => { const [y, m] = s.split('-').map(Number); return `${MON_S[m - 1]} ${y}`; };

/* ---------- Iconos ---------- */
const IC = {
  inicio: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  entreno: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  dieta: '<path d="M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M9 3v6M17 3c-2.2 1.6-3 4-3 7h3v11"/>',
  evolucion: '<path d="M5 21V12M12 21V4M19 21v-6"/>',
  mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const GEAR = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

/* ---------- Estado por defecto ---------- */
function seedWeights() {
  const out = [];
  const end = new Date(2026, 11, 20);
  for (let i = 60; i >= 0; i--) {
    const t = (60 - i) / 60;
    let kg = 105.2 - (105.2 - 101.5) * t + (i > 0 ? Math.sin(i * 1.7) * 0.35 : 0);
    kg = Math.round(kg * 10) / 10;
    const e = { date: iso(addDays(end, -i)), kg };
    if (i % 10 === 0) e.fat = Math.round((29.6 - (29.6 - 27.9) * t) * 10) / 10;
    out.push(e);
  }
  return out;
}

const DEFAULT_STATE = {
  profile: {
    name: 'Gabriel Gómez Serna', badge: '03120-A24', height: 189, weight: 101.5, goalWeight: 95.0,
    kcalTarget: 1900, proteinTarget: 180, carbsTarget: 190, fatTarget: 63
  },
  shifts: {
    weekStartDay: 'Martes', cycleDays: 7,
    colors: { manana: '#eab308', tarde: '#f97316', noche: '#8b5cf6', libre: '#22c55e', ap: '#38bdf8', vacaciones: '#ec4899' },
    overrides: {},
    // Extras (editables en Agenda): martes que inicia el ciclo y rotación semanal
    anchor: '2026-12-15',
    pattern: ['manana', 'libre', 'tarde', 'libre']
  },
  economy: {
    accounts: [
      { name: 'Openbank Remunerada (...3097)', balance: 13000.00, type: 'Ahorro' },
      { name: 'BBVA Principal', balance: 519.42, type: 'Corriente' },
      { name: 'Openbank Corriente (...2459)', balance: 6.41, type: 'Corriente' },
      { name: 'BBVA Conjunta (400€/m comunes)', balance: 20.04, type: 'Conjunta' },
      { name: 'BBVA Plan Pensiones', balance: 983.26, type: 'Inversión' }
    ],
    loans: [
      { name: 'Préstamo Tesla Model 3 (-0902)', pending: 23192.39, quota: 499.95, tin: 4.45, end: '2031-02' },
      { name: 'Préstamo Personal BBVA (-1787)', pending: 2264.52, quota: 257.10, tin: 5.20, end: '2027-08' }
    ],
    installments: [
      { entity: 'Cofidis (...0501)', item: 'Televisión', quota: 37.46, pending: 112.34, remaining: 3, end: '2027-03-02', tin: '18,00%' },
      { entity: 'Sabadell Consumer (...3422)', item: 'Abono Elche C.F.', quota: 97.22, pending: 486.12, remaining: 5, end: '2027-05-01', tin: '0,00%' },
      { entity: 'Oney (12x)', item: 'Lavavajillas', quota: 31.09, pending: 279.81, remaining: 9, end: '2027-08-24', tin: '0,00%' },
      { entity: 'CaixaBank VISA FNAC', item: 'Apple Watch Ultra (899€ / 30m)', quota: 29.96, pending: 809.00, remaining: 27, end: '2029-03-31', tin: '0,00%' }
    ],
    income2026: { brutoAyto: 33561.68, netoAyto: 23845.27, netoINSS: 19698.31, horasExtras: 4854.77, irpfBase: 20.37, aportacionConjunta: 400.00 },
    expenses: [] // gastos extra: {name, amount, cat}
  },
  garage: [
    { name: 'Tesla Model 3 (LFP CATL)', note: 'Cargar al 100% 1 vez/semana para calibración BMS LFP.' },
    { name: 'Peugeot 3008 GT Line (2018)', note: 'Préstamo amortizado. Mantenimiento anual al día.' },
    { name: 'Orbea Oiz 29" (2023)', note: 'Boost / Micro Spline. Revisar líquido tubeless y cadena.' }
  ],

  /* ---- Extras de la app (no sustituyen nada del objeto base) ---- */
  cycleStart: '2027-01-04',
  goal: { startWeight: 112.6 },
  weightLog: seedWeights(),
  garageReminders: [
    { id: 'r1', vehicle: 0, title: 'Carga al 100% (calibración BMS)', every: 7, last: null },
    { id: 'r2', vehicle: 1, title: 'Mantenimiento anual', every: 365, last: null },
    { id: 'r3', vehicle: 2, title: 'Revisar tubeless y cadena', every: 30, last: null }
  ],
  plan: {
    /* Clave por fecha 'AAAA-MM-DD' (prioridad) o por día de la semana '0'..'6' (0 = lunes) */
    workouts: {
      '0': { name: 'Pierna', focus: 'Fuerza', min: 60, emoji: '🦵', exercises: [
        { name: 'Sentadilla Smith', sets: '4 x 10', load: '70 kg', emoji: '🏋️' },
        { name: 'Prensa de piernas', sets: '4 x 12', load: '90 kg', emoji: '🦵' },
        { name: 'Extensión cuádriceps', sets: '3 x 15', load: '50 kg', emoji: '⚙️' },
        { name: 'Curl femoral', sets: '3 x 15', load: '45 kg', emoji: '⚙️' } ] },
      '1': { name: 'Empuje', focus: 'Pecho · hombro · tríceps', min: 60, emoji: '💪', exercises: [
        { name: 'Press banca', sets: '4 x 8', load: '60 kg', emoji: '🏋️' },
        { name: 'Press inclinado mancuernas', sets: '3 x 10', load: '24 kg', emoji: '🏋️' },
        { name: 'Elevaciones laterales', sets: '4 x 15', load: '10 kg', emoji: '💪' },
        { name: 'Fondos / tríceps polea', sets: '3 x 12', load: '30 kg', emoji: '💪' } ] },
      '2': { name: 'Cardio suave', focus: 'Zona 2', min: 40, emoji: '🫀', exercises: [
        { name: 'Cinta / elíptica', sets: '1 x 40 min', load: 'Z2', emoji: '🏃' } ] },
      '3': { name: 'Tirón', focus: 'Espalda · bíceps', min: 60, emoji: '🧗', exercises: [
        { name: 'Jalón al pecho', sets: '4 x 10', load: '60 kg', emoji: '🏋️' },
        { name: 'Remo con barra', sets: '4 x 8', load: '55 kg', emoji: '🏋️' },
        { name: 'Remo en polea', sets: '3 x 12', load: '50 kg', emoji: '⚙️' },
        { name: 'Curl bíceps', sets: '3 x 12', load: '14 kg', emoji: '💪' } ] },
      '4': { name: 'Full body ligero', focus: 'Mantenimiento', min: 45, emoji: '🔥', exercises: [
        { name: 'Peso muerto rumano', sets: '3 x 10', load: '60 kg', emoji: '🏋️' },
        { name: 'Press militar', sets: '3 x 10', load: '30 kg', emoji: '🏋️' },
        { name: 'Zancadas', sets: '3 x 12', load: '16 kg', emoji: '🦵' } ] },
      '5': { name: 'Bici MTB', focus: 'Orbea Oiz', min: 90, emoji: '🚵', exercises: [
        { name: 'Salida en bici', sets: '1 x 90 min', load: 'Z2-Z3', emoji: '🚵' } ] },
      '6': { name: 'Descanso', focus: 'Recuperación', min: 0, emoji: '😴', exercises: [] }
    },
    meals: {
      default: [
        { name: 'Desayuno', kcal: 420, p: 32, c: 48, f: 12, items: 'Avena, huevos y fruta' },
        { name: 'Comida', kcal: 620, p: 52, c: 64, f: 20, items: 'Pollo, arroz y verduras' },
        { name: 'Merienda', kcal: 280, p: 30, c: 25, f: 8, items: 'Yogur proteico y frutos rojos' },
        { name: 'Cena', kcal: 522, p: 55, c: 40, f: 20, items: 'Salmón, patata y ensalada' }
      ]
    }
  },
  shopping: [
    { id: 's1', name: 'Pollo', price: 7.5, done: true },
    { id: 's2', name: 'Huevos', price: 3.2, done: true },
    { id: 's3', name: 'Arroz', price: 1.8, done: true },
    { id: 's4', name: 'Tomate', price: 2.4, done: false },
    { id: 's5', name: 'Pimiento', price: 1.9, done: false },
    { id: 's6', name: 'Lechuga', price: 1.2, done: false },
    { id: 's7', name: 'Jamón York', price: 3.1, done: false },
    { id: 's8', name: 'Queso', price: 3.9, done: false },
    { id: 's9', name: 'Pan integral', price: 1.8, done: false },
    { id: 's10', name: 'Fruta de temporada', price: 4.5, done: false }
  ],
  checks: {},
  extraMeals: {},
  photos: [],
  avatar: null
};

/* ---------- Persistencia ---------- */
const STORAGE_KEY = 'gabyfit.state.v1';
let state;

function merge(base, over) {
  if (over === undefined) return base;
  if (base === null || typeof base !== 'object' || Array.isArray(base)) return over;
  if (over === null || typeof over !== 'object' || Array.isArray(over)) return over;
  const out = { ...base };
  for (const k of Object.keys(over)) out[k] = k in base ? merge(base[k], over[k]) : over[k];
  return out;
}
function load() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { saved = null; }
  state = merge(clone(DEFAULT_STATE), saved || {});
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { toast('No se pudo guardar: almacenamiento lleno'); }
}

/* ---------- Estado de interfaz ---------- */
const ui = {
  view: 'inicio',
  range: { entreno: 'hoy', dieta: 'hoy' },
  date: todayIso(),
  evo: '1M',
  brush: null,
  agendaWeek: null,
  calMode: 'b2n',
  calc: { bruto: null, irpf: null, ss: 6.5, pagas: 12 }
};
const timer = { total: 90, left: 90, running: false, end: 0 };
let tick = null;

/* ---------- Datos derivados ---------- */
const weightSorted = () => [...state.weightLog].sort((a, b) => a.date.localeCompare(b.date));
function currentWeight() { const w = weightSorted(); return w.length ? w[w.length - 1].kg : state.profile.weight; }
function prevWeight() { const w = weightSorted(); return w.length > 1 ? w[w.length - 2].kg : currentWeight(); }
function lastFat() { const w = weightSorted().filter((x) => x.fat != null); return w.length ? w[w.length - 1].fat : null; }
const lookup = (map, date) => map[date] || map[String(dowIdx(parse(date)))] || map.default || null;
const workoutFor = (date) => lookup(state.plan.workouts, date);
const mealsFor = (date) => lookup(state.plan.meals, date) || [];
const isChk = (date, k) => !!(state.checks[date] && state.checks[date][k]);
function toggleChk(date, k) {
  state.checks[date] = state.checks[date] || {};
  state.checks[date][k] = !state.checks[date][k];
  if (!state.checks[date][k]) delete state.checks[date][k];
  if (!Object.keys(state.checks[date]).length) delete state.checks[date];
  save();
}
function workoutProgress(date) {
  const w = workoutFor(date); const n = w ? w.exercises.length : 0;
  const d = w ? w.exercises.filter((_, i) => isChk(date, 'ex' + i)).length : 0;
  return { done: d, total: n, pct: n ? (d / n) * 100 : 0 };
}
function nutrition(date) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  mealsFor(date).forEach((m, i) => { if (isChk(date, 'm' + i)) { t.kcal += m.kcal; t.p += m.p || 0; t.c += m.c || 0; t.f += m.f || 0; } });
  (state.extraMeals[date] || []).forEach((m) => { t.kcal += m.kcal; t.p += m.p || 0; t.c += m.c || 0; t.f += m.f || 0; });
  return t;
}
function cycleInfo(date) {
  const d = diffDays(state.cycleStart, date);
  const s = parse(state.cycleStart);
  const lbl = `${s.getDate()} ${MON_S[s.getMonth()]}`;
  if (d < 0) return `⏳ El ciclo empieza el ${lbl} · faltan ${-d} día${-d === 1 ? '' : 's'}`;
  return `🔁 Ciclo desde el ${lbl} · día ${d + 1} · semana ${Math.floor(d / 7) + 1}`;
}

/* ---------- Gráficos SVG ---------- */
function ring(pct, { size = 120, stroke = 12, color = 'url(#gGold)', id = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - clamp(pct, 0, 100) / 100), m = size / 2;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="${stroke}"/>
    <circle ${id ? `id="${id}"` : ''} cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${m} ${m})"/></svg>`;
}

function lineChart(series, { w = 340, h = 180 } = {}) {
  const all = series.flatMap((s) => s.pts);
  if (all.length < 2) return '<div class="empty">Aún no hay suficientes datos</div>';
  const hasR = series.some((s) => s.axis === 'r');
  const L = 38, R = hasR ? 38 : 12, T = 14, B = 24;
  const t0 = Math.min(...all.map((p) => p.t)), t1 = Math.max(...all.map((p) => p.t));
  const X = (t) => L + (t1 === t0 ? 0 : (t - t0) / (t1 - t0)) * (w - L - R);
  const ax = {};
  for (const side of ['l', 'r']) {
    const v = series.filter((s) => (s.axis || 'l') === side).flatMap((s) => s.pts.map((p) => p.v));
    if (v.length) { let lo = Math.min(...v), hi = Math.max(...v); const pd = (hi - lo) * 0.2 || 1; ax[side] = { lo: lo - pd, hi: hi + pd }; }
  }
  const Y = (side, v) => T + (1 - (v - ax[side].lo) / (ax[side].hi - ax[side].lo)) * (h - T - B);
  let g = '';
  for (let i = 0; i < 4; i++) {
    const y = T + (i / 3) * (h - T - B);
    g += `<line x1="${L}" x2="${w - R}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.07)"/>`;
    const lv = ax.l.hi - (i / 3) * (ax.l.hi - ax.l.lo);
    g += `<text x="${L - 6}" y="${y + 4}" text-anchor="end" fill="#9aa4bb" font-size="11">${fmt(lv, 0)}</text>`;
    if (ax.r) {
      const rv = ax.r.hi - (i / 3) * (ax.r.hi - ax.r.lo);
      g += `<text x="${w - R + 6}" y="${y + 4}" fill="#facc15" font-size="11">${fmt(rv, 0)}%</text>`;
    }
  }
  const xl = [t0, (t0 + t1) / 2, t1].map((t, i) => {
    const d = new Date(t);
    return `<text x="${X(t)}" y="${h - 6}" text-anchor="${i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}" fill="#9aa4bb" font-size="11">${d.getDate()} ${MON_S[d.getMonth()]}</text>`;
  }).join('');
  let body = '';
  series.forEach((s, si) => {
    const side = s.axis || 'l';
    if (!s.pts.length) return;
    const pts = s.pts.map((p) => [X(p.t), Y(side, p.v)]);
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    if (s.area) body += `<path d="${path} L${pts[pts.length - 1][0].toFixed(1)} ${h - B} L${pts[0][0].toFixed(1)} ${h - B} Z" fill="url(#gArea)"/>`;
    body += `<path d="${path}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (pts.length <= 40) pts.forEach((p) => { body += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${s.color}"/>`; });
    if (si === 0 && s.label) {
      const lp = pts[pts.length - 1]; const bx = clamp(lp[0] - 38, L, w - R - 76);
      body += `<rect x="${bx}" y="${lp[1] - 34}" width="76" height="24" rx="9" fill="rgba(70,90,150,.75)" stroke="rgba(255,255,255,.2)"/>
        <text x="${bx + 38}" y="${lp[1] - 17}" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${s.label}</text>
        <circle cx="${lp[0]}" cy="${lp[1]}" r="5" fill="#fff" stroke="${s.color}" stroke-width="2.5"/>`;
    }
  });
  return `<svg class="chart" viewBox="0 0 ${w} ${h}">${g}${xl}${body}</svg>`;
}

function donut(parts, { size = 150, stroke = 26, center = '' } = {}) {
  const total = parts.reduce((a, p) => a + p.v, 0) || 1;
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, m = size / 2;
  let acc = 0;
  const arcs = parts.map((p) => {
    const len = (p.v / total) * c;
    const el = `<circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${p.color}" stroke-width="${stroke}" stroke-dasharray="${Math.max(len - 2, 0.5).toFixed(2)} ${(c - len + 2).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}"/>`;
    acc += len; return el;
  }).join('');
  return `<div class="ringwrap"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><g transform="rotate(-90 ${m} ${m})">${arcs}</g></svg><div class="rc">${center}</div></div>`;
}

function monthGrid(dateIso, cellFn, { startMonday = true, cls = '' } = {}) {
  const d = parse(dateIso), y = d.getFullYear(), mo = d.getMonth();
  const first = new Date(y, mo, 1), n = new Date(y, mo + 1, 0).getDate();
  const off = startMonday ? dowIdx(first) : (dowIdx(first) - 1 + 7) % 7;
  const heads = startMonday ? DAYS_S : ['M', 'X', 'J', 'V', 'S', 'D', 'L'];
  let h = heads.map((x) => `<div class="h">${x}</div>`).join('');
  for (let i = 0; i < off; i++) h += '<div class="c e"></div>';
  for (let day = 1; day <= n; day++) h += cellFn(iso(new Date(y, mo, day)), day);
  return `<div class="cal ${cls}">${h}</div>`;
}

/* ---------- Componentes ---------- */
const topbar = (title, back = true) => `<div class="topbar">${back ? '<button class="back" data-act="go" data-v="mas" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' : ''}<h2>${esc(title)}</h2></div>`;
const seg = (tab, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="range" data-tab="${tab}" data-v="${v}" class="${ui.range[tab] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const chkBtn = (on, k) => `<button class="chk ${on ? 'on' : ''}" data-act="chk" data-k="${k}" aria-label="Marcar">${CHECK}</button>`;

function dateStrip() {
  const d = parse(ui.date), start = addDays(d, -dowIdx(d)), t = todayIso();
  let chips = '';
  for (let i = 0; i < 7; i++) {
    const x = addDays(start, i), xi = iso(x);
    chips += `<button class="dchip ${xi === ui.date ? 'on' : ''} ${xi === t ? 'today' : ''}" data-act="date" data-v="${xi}">${DAYS_S[i]}<b>${x.getDate()}</b></button>`;
  }
  return `<div class="strip"><button class="arrow" data-act="dateShift" data-v="-7">‹</button><div class="days">${chips}</div><button class="arrow" data-act="dateShift" data-v="7">›</button></div>
    <div class="cycle">${cycleInfo(ui.date)}</div>`;
}

/* ---------- Mensaje motivador diario ---------- */
/* [[texto]] = acento dorado. Rota cada día; añade frases según turno y entrenamiento. */
const MSG_GENERIC = [
  '¡Vamos a por el día, [[GaBy]]!',
  'Disciplina y constancia. [[¡A por ello!]]',
  'Hoy toca sumar: [[cuerpo, mente y finanzas]] bajo control',
  'Lo que haces hoy es [[lo que serás]] mañana',
  'Un día más, un paso más. [[Sin excusas]], GaBy'
];
const MSG_SHIFT = {
  manana: ['Turno de mañana: [[arriba y con energía]], GaBy', 'Mañana de servicio: [[cabeza fría]] y buen ritmo'],
  tarde: ['Turno de tarde: aprovecha la mañana para [[sumar]]', 'Tarde de servicio: [[constancia]] y calma'],
  noche: ['Turno de noche: [[descansa bien]] y cuídate, GaBy', 'Noche por delante: [[hidrata, come bien]] y a por ello'],
  libre: ['Día libre: [[recarga]] y suma para ti', 'Hoy es tuyo: [[cuerpo y familia]] primero'],
  ap: ['Día de asuntos propios: [[haz que cuente]]'],
  vacaciones: ['Vacaciones: [[desconecta]] sin soltar el hábito']
};
const MSG_WORKOUT = ['Hoy toca [[entrenar]]: cada serie cuenta, GaBy', 'Entreno en agenda: [[hazlo ahora]], el resto viene solo'];
function dailyMessage(d) {
  const di = iso(d), yday = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const w = workoutFor(di);
  const pool = [...MSG_GENERIC, ...(MSG_SHIFT[shiftFor(di)] || []), ...(w && w.exercises.length ? MSG_WORKOUT : [])];
  const msg = pool[yday % pool.length];
  return esc(msg).replace(/\[\[(.+?)\]\]/g, '<span class="gold">$1</span>');
}

/* ---------- Vistas ---------- */
const views = {};

views.inicio = function () {
  const p = state.profile, t = todayIso(), now = new Date();
  const w = currentWeight(), delta = w - prevWeight();
  const nut = nutrition(t), wk = workoutFor(t);
  const pending = state.shopping.filter((i) => !i.done);
  const log = weightSorted().filter((x) => diffDays(x.date, t) <= 30 && diffDays(x.date, t) >= 0);
  const chart = lineChart([{ pts: log.map((x) => ({ t: parse(x.date).getTime(), v: x.kg })), color: '#3b82f6', area: true, label: fmt(w, 1) + ' kg' }], { h: 170 });
  const g = state.goal.startWeight, goalPct = clamp(((g - w) / (g - p.goalWeight)) * 100, 0, 100);
  const arrow = delta <= 0 ? '↓' : '↑';
  return `
  <div class="hdr">
    <button class="avatar" data-act="avatar" aria-label="Cambiar foto"><img src="${state.avatar || 'avatar.png'}" alt="GaByFiT"></button>
    <div class="brand"><h1>GaBy<i>FiT</i></h1><p>Tu centro de control personal</p></div>
    <button class="gear" data-act="go" data-v="ajustes" aria-label="Ajustes">${GEAR}</button>
  </div>
  <div class="hello"><h2>${dailyMessage(now)}</h2><p>${longDate(now)}</p></div>
  <div class="row2">
    <div class="card kpi blue"><span class="ico">⚖️</span>
      <div class="val">${fmt(w, 1)}<small>kg</small></div>
      <div class="${delta <= 0 ? 'down' : 'up'}">${arrow} ${fmt(Math.abs(delta), 1)} kg</div>
      <div class="lbl">Peso actual</div></div>
    <div class="card kpi warm"><span class="ico">🔥</span>
      <div class="val">${fmt(nut.kcal)}<small>kcal</small></div>
      <div class="lbl">Objetivo: ${fmt(p.kcalTarget)}</div>
      <div class="bar"><i style="width:${clamp((nut.kcal / p.kcalTarget) * 100, 0, 100)}%"></i></div></div>
  </div>
  <div class="row2">
    <button class="card tile workout" data-act="nav" data-v="entreno"><span class="ti">🏋️</span><span class="tt"><span>Entrenamiento</span><b>${esc(wk ? wk.name : 'Libre')}</b><span>Hoy · ${wk ? wk.min : 0} min</span></span><span class="chev">›</span></button>
    <button class="card tile shop" data-act="go" data-v="compras"><span class="ti">🛒</span><span class="tt"><span>Compras</span><b>${pending.length} productos</b></span><span class="chev">›</span></button>
  </div>
  <div class="card mt"><div class="sum"><h3>Tu progreso</h3><span class="sub">Últimos 30 días</span></div>${chart}</div>
  <div class="sect sm">Accesos rápidos</div>
  <div class="quick">
    <button data-act="nav" data-v="entreno"><span class="q c1">🏋️</span>Entreno</button>
    <button data-act="nav" data-v="dieta"><span class="q c2">🍴</span>Dieta</button>
    <button data-act="nav" data-v="evolucion"><span class="q c3">📊</span>Evolución</button>
    <button data-act="go" data-v="compras"><span class="q c4">🛒</span>Compra</button>
    <button data-act="go" data-v="agenda"><span class="q c5">📅</span>Agenda</button>
  </div>
  <div class="card goal mt2"><span class="gi">🏆</span>
    <div class="gt"><b>Objetivo: &lt; ${fmt(p.goalWeight, 0)} kg</b><span>Tú puedes conseguirlo 💪</span></div>
    <div class="ringwrap">${ring(goalPct, { size: 74, stroke: 8 })}<div class="rc"><b style="font-size:17px">${fmt(goalPct)}%</b></div></div></div>`;
};

function timerCard() {
  const pr = [30, 60, 90, 120].map((s) => `<button data-act="tpreset" data-v="${s}" class="${timer.total === s ? 'on' : ''}">${s}s</button>`).join('');
  const pct = (timer.left / timer.total) * 100;
  return `<div class="card timer mt"><div class="ringwrap">${ring(pct, { size: 86, stroke: 8, color: 'url(#gGreen)', id: 'timerArc' })}<div class="rc"><b id="timerTxt" style="font-size:19px">${mmss(timer.left)}</b></div></div>
    <div class="tb"><div class="sub" style="margin-bottom:6px">⏱ Descanso entre series</div><div class="presets">${pr}</div>
    <div class="ctl"><button class="go" data-act="ttoggle" id="timerBtn">${timer.running ? 'Pausa' : 'Iniciar'}</button><button data-act="treset">Reiniciar</button></div></div></div>`;
}
const mmss = (sec) => { const s = Math.ceil(sec); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };

views.entreno = function () {
  const r = ui.range.entreno;
  let h = topbar('Entrenamiento', false) + seg('entreno', [['hoy', 'Hoy'], ['semana', 'Semana'], ['mes', 'Mes']]) + dateStrip();
  const date = ui.date, wk = workoutFor(date);
  if (r === 'hoy') {
    if (!wk) return h + '<div class="card empty">No hay entrenamiento planificado para este día.<br>Impórtalo en Más › Ajustes.</div>';
    const pr = workoutProgress(date);
    h += `<div class="card hero"><span class="bg">${wk.emoji || '🏋️'}</span><h3>${esc(wk.name)}</h3><p>Enfoque: ${esc(wk.focus || '')}</p><p>${wk.min} min</p></div>`;
    if (!wk.exercises.length) return h + '<div class="card empty mt">Día de descanso 😴</div>';
    h += `<div class="sect sm" style="display:flex;justify-content:space-between"><span>Ejercicios (${pr.done}/${pr.total})</span><span class="sub">${fmt(pr.pct)}%</span></div><div class="card" style="padding:6px 14px">`;
    wk.exercises.forEach((e, i) => {
      h += `<div class="ex"><span class="thumb">${e.emoji || '🏋️'}</span><div class="et"><b>${esc(e.name)}</b><span>${esc(e.sets)} · ${esc(e.load)}</span></div>${chkBtn(isChk(date, 'ex' + i), 'ex' + i)}</div>`;
    });
    h += `</div>${timerCard()}<div class="mt"><button class="btn-gold" data-act="nextEx" ${pr.done === pr.total ? 'disabled' : ''}>${pr.done === pr.total ? '✓ Entrenamiento completado' : '▶ Continuar entrenamiento'}</button></div>`;
  } else if (r === 'semana') {
    const start = addDays(parse(date), -dowIdx(parse(date)));
    h += '<div class="card" style="padding:4px 14px">';
    for (let i = 0; i < 7; i++) {
      const x = addDays(start, i), xi = iso(x), w = workoutFor(xi), pr = workoutProgress(xi);
      h += `<button class="wrow" data-act="dateGo" data-tab="entreno" data-v="${xi}"><span class="wd">${DAYS_S[i]}<small>${x.getDate()}/${x.getMonth() + 1}</small></span><span class="wm"><b>${w ? esc(w.name) : '—'}</b><div class="bar g"><i style="width:${pr.pct}%"></i></div></span><span class="wv">${pr.total ? pr.done + '/' + pr.total : ''}</span></button>`;
    }
    h += '</div>';
  } else {
    h += monthCard((xi) => { const pr = workoutProgress(xi); return pr.total && pr.done === pr.total ? 'full' : pr.done ? 'part' : ''; }, 'entreno');
  }
  return h;
};

function monthCard(statusFn, tab) {
  const d = parse(ui.date), t = todayIso();
  return `<div class="card"><div class="mhead"><button data-act="monthShift" data-v="-1">‹</button><b>${monthYear(d)}</b><button data-act="monthShift" data-v="1">›</button></div>` +
    monthGrid(ui.date, (xi, day) => `<button class="c ${xi === t ? 't' : ''} ${xi === ui.date ? 's' : ''} ${statusFn(xi)}" data-act="dateGo" data-tab="${tab}" data-v="${xi}">${day}<i></i></button>`) + '</div>';
}

const MEAL_EMO = ['🍳', '🍝', '🍓', '🐟'];
views.dieta = function () {
  const p = state.profile, r = ui.range.dieta, date = ui.date;
  let h = topbar('Nutrición', false) + seg('dieta', [['hoy', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']]) + dateStrip();
  if (r === 'hoy') {
    const n = nutrition(date), meals = mealsFor(date), extras = state.extraMeals[date] || [];
    const pct = (n.kcal / p.kcalTarget) * 100;
    h += `<div class="card dietTop"><div class="ringwrap">${ring(pct, { size: 128, stroke: 13, color: 'url(#gGreen)' })}<div class="rc"><b style="font-size:22px">${fmt(n.kcal)}<small>kcal</small></b><small>de ${fmt(p.kcalTarget)}</small></div></div>
      <div class="macros">
        <div><i class="dot" style="background:#3b82f6"></i><span>Proteínas</span><b>${fmt(n.p)}/${p.proteinTarget} g</b></div>
        <div><i class="dot" style="background:#22c55e"></i><span>Carbs</span><b>${fmt(n.c)}/${p.carbsTarget} g</b></div>
        <div><i class="dot" style="background:#f59e0b"></i><span>Grasas</span><b>${fmt(n.f)}/${p.fatTarget} g</b></div></div></div>`;
    meals.forEach((m, i) => {
      h += `<div class="meal"><span class="mi m${i % 4}">${MEAL_EMO[i % 4]}</span><div class="mt"><b>${esc(m.name)}</b><span class="k">${fmt(m.kcal)} kcal</span><small>${esc(m.items || '')}${m.p ? ` · P${m.p} C${m.c} G${m.f}` : ''}</small></div>${chkBtn(isChk(date, 'm' + i), 'm' + i)}</div>`;
    });
    extras.forEach((m, i) => {
      h += `<div class="meal"><span class="mi mx">🍽️</span><div class="mt"><b>${esc(m.name)}</b><span class="k">${fmt(m.kcal)} kcal</span><small>Añadido · P${m.p || 0} C${m.c || 0} G${m.f || 0}</small></div><button class="xbtn" data-act="delMeal" data-i="${i}" aria-label="Quitar">✕</button></div>`;
    });
    h += `<div class="mt"><button class="btn-ghost" style="width:100%" data-act="addMeal">Añadir comida +</button></div>`;
  } else if (r === 'semana') {
    const start = addDays(parse(date), -dowIdx(parse(date)));
    h += '<div class="card" style="padding:4px 14px">';
    for (let i = 0; i < 7; i++) {
      const x = addDays(start, i), xi = iso(x), n = nutrition(xi);
      h += `<button class="wrow" data-act="dateGo" data-tab="dieta" data-v="${xi}"><span class="wd">${DAYS_S[i]}<small>${x.getDate()}/${x.getMonth() + 1}</small></span><span class="wm"><b>${fmt(n.kcal)} kcal</b><div class="bar"><i style="width:${clamp((n.kcal / p.kcalTarget) * 100, 0, 100)}%"></i></div></span><span class="wv">${fmt((n.kcal / p.kcalTarget) * 100)}%</span></button>`;
    }
    h += '</div>';
  } else {
    h += monthCard((xi) => { const n = nutrition(xi).kcal; return n >= p.kcalTarget * 0.85 ? 'full' : n > 0 ? 'part' : ''; }, 'dieta');
  }
  return h;
};

views.evolucion = function () {
  const ranges = { '1M': 30, '3M': 90, '6M': 180, '1A': 365 };
  const days = ranges[ui.evo], t = todayIso();
  const log = weightSorted().filter((x) => diffDays(x.date, t) <= days);
  const w = currentWeight(), fat = lastFat(), hM = state.profile.height / 100;
  const kg = log.map((x) => ({ t: parse(x.date).getTime(), v: x.kg }));
  const ft = log.filter((x) => x.fat != null).map((x) => ({ t: parse(x.date).getTime(), v: x.fat }));
  const series = [{ pts: kg, color: '#3b82f6', area: true, label: fmt(w, 1) + ' kg' }];
  if (ft.length > 1) series.push({ pts: ft, color: '#facc15', axis: 'r' });
  const bar = Object.keys(ranges).map((k) => `<button data-act="evo" data-v="${k}" class="${ui.evo === k ? 'on' : ''}">${k}</button>`).join('');
  const photos = state.photos.map((ph) => `<div class="ph" style="background-image:url('${ph.data}')"><small>${parse(ph.date).getDate()} ${MON_S[parse(ph.date).getMonth()]}</small></div>`).join('');
  return topbar('Evolución', false) + `<div class="seg">${bar}</div>
  <div class="card"><div class="legend"><span><i style="background:#3b82f6"></i>Peso</span>${ft.length > 1 ? '<span><i style="background:#facc15"></i>Grasa corporal</span>' : ''}</div>${lineChart(series, { h: 200 })}</div>
  <div class="stats">
    <div class="stat"><b>${fmt(w, 1)}<small>kg</small></b><span>Peso</span></div>
    <div class="stat"><b>${fat != null ? fmt(fat, 1) : '—'}<small>%</small></b><span>Grasa</span></div>
    <div class="stat"><b>${fmt(w / (hM * hM), 1)}</b><span>IMC</span></div>
    <div class="stat"><b>${fmt(Math.max(w - state.profile.goalWeight, 0), 1)}<small>kg</small></b><span>Para el objetivo</span></div></div>
  <div class="card mt"><h3>Registrar medición</h3>
    <form class="form" data-form="weight"><input name="kg" inputmode="decimal" placeholder="Peso (kg)" required><input name="fat" inputmode="decimal" placeholder="% grasa (opc.)"><button class="btn-gold" type="submit">+</button></form></div>
  <div class="sect sm">Fotos de progreso</div>
  <div class="photos"><label class="add" data-act="photo">＋</label>${photos}</div>`;
};

views.mas = function () {
  const t = (v, ic, ti, sub) => `<button class="tile" data-act="go" data-v="${v}"><span class="ti">${ic}</span><span class="tt"><b>${ti}</b><span>${sub}</span></span><span class="chev">›</span></button>`;
  return topbar('Más', false) + `<div class="menu">
    ${t('compras', '🛒', 'Compras', 'Lista de la compra y resumen')}
    ${t('agenda', '📅', 'Agenda', 'Cuadrante policial (martes a lunes)')}
    ${t('economia', '💶', 'Economía', 'Cuentas, préstamos y calculadora IRPF')}
    ${t('garaje', '🚗', 'Garaje', 'Vehículos y mantenimiento')}
    ${t('ajustes', '⚙️', 'Ajustes', 'Perfil, importar / exportar JSON')}</div>`;
};

views.compras = function () {
  const it = state.shopping, pend = it.filter((i) => !i.done), tot = pend.reduce((a, i) => a + (i.price || 0), 0);
  return topbar('Compras') + `<div class="card"><h3>Lista de la compra</h3>
    ${it.length ? it.map((i) => `<div class="li ${i.done ? 'done' : ''}">${chkBtn(i.done, 'shop:' + i.id)}<div class="lt"><b>${esc(i.name)}</b></div><div class="lv">${i.price ? eur(i.price) : ''}</div><button class="xbtn" data-act="shopDel" data-id="${i.id}">✕</button></div>`).join('') : '<div class="empty">Lista vacía</div>'}
    <form class="form" data-form="shop"><input name="name" placeholder="Producto" required><input name="price" inputmode="decimal" placeholder="€" style="max-width:80px"><button class="btn-gold" type="submit">+</button></form></div>
  <div class="card mt"><div class="sum"><div><div class="sub">Resumen</div><b>${pend.length} producto${pend.length === 1 ? '' : 's'} pendientes</b></div><b style="color:var(--gold)">≈ ${eur(tot)}</b></div>
  <div class="btn-row" style="margin-top:12px"><button class="btn-ghost" data-act="shopClear">Quitar comprados</button><button class="btn-ghost" data-act="shopReset">Desmarcar todo</button></div></div>`;
};

/* Agenda / cuadrante */
const SHIFT_LBL = { manana: ['Mañana', '07:00 – 15:00'], tarde: ['Tarde', '15:00 – 23:00'], noche: ['Noche', '23:00 – 07:00'], libre: ['Libre', 'Descanso'], ap: ['Asuntos propios', 'AP'], vacaciones: ['Vacaciones', ''] };
function shiftFor(dateIso) {
  const ov = state.shifts.overrides[dateIso]; if (ov) return ov;
  const w = Math.floor(diffDays(state.shifts.anchor, dateIso) / 7), p = state.shifts.pattern;
  return p[((w % p.length) + p.length) % p.length];
}
const weekStartTue = (d) => addDays(d, -((dowIdx(d) - 1 + 7) % 7));
views.agenda = function () {
  const col = state.shifts.colors, t = todayIso();
  const base = ui.agendaWeek ? parse(ui.agendaWeek) : weekStartTue(new Date());
  const start = weekStartTue(base), end = addDays(start, 6);
  const brushes = [['ap', 'AP'], ['vacaciones', 'Vacaciones'], ['manana', 'Mañana'], ['tarde', 'Tarde'], ['noche', 'Noche'], ['libre', 'Libre'], ['auto', 'Borrar']];
  let h = topbar('Mi agenda') + `<div class="card"><div class="mhead"><button data-act="agWeek" data-v="-7">‹</button><b>${start.getDate()} ${MON_S[start.getMonth()]} – ${end.getDate()} ${MON_S[end.getMonth()]}</b><button data-act="agWeek" data-v="7">›</button></div><div class="sub" style="text-align:center">Cuadrante 7/7 · semana de martes a lunes</div></div>`;
  for (let i = 0; i < 7; i++) {
    const x = addDays(start, i), xi = iso(x), s = shiftFor(xi), c = col[s] || '#64748b';
    const dark = s === 'manana' || s === 'libre' || s === 'ap';
    const manual = state.shifts.overrides[xi] ? ' ✎' : '';
    h += `<button class="shiftday ${xi === t ? 'today' : ''}" data-act="paint" data-v="${xi}" style="background:${c}${dark ? '' : ''};color:${dark ? '#0b0f1a' : '#fff'}"><span class="sd"><b>${DAYS[dowIdx(x)].slice(0, 3)}</b><small>${x.getDate()} ${MON_S[x.getMonth()]}</small></span><span class="sn"><b>${SHIFT_LBL[s][0]}${manual}</b><small>${SHIFT_LBL[s][1]}</small></span></button>`;
  }
  h += `<div class="card mt"><h3>Pincel</h3><div class="sub" style="margin-bottom:10px">Elige un pincel y toca los días para pintarlos (AP, vacaciones…). «Borrar» devuelve el turno automático.</div>
    <div class="brushes">${brushes.map(([k, l]) => `<button class="brush ${ui.brush === k ? 'on' : ''}" data-act="brush" data-v="${k}" style="${k !== 'auto' ? `border-left:6px solid ${col[k]}` : ''}">${l}</button>`).join('')}</div>
    ${ui.brush ? '' : '<div class="note">Sin pincel activo.</div>'}</div>`;
  h += `<div class="card mt"><div class="mhead"><button data-act="agMonth" data-v="-1">‹</button><b>${monthYear(start)}</b><button data-act="agMonth" data-v="1">›</button></div>` +
    monthGrid(iso(addDays(start, 3)), (xi, day) => { const s = shiftFor(xi); return `<button class="c" style="background:${col[s]};${xi === t ? 'outline:2px solid #fff' : ''}" data-act="paint" data-v="${xi}">${day}</button>`; }, { startMonday: false, cls: 'mcal' }) +
    `<div class="legend" style="flex-wrap:wrap;margin:12px 0 0">${Object.keys(col).map((k) => `<span><i style="background:${col[k]}"></i>${SHIFT_LBL[k][0]}</span>`).join('')}</div></div>`;
  h += `<div class="card mt"><h3>Rotación del cuadrante</h3><div class="sub">Define el turno de cada semana (empezando en martes) y repite en ciclo.</div>
    ${state.shifts.pattern.map((p, i) => `<div class="li"><div class="lt"><b>Semana ${i + 1}</b></div><select class="in" style="max-width:150px;flex:none" data-pat="${i}">${['manana', 'tarde', 'noche', 'libre'].map((k) => `<option value="${k}" ${k === p ? 'selected' : ''}>${SHIFT_LBL[k][0]}</option>`).join('')}</select></div>`).join('')}
    <div class="btn-row" style="margin-top:10px"><button class="btn-ghost" data-act="patAdd">+ Semana</button><button class="btn-ghost" data-act="patDel">− Semana</button><button class="btn-ghost" data-act="anchor">Esta semana = semana 1</button></div>
    <div class="note">Semana 1 actual: martes ${parse(state.shifts.anchor).getDate()} ${MON_S[parse(state.shifts.anchor).getMonth()]} ${parse(state.shifts.anchor).getFullYear()}. Ajústala a tu cuadrante real.</div></div>`;
  return h;
};

views.economia = function () {
  const e = state.economy, inc = e.income2026;
  const totalAcc = e.accounts.reduce((a, x) => a + x.balance, 0);
  const debt = e.loans.reduce((a, x) => a + x.pending, 0) + e.installments.reduce((a, x) => a + x.pending, 0);
  const qLoans = e.loans.reduce((a, x) => a + x.quota, 0), qInst = e.installments.reduce((a, x) => a + x.quota, 0), qJoint = inc.aportacionConjunta;
  const extra = e.expenses.reduce((a, x) => a + x.amount, 0), monthly = qLoans + qInst + qJoint + extra;
  const parts = [{ n: 'Préstamos', v: qLoans, color: '#3b82f6' }, { n: 'Compras aplazadas', v: qInst, color: '#f97316' }, { n: 'Aportación conjunta', v: qJoint, color: '#22c55e' }];
  if (extra) parts.push({ n: 'Otros gastos', v: extra, color: '#a78bfa' });
  const c = ui.calc; if (c.bruto == null) c.bruto = inc.brutoAyto; if (c.irpf == null) c.irpf = inc.irpfBase;
  return topbar('Economía') + `
  <div class="card"><div class="sub">Gastos fijos de este mes</div><div class="big">${eur(monthly)}</div>
    <div class="donutRow mt">${donut(parts.map((p) => ({ v: p.v, color: p.color })), { center: '' })}<div class="leg">${parts.map((p) => `<div><i style="background:${p.color}"></i><span>${p.n}</span><b>${fmt((p.v / monthly) * 100)}%</b></div>`).join('')}</div></div>
    <form class="form" data-form="expense"><input name="name" placeholder="Gasto extra"><input name="amount" inputmode="decimal" placeholder="€" style="max-width:80px"><button class="btn-gold" type="submit">+</button></form>
    ${extra ? e.expenses.map((x, i) => `<div class="li"><div class="lt"><b>${esc(x.name)}</b></div><div class="lv">${eur(x.amount)}</div><button class="xbtn" data-act="expDel" data-i="${i}">✕</button></div>`).join('') : ''}</div>
  <div class="row2"><div class="card"><div class="sub">Saldo en cuentas</div><b style="font-size:21px">${eur(totalAcc)}</b></div><div class="card"><div class="sub">Deuda pendiente</div><b style="font-size:21px;color:#fca5a5">${eur(debt)}</b></div></div>
  <div class="sect">Cuentas</div><div class="card" style="padding:4px 14px">${e.accounts.map((a) => `<div class="li"><div class="lt"><b>${esc(a.name)}</b><small>${esc(a.type)}</small></div><div class="lv">${eur(a.balance)}</div></div>`).join('')}</div>
  <div class="sect">Préstamos activos</div><div class="card" style="padding:4px 14px">${e.loans.map((l) => `<div class="li"><div class="lt"><b>${esc(l.name)}</b><small>Cuota ${eur(l.quota)} · TIN ${fmt(l.tin, 2)}% · fin ${fmtMonth(l.end)}</small></div><div class="lv">${eur(l.pending)}<small>pendiente</small></div></div>`).join('')}</div>
  <div class="sect">Compras aplazadas</div><div class="card" style="padding:4px 14px">${e.installments.map((x) => `<div class="li"><div class="lt"><b>${esc(x.item)}</b><small>${esc(x.entity)} · ${eur(x.quota)}/mes · ${x.remaining} cuotas · TIN ${esc(x.tin)}</small><small>Termina ${parse(x.end).getDate()} ${MON_S[parse(x.end).getMonth()]} ${parse(x.end).getFullYear()}</small></div><div class="lv">${eur(x.pending)}<small>pendiente</small></div></div>`).join('')}</div>
  <div class="sect">Ingresos 2026</div><div class="card" style="padding:4px 14px">
    ${[['Bruto Ayuntamiento', eur(inc.brutoAyto)], ['Neto Ayuntamiento', eur(inc.netoAyto)], ['Neto INSS', eur(inc.netoINSS)], ['Horas extras', eur(inc.horasExtras)], ['IRPF base', fmt(inc.irpfBase, 2) + ' %'], ['Aportación conjunta', eur(inc.aportacionConjunta) + '/mes']].map(([k, v]) => `<div class="li"><div class="lt"><b>${k}</b></div><div class="lv">${v}</div></div>`).join('')}</div>
  <div class="sect">Calculadora Bruto / Neto IRPF</div><div class="card">
    <div class="seg"><button data-act="calMode" data-v="b2n" class="${ui.calMode === 'b2n' ? 'on' : ''}">Bruto → Neto</button><button data-act="calMode" data-v="n2b" class="${ui.calMode === 'n2b' ? 'on' : ''}">Neto → Bruto</button></div>
    <div class="grid2"><div class="field"><label id="calLbl">${ui.calMode === 'b2n' ? 'Bruto anual (€)' : 'Neto anual (€)'}</label><input class="in" id="calAmt" inputmode="decimal" value="${ui.calMode === 'b2n' ? c.bruto : (c.neto ?? '')}"></div>
    <div class="field"><label>IRPF (%)</label><input class="in" id="calIrpf" inputmode="decimal" value="${c.irpf}"></div>
    <div class="field"><label>Cotizaciones (%)</label><input class="in" id="calSs" inputmode="decimal" value="${c.ss}"></div>
    <div class="field"><label>Pagas</label><select class="in" id="calPagas"><option value="12" ${c.pagas == 12 ? 'selected' : ''}>12</option><option value="14" ${c.pagas == 14 ? 'selected' : ''}>14</option></select></div></div>
    <div id="calOut" class="mt"></div><div class="note">Estimación orientativa: neto = bruto × (1 − IRPF − cotizaciones). No sustituye a tu nómina.</div></div>`;
};
function calcUpdate() {
  const out = $('#calOut'); if (!out) return;
  const num = (id) => parseFloat(String($(id).value).replace(',', '.')) || 0;
  const amt = num('#calAmt'), irpf = num('#calIrpf'), ss = num('#calSs'), pagas = parseInt($('#calPagas').value, 10) || 12;
  ui.calc.irpf = irpf; ui.calc.ss = ss; ui.calc.pagas = pagas;
  const f = 1 - (irpf + ss) / 100;
  let bruto, neto;
  if (ui.calMode === 'b2n') { bruto = amt; neto = amt * f; ui.calc.bruto = amt; } else { neto = amt; bruto = f > 0 ? amt / f : 0; ui.calc.neto = amt; }
  out.innerHTML = `<div class="row2"><div class="stat"><b>${eur(neto)}</b><span>Neto anual</span></div><div class="stat"><b>${eur(neto / pagas)}</b><span>Neto por paga (${pagas})</span></div></div>
    <div class="row2" style="margin-top:10px"><div class="stat"><b>${eur(bruto)}</b><span>Bruto anual</span></div><div class="stat"><b>${eur(bruto * irpf / 100)}</b><span>IRPF retenido</span></div></div>`;
}

const carSvg = '<svg viewBox="0 0 200 70" width="190" height="66"><path d="M16 50l10-19q5-8 20-8h66q16 0 28 13l30 6q10 2 10 11v5H16z" fill="url(#gBlue)" opacity=".85"/><path d="M52 27h52q10 0 18 10H44z" fill="rgba(255,255,255,.25)"/><circle cx="54" cy="55" r="11" fill="#0b0f1a" stroke="#cfd8ee" stroke-width="3"/><circle cx="150" cy="55" r="11" fill="#0b0f1a" stroke="#cfd8ee" stroke-width="3"/></svg>';
const bikeSvg = '<svg viewBox="0 0 200 70" width="190" height="66" fill="none" stroke="#cfd8ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="45" cy="48" r="17"/><circle cx="155" cy="48" r="17"/><path d="M45 48l30-26h50l30 26M75 22l25 26h-55M125 22l-8-8h-12" stroke="#facc15"/></svg>';
views.garaje = function () {
  const t = todayIso();
  return topbar('Mi garaje') + state.garage.map((v, vi) => {
    const rems = state.garageReminders.filter((r) => r.vehicle === vi);
    return `<div class="card veh">${/orbea|bici|bike/i.test(v.name) ? bikeSvg : carSvg}<h3>${esc(v.name)}</h3><div class="vn">${esc(v.note)}</div>
      ${rems.map((r) => {
        let pill = '<span class="pill">Sin registrar</span>';
        if (r.last) { const left = diffDays(t, iso(addDays(parse(r.last), r.every))); pill = left < 0 ? `<span class="pill bad">Vencido ${-left} d</span>` : left <= 7 ? `<span class="pill warn">En ${left} d</span>` : `<span class="pill ok">En ${left} d</span>`; }
        return `<div class="li"><div class="lt"><b>${esc(r.title)}</b><small>Cada ${r.every} días</small></div>${pill}<button class="btn-ghost" style="padding:7px 10px;font-size:13px" data-act="remDone" data-id="${r.id}">Hecho</button><button class="xbtn" data-act="remDel" data-id="${r.id}">✕</button></div>`;
      }).join('')}
      <form class="form" data-form="reminder" data-v="${vi}"><input name="title" placeholder="Nuevo recordatorio" required><input name="every" inputmode="numeric" placeholder="días" style="max-width:70px" required><button class="btn-gold" type="submit">+</button></form></div>`;
  }).join('') + '<div class="note" style="text-align:center">Pulsa «Hecho» al realizar el mantenimiento y se programa el siguiente aviso.</div>';
};

views.ajustes = function () {
  const p = state.profile;
  const f = (label, path, val, extra = '') => `<div class="field"><label>${label}</label><input class="in" data-bind="${path}" ${extra} value="${esc(val)}"></div>`;
  const num = 'data-num inputmode="decimal"';
  return topbar('Ajustes') + `
  <div class="card"><h3>Perfil y objetivos</h3>${f('Nombre', 'profile.name', p.name)}${f('Placa / nº profesional', 'profile.badge', p.badge)}
    <div class="grid2">${f('Altura (cm)', 'profile.height', p.height, num)}${f('Peso objetivo (kg)', 'profile.goalWeight', p.goalWeight, num)}${f('Kcal objetivo', 'profile.kcalTarget', p.kcalTarget, num)}${f('Proteínas (g)', 'profile.proteinTarget', p.proteinTarget, num)}${f('Carbohidratos (g)', 'profile.carbsTarget', p.carbsTarget, num)}${f('Grasas (g)', 'profile.fatTarget', p.fatTarget, num)}${f('Peso de partida (kg)', 'goal.startWeight', state.goal.startWeight, num)}</div>
    <div class="field"><label>Inicio del ciclo dieta / entreno</label><input class="in" type="date" data-bind="cycleStart" value="${state.cycleStart}"></div>
    <div class="btn-row" style="margin-top:12px"><button class="btn-ghost" data-act="avatar">Cambiar foto de perfil</button></div></div>
  <div class="card mt"><h3>Copia de seguridad / datos (JSON)</h3>
    <div class="btn-row"><button class="btn-gold" style="flex:1" data-act="export">Exportar</button><button class="btn-ghost" style="flex:1" data-act="importFile">Importar archivo</button><button class="btn-ghost" data-act="copyJson">Copiar JSON</button></div>
    <div class="field"><label>O pega aquí un JSON para importarlo</label><textarea class="in" id="jsonText" placeholder='{ "plan": { ... } }'></textarea></div>
    <div class="btn-row" style="margin-top:10px"><button class="btn-ghost" data-act="importText">Importar texto</button><button class="btn-ghost danger" data-act="reset">Restablecer todo</button></div>
    <div class="note">Al importar, lo que traiga el JSON sustituye a lo existente; lo que no traiga se mantiene.</div>
    <details><summary>Ejemplo para cargar tu dieta y entrenos</summary><pre>${esc(JSON.stringify({
    cycleStart: '2027-01-04',
    plan: {
      workouts: { '0': { name: 'Pierna', focus: 'Fuerza', min: 60, emoji: '🦵', exercises: [{ name: 'Sentadilla', sets: '4 x 8', load: '80 kg', emoji: '🏋️' }] }, '2027-01-04': { name: 'Día especial', min: 45, exercises: [] } },
      meals: { default: [{ name: 'Desayuno', kcal: 420, p: 32, c: 48, f: 12, items: 'Descripción' }], '1': [{ name: 'Comida', kcal: 650, p: 50, c: 70, f: 18, items: 'Menú del martes' }] }
    }
  }, null, 1))}</pre><div class="note">Claves de workouts/meals: «0»–«6» (0 = lunes) para repetir cada semana, o una fecha AAAA-MM-DD que tiene prioridad. «default» en meals sirve para todos los días.</div></details></div>
  <div class="note" style="text-align:center">GaByFiT · datos guardados solo en este dispositivo.<br>En iPhone: Safari › Compartir › Añadir a pantalla de inicio.</div>`;
};

/* ---------- Render ---------- */
const NAV_OF = { inicio: 'inicio', entreno: 'entreno', dieta: 'dieta', evolucion: 'evolucion', mas: 'mas', compras: 'mas', agenda: 'mas', economia: 'mas', garaje: 'mas', ajustes: 'mas' };
function render() {
  $('#app').innerHTML = views[ui.view]();
  $$('#nav button').forEach((b) => {
    b.classList.toggle('on', b.dataset.v === NAV_OF[ui.view]);
    const s = b.querySelector('.ni'); if (!s.firstChild) s.innerHTML = icon(b.dataset.v);
  });
  if (ui.view === 'economia') calcUpdate();
}
function go(view) { ui.view = view; render(); window.scrollTo(0, 0); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- Temporizador ---------- */
function beep() {
  try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(); setTimeout(() => { o.stop(); a.close(); }, 450); } catch (e) { /* sin audio */ }
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function timerPaint() {
  const t = $('#timerTxt'); if (!t) return;
  t.textContent = mmss(timer.left);
  const arc = $('#timerArc'); if (arc) { const c = parseFloat(arc.getAttribute('stroke-dasharray')); arc.setAttribute('stroke-dashoffset', (c * (1 - clamp(timer.left / timer.total, 0, 1))).toFixed(2)); }
  const b = $('#timerBtn'); if (b) b.textContent = timer.running ? 'Pausa' : 'Iniciar';
}
function timerStart(secs) {
  if (secs) { timer.total = secs; timer.left = secs; }
  timer.running = true; timer.end = Date.now() + timer.left * 1000;
  clearInterval(tick);
  tick = setInterval(() => {
    timer.left = Math.max(0, (timer.end - Date.now()) / 1000);
    if (timer.left <= 0) { timer.running = false; clearInterval(tick); beep(); toast('¡Descanso terminado! 💪'); }
    timerPaint();
  }, 250);
  timerPaint();
}
function timerStop() { timer.running = false; clearInterval(tick); }

/* ---------- Import / export ---------- */
function exportJson() {
  const json = JSON.stringify(state, null, 2);
  const file = new File([json], `gabyfit-${todayIso()}.json`, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'GaByFiT' }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('JSON exportado');
}
function importJson(text) {
  try {
    const obj = JSON.parse(text);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('formato');
    state = merge(state, obj); save(); render(); toast('Datos importados ✓');
  } catch (e) { toast('JSON no válido'); }
}
function resizeImage(file, max, cb) {
  const fr = new FileReader();
  fr.onload = () => { const img = new Image(); img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.7));
  }; img.src = fr.result; };
  fr.readAsDataURL(file);
}
const setPath = (obj, path, val) => { const k = path.split('.'); let o = obj; while (k.length > 1) o = o[k.shift()]; o[k[0]] = val; };

/* ---------- Eventos ---------- */
const actions = {
  nav: (el) => go(el.dataset.v),
  go: (el) => go(el.dataset.v),
  range: (el) => { ui.range[el.dataset.tab] = el.dataset.v; render(); },
  date: (el) => { ui.date = el.dataset.v; render(); },
  dateShift: (el) => { ui.date = iso(addDays(parse(ui.date), +el.dataset.v)); render(); },
  dateGo: (el) => { ui.date = el.dataset.v; ui.range[el.dataset.tab] = 'hoy'; render(); window.scrollTo(0, 0); },
  monthShift: (el) => { const d = parse(ui.date); ui.date = iso(new Date(d.getFullYear(), d.getMonth() + (+el.dataset.v), 1)); render(); },
  chk: (el) => {
    const k = el.dataset.k;
    if (k.startsWith('shop:')) { const it = state.shopping.find((i) => i.id === k.slice(5)); if (it) { it.done = !it.done; save(); } }
    else { toggleChk(ui.date, k); if (k.startsWith('ex') && isChk(ui.date, k)) timerStart(timer.total); }
    render();
  },
  nextEx: () => {
    const w = workoutFor(ui.date); if (!w) return;
    const i = w.exercises.findIndex((_, n) => !isChk(ui.date, 'ex' + n));
    if (i >= 0) { toggleChk(ui.date, 'ex' + i); timerStart(timer.total); render(); }
  },
  tpreset: (el) => { timerStop(); timer.total = +el.dataset.v; timer.left = timer.total; render(); },
  ttoggle: () => { if (timer.running) { timerStop(); timer.left = Math.max(0, (timer.end - Date.now()) / 1000); timerPaint(); } else { if (timer.left <= 0) timer.left = timer.total; timerStart(); } },
  treset: () => { timerStop(); timer.left = timer.total; render(); },
  addMeal: () => {
    const name = prompt('Nombre de la comida'); if (!name) return;
    const kcal = parseFloat((prompt('Kcal') || '0').replace(',', '.')) || 0;
    const p = parseFloat((prompt('Proteínas (g)', '0') || '0').replace(',', '.')) || 0;
    const c = parseFloat((prompt('Carbohidratos (g)', '0') || '0').replace(',', '.')) || 0;
    const f = parseFloat((prompt('Grasas (g)', '0') || '0').replace(',', '.')) || 0;
    (state.extraMeals[ui.date] = state.extraMeals[ui.date] || []).push({ name, kcal, p, c, f }); save(); render();
  },
  delMeal: (el) => { state.extraMeals[ui.date].splice(+el.dataset.i, 1); if (!state.extraMeals[ui.date].length) delete state.extraMeals[ui.date]; save(); render(); },
  evo: (el) => { ui.evo = el.dataset.v; render(); },
  photo: () => $('#filePhoto').click(),
  avatar: () => $('#fileAvatar').click(),
  shopDel: (el) => { state.shopping = state.shopping.filter((i) => i.id !== el.dataset.id); save(); render(); },
  shopClear: () => { state.shopping = state.shopping.filter((i) => !i.done); save(); render(); },
  shopReset: () => { state.shopping.forEach((i) => { i.done = false; }); save(); render(); },
  agWeek: (el) => { const b = ui.agendaWeek ? parse(ui.agendaWeek) : weekStartTue(new Date()); ui.agendaWeek = iso(addDays(weekStartTue(b), +el.dataset.v)); render(); },
  agMonth: (el) => { const b = ui.agendaWeek ? parse(ui.agendaWeek) : weekStartTue(new Date()); ui.agendaWeek = iso(weekStartTue(new Date(b.getFullYear(), b.getMonth() + (+el.dataset.v), 4))); render(); },
  brush: (el) => { ui.brush = ui.brush === el.dataset.v ? null : el.dataset.v; render(); },
  paint: (el) => {
    const d = el.dataset.v;
    if (!ui.brush) { ui.agendaWeek = iso(weekStartTue(parse(d))); render(); return; }
    if (ui.brush === 'auto') delete state.shifts.overrides[d]; else state.shifts.overrides[d] = ui.brush;
    save(); render();
  },
  patAdd: () => { state.shifts.pattern.push('libre'); save(); render(); },
  patDel: () => { if (state.shifts.pattern.length > 1) { state.shifts.pattern.pop(); save(); render(); } },
  anchor: () => { const b = ui.agendaWeek ? parse(ui.agendaWeek) : new Date(); state.shifts.anchor = iso(weekStartTue(b)); save(); render(); toast('Semana 1 fijada'); },
  calMode: (el) => { ui.calMode = el.dataset.v; render(); },
  expDel: (el) => { state.economy.expenses.splice(+el.dataset.i, 1); save(); render(); },
  remDone: (el) => { const r = state.garageReminders.find((x) => x.id === el.dataset.id); if (r) { r.last = todayIso(); save(); render(); } },
  remDel: (el) => { state.garageReminders = state.garageReminders.filter((x) => x.id !== el.dataset.id); save(); render(); },
  export: exportJson,
  importFile: () => $('#fileImport').click(),
  importText: () => importJson($('#jsonText').value),
  copyJson: () => { const j = JSON.stringify(state, null, 2); (navigator.clipboard ? navigator.clipboard.writeText(j) : Promise.reject()).then(() => toast('JSON copiado'), () => { const t = $('#jsonText'); t.value = j; t.select(); toast('Selecciona y copia el texto'); }); },
  reset: () => { if (confirm('¿Restablecer TODOS los datos de GaByFiT en este dispositivo?')) { state = clone(DEFAULT_STATE); save(); render(); toast('Datos restablecidos'); } }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = actions[el.dataset.act]; if (fn) fn(el);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const d = Object.fromEntries(new FormData(f)); const n = (v) => parseFloat(String(v).replace(',', '.'));
  const type = f.dataset.form;
  if (type === 'weight') {
    const kg = n(d.kg); if (!(kg > 0)) return;
    const entry = { date: todayIso(), kg }; const fat = n(d.fat); if (fat > 0) entry.fat = fat;
    state.weightLog = state.weightLog.filter((x) => x.date !== entry.date).concat(entry); state.profile.weight = kg; toast('Medición guardada');
  } else if (type === 'shop') {
    state.shopping.push({ id: 's' + Date.now(), name: d.name.trim(), price: n(d.price) || 0, done: false });
  } else if (type === 'expense') {
    const a = n(d.amount); if (!(a > 0)) return; state.economy.expenses.push({ name: (d.name || 'Gasto').trim(), amount: a, cat: 'otros' });
  } else if (type === 'reminder') {
    const ev = parseInt(d.every, 10); if (!(ev > 0)) return;
    state.garageReminders.push({ id: 'r' + Date.now(), vehicle: +f.dataset.v, title: d.title.trim(), every: ev, last: null });
  }
  save(); render();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.bind) { let v = t.value; if (t.hasAttribute('data-num')) { v = parseFloat(v.replace(',', '.')); if (!Number.isFinite(v)) return; } setPath(state, t.dataset.bind, v); save(); toast('Guardado'); }
  else if (t.dataset.pat !== undefined) { state.shifts.pattern[+t.dataset.pat] = t.value; save(); render(); }
  else if (t.id === 'calPagas') calcUpdate();
  else if (t.id === 'fileImport' && t.files[0]) { const fr = new FileReader(); fr.onload = () => importJson(fr.result); fr.readAsText(t.files[0]); t.value = ''; }
  else if (t.id === 'filePhoto' && t.files[0]) { resizeImage(t.files[0], 360, (d) => { state.photos.push({ date: todayIso(), data: d }); save(); render(); }); t.value = ''; }
  else if (t.id === 'fileAvatar' && t.files[0]) { resizeImage(t.files[0], 200, (d) => { state.avatar = d; save(); render(); }); t.value = ''; }
});
document.addEventListener('input', (e) => { if (['calAmt', 'calIrpf', 'calSs'].includes(e.target.id)) calcUpdate(); });

/* ---------- Arranque ---------- */
load();
render();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
