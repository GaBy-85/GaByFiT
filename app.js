/* GaByFiT · app.js (v3)
   5 pestañas: Inicio · Entreno · Dieta · Compra · FitDays
   Datos en IndexedDB (sin el límite de 5 MB de localStorage) y catálogo en catalog.js */
'use strict';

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
const num = (n, dec = 1) => (Number.isFinite(n) ? n : 0).toFixed(dec).replace('.', ',');   // sin separador de miles
const eur = (n) => fmt(n, 2) + ' €';
const clone = (o) => JSON.parse(JSON.stringify(o));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = (d) => `${cap(DAYS[dowIdx(d)])}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
const monthYear = (d) => `${cap(MONTHS[d.getMonth()])} ${d.getFullYear()}`;
const shortDate = (s) => { const d = parse(s); return `${d.getDate()} ${MON_S[d.getMonth()]} ${d.getFullYear()}`; };
const dm = (s) => { const d = parse(s); return `${d.getDate()}/${d.getMonth() + 1}`; };
const toNum = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/* ---------- Iconos ---------- */
const IC = {
  inicio: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  entreno: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  dieta: '<path d="M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M9 3v6M17 3c-2.2 1.6-3 4-3 7h3v11"/>',
  compra: '<path d="M3 4h2.2l2.3 11a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.4"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
  fitdays: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8 9.5a4 4 0 0 1 8 0M12 9.5l2.2-2.4"/>'
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const GEAR = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

/* ---------- IndexedDB (clave/valor) ---------- */
const DB = {
  db: null, ok: false,
  open() {
    return new Promise((resolve) => {
      try {
        const r = indexedDB.open('gabyfit', 1);
        r.onupgradeneeded = () => { r.result.createObjectStore('kv'); };
        r.onsuccess = () => { DB.db = r.result; DB.ok = true; resolve(true); };
        r.onerror = () => resolve(false);
        r.onblocked = () => resolve(false);
      } catch (e) { resolve(false); }
    });
  },
  get(k) {
    return new Promise((resolve) => {
      if (!DB.ok) return resolve(null);
      try { const q = DB.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => resolve(q.result ?? null); q.onerror = () => resolve(null); } catch (e) { resolve(null); }
    });
  },
  set(k, v) {
    return new Promise((resolve) => {
      if (!DB.ok) return resolve(false);
      try { const t = DB.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => resolve(true); t.onerror = () => resolve(false); t.onabort = () => resolve(false); } catch (e) { resolve(false); }
    });
  }
};

/* ---------- FitDays: las 18 medidas ---------- */
const FIT = [
  { k: 'peso', n: 'Peso', u: 'kg', d: 2, good: 'down', ico: '⚖️' },
  { k: 'imc', n: 'IMC', u: '', d: 1, good: 'down', ico: '📏' },
  { k: 'grasa', n: 'Grasa corporal', u: '%', d: 1, good: 'down', ico: '🔥' },
  { k: 'masaGrasa', n: 'Masa grasa', u: 'kg', d: 1, good: 'down', ico: '🧈' },
  { k: 'ritmoMuscular', n: 'Ritmo muscular', u: '%', d: 1, good: 'up', ico: '💪' },
  { k: 'masaMuscular', n: 'Masa muscular', u: 'kg', d: 1, good: 'up', ico: '🏋️' },
  { k: 'musculoEsq', n: 'Músculo esquelético', u: '%', d: 1, good: 'up', ico: '🦾' },
  { k: 'masaOsea', n: 'Masa ósea', u: 'kg', d: 1, good: 'up', ico: '🦴' },
  { k: 'proteina', n: 'Proteína', u: '%', d: 1, good: 'up', ico: '🥩' },
  { k: 'masaProteica', n: 'Masa proteica', u: 'kg', d: 1, good: 'up', ico: '🧬' },
  { k: 'agua', n: 'Agua corporal', u: '%', d: 1, good: 'up', ico: '💧' },
  { k: 'pesoAgua', n: 'Peso del agua', u: 'kg', d: 1, good: 'up', ico: '🌊' },
  { k: 'grasaSub', n: 'Grasa subcutánea', u: '%', d: 1, good: 'down', ico: '🫧' },
  { k: 'grasaVisc', n: 'Grasa visceral', u: '', d: 1, good: 'down', ico: '🫀' },
  { k: 'edadCorp', n: 'Edad del cuerpo', u: 'años', d: 0, good: 'down', ico: '🎂' },
  { k: 'tmb', n: 'TMB', u: 'kcal', d: 0, good: 'up', ico: '⚡' },
  { k: 'pesoLibre', n: 'Peso libre de grasa', u: 'kg', d: 1, good: 'up', ico: '🪶' },
  { k: 'pesoIdeal', n: 'Peso ideal', u: 'kg', d: 1, good: null, ico: '🎯' }
];
const FIT_BY = Object.fromEntries(FIT.map((f) => [f.k, f]));
const fitVal = (f, v) => (v == null || !Number.isFinite(v) ? '—' : num(v, f.d));

/* ---------- Estado ---------- */
const FIRST_FIT = { date: '2026-09-25', m: { peso: 98.7, imc: 27.9, grasa: 27.0, masaGrasa: 26.6, ritmoMuscular: 69.6, masaMuscular: 68.7, musculoEsq: 39.1, masaOsea: 3.4, proteina: 17.7, masaProteica: 17.5, agua: 51.9, pesoAgua: 51.2, grasaSub: 19.3, grasaVisc: 10.0, edadCorp: 43, tmb: 2043, pesoLibre: 72.1, pesoIdeal: 77.8 } };
function defaultState() {
  return {
    v: 3, avatar: null,
    profile: { kcalTarget: 1975, macros: { p: 170, c: 170, g: 65 } },
    plan: { start: CYCLE_START, workouts: clone(PLAN_WORKOUTS) },
    sessions: {},          // 'YYYY-MM-DD' → sesión editada/registrada
    menus: {},             // 'YYYY-MM-DD' → { slot: comida }
    checks: {},            // 'YYYY-MM-DD' → { m:{slot:true}, s:{sup:true} }
    shop: { bought: {}, extra: {} },
    fit: { goal: 83.8, log: [clone(FIRST_FIT)] },
    instr: {}
  };
}
let state = null;
const ui = { view: 'inicio', date: null, calOpen: false, calMonth: null, openEx: null, openMeal: null, shopWeek: null, shopQ: '', fitSel: null };

let saveT = null, dirty = false;
function save() {
  dirty = true; clearTimeout(saveT);
  saveT = setTimeout(flush, 250);
}
async function flush() {
  if (!dirty) return;
  dirty = false; clearTimeout(saveT);
  let ok = DB.ok ? await DB.set('state', state) : false;
  if (!DB.ok) { try { localStorage.setItem('gabyfit.state.v3', JSON.stringify(state)); ok = true; } catch (e) { ok = false; } }
  if (!ok) toast('No se pudo guardar los datos');
}
/* =====================================================================
   PLAN PRECARGADO (desde el lunes 4 de enero de 2027)
   Los IDs de ejercicios y alimentos son los de catalog.js.
   ===================================================================== */
const CYCLE_START = '2027-01-04';

/* ---------- Rutinas (clave = día de la semana, 0 = lunes) ---------- */
/* e(id, series, reps, kg) · rest = descanso del catálogo salvo que se indique */
const e = (id, s, r, kg, rest) => ({ id, s, r, kg, rest });
const PLAN_WORKOUTS = {
  '0': { name: 'Pierna · Cuádriceps + Core', focus: 'Cuádriceps, gemelos y core', min: 60, emoji: '🦵', ex: [
    e('Smith_Machine_Squat', 4, 10, 70), e('Leg_Press', 4, 12, 90), e('Hack_Squat', 3, 10, 60),
    e('Leg_Extensions', 3, 15, 50), e('Split_Squat_with_Dumbbells', 3, 10, 12), e('Standing_Calf_Raises', 4, 15, 50),
    e('Cable_Crunch', 3, 15, 30), e('Dead_Bug', 3, 12, 0) ] },
  '1': { name: 'Empuje protegido · Pecho + Hombro lateral + Tríceps', focus: 'Recorrido corto, codos a 45°, sin sobre la cabeza', min: 60, emoji: '💪', ex: [
    e('External_Rotation_with_Band', 2, 15, 0), e('Dumbbell_Bench_Press', 4, 10, 22), e('Incline_Dumbbell_Bench_With_Palms_Facing_In', 3, 10, 18),
    e('Leverage_Chest_Press', 3, 12, 40), e('Side_Lateral_Raise', 4, 15, 6), e('Triceps_Pushdown_-_Rope_Attachment', 4, 12, 25),
    e('Tricep_Dumbbell_Kickback', 3, 12, 6), e('Low_Cable_Triceps_Extension', 3, 12, 15) ] },
  '2': { name: 'Descanso', focus: 'Opcional: paseo suave y movilidad de hombro', min: 0, emoji: '😴', ex: [] },
  '3': { name: 'Cadena posterior · Femoral + Glúteo + Core', focus: 'Isquiotibiales, glúteos y core', min: 60, emoji: '🍑', ex: [
    e('Romanian_Deadlift', 4, 10, 50), e('Barbell_Hip_Thrust', 4, 10, 60), e('Lying_Leg_Curls', 3, 12, 35), e('Seated_Leg_Curl', 3, 12, 35),
    e('Pull_Through', 3, 12, 25), e('One-Legged_Cable_Kickback', 3, 12, 10), e('Reverse_Crunch', 3, 15, 0), e('Pallof_Press', 3, 12, 15) ] },
  '4': { name: 'Tracción neutra · Espalda + Hombro posterior + Readaptación', focus: 'Agarre neutro, sin supinar con carga', min: 60, emoji: '🧗', ex: [
    e('External_Rotation_with_Band', 2, 15, 0), e('Face_Pull', 3, 15, 20), e('V-Bar_Pulldown', 4, 10, 50), e('Seated_Cable_Rows', 4, 10, 45),
    e('One-Arm_Dumbbell_Row', 3, 10, 22), e('Seated_Bent-Over_Rear_Delt_Raise', 3, 15, 5), e('Band_Pull_Apart', 3, 20, 0), e('Cable_Rope_Rear-Delt_Rows', 3, 15, 15) ] },
  '5': { name: 'Descanso', focus: 'Opcional: bici o paseo en zona 2', min: 0, emoji: '🚵', ex: [] },
  '6': { name: 'Descanso', focus: 'Recuperación', min: 0, emoji: '😴', ex: [] }
};

/* ---------- Técnica en español de los ejercicios del plan ---------- */
const TECNICA = {
  Smith_Machine_Squat: ['Pies a la anchura de hombros, ligeramente adelantados a la barra; baja con la espalda neutra.', 'Desciende hasta que los muslos queden paralelos o algo más; rodillas siguen la línea de los pies.', 'Empuja con todo el pie y sube sin bloquear de golpe las rodillas.'],
  Leg_Press: ['Espalda y glúteos pegados al respaldo, pies a la anchura de hombros en el centro de la plataforma.', 'Baja controlado hasta ~90° de rodilla sin que se despegue la pelvis.', 'Empuja sin bloquear del todo las rodillas.'],
  Hack_Squat: ['Hombros bajo las almohadillas y espalda apoyada; pies a la anchura de hombros.', 'Baja 3 segundos hasta romper el paralelo sin levantar talones.', 'Sube empujando con todo el pie.'],
  Leg_Extensions: ['Ajusta el respaldo para que la rodilla quede alineada con el eje de la máquina.', 'Extiende hasta arriba y mantén 1 segundo apretando el cuádriceps.', 'Baja en 2–3 segundos sin dejar caer el peso.'],
  Split_Squat_with_Dumbbells: ['Un pie delante y otro atrás, mancuernas a los lados con agarre neutro.', 'Baja en vertical hasta que la rodilla trasera roce casi el suelo.', 'Empuja con la pierna delantera para subir; completa todas las repeticiones y cambia de pierna.'],
  Standing_Calf_Raises: ['Puntas de los pies en el borde de la plataforma, talones libres.', 'Sube lo más alto posible y pausa 1 segundo arriba.', 'Baja hasta estirar completamente el gemelo.'],
  Cable_Crunch: ['De rodillas frente a la polea alta, sujeta la cuerda junto a la cabeza (sin tirar con los brazos).', 'Flexiona la columna llevando los codos hacia las rodillas.', 'Vuelve despacio sin perder la tensión del abdomen.'],
  Dead_Bug: ['Tumbado boca arriba, brazos al techo y rodillas a 90°; lumbar pegada al suelo.', 'Baja a la vez un brazo y la pierna contraria sin despegar la lumbar.', 'Vuelve y alterna lado, respirando de forma controlada.'],
  External_Rotation_with_Band: ['Codo pegado al costado a 90° y antebrazo hacia delante, banda suave en la mano.', 'Gira el antebrazo hacia fuera sin mover el codo ni el tronco.', 'Vuelve en 3 segundos. Carga mínima: es trabajo de control, no de fuerza.'],
  Dumbbell_Bench_Press: ['Escápulas juntas y hundidas en el banco, mancuernas a la altura del pecho con codos a ~45°.', 'Empuja hacia arriba y ligeramente hacia dentro sin chocar las mancuernas.', 'Baja controlado solo hasta que el codo alcance la línea del torso (recorrido corto).'],
  Incline_Dumbbell_Bench_With_Palms_Facing_In: ['Banco a 15–30°, mancuernas con palmas enfrentadas (agarre neutro).', 'Empuja hacia arriba manteniendo los codos cerca del cuerpo.', 'Baja despacio sin pasar de la línea del pecho.'],
  Leverage_Chest_Press: ['Ajusta el asiento para que las asas queden a la altura del pecho medio.', 'Empuja sin proyectar los hombros hacia delante.', 'Vuelve controlado sin que los codos pasen por detrás del torso.'],
  Side_Lateral_Raise: ['De pie, mancuernas ligeras, codos ligeramente flexionados y pulgares neutros.', 'Sube los brazos hacia los lados solo hasta la altura de los hombros (nunca más arriba).', 'Baja en 2–3 segundos sin balancear el cuerpo.'],
  'Triceps_Pushdown_-_Rope_Attachment': ['Codos pegados al cuerpo, cuerda agarrada con las palmas enfrentadas.', 'Extiende los codos abriendo ligeramente la cuerda al final.', 'Sube controlado hasta ~90° de codo sin despegarlos de las costillas.'],
  Tricep_Dumbbell_Kickback: ['Tronco inclinado con la espalda neutra, codo pegado al torso a 90°.', 'Extiende el codo hasta estirar el brazo hacia atrás, sin balancear.', 'Vuelve despacio; carga ligera.'],
  Low_Cable_Triceps_Extension: ['De espaldas a la polea baja, codo cerca del cuerpo y sin elevar el brazo por encima de la cabeza.', 'Extiende el codo hacia delante o hacia abajo según el agarre cómodo.', 'Vuelve lento; para si notas molestia en el pliegue del codo.'],
  Romanian_Deadlift: ['Barra pegada a las piernas, agarre doble prono con straps (nunca agarre mixto).', 'Empuja la cadera hacia atrás con las rodillas semiflexionadas y la espalda neutra.', 'Baja hasta notar estiramiento en el femoral y sube empujando la cadera hacia delante.'],
  Barbell_Hip_Thrust: ['Espalda alta apoyada en el banco, barra con almohadilla sobre la cadera, agarre prono.', 'Empuja con los talones hasta alinear rodillas, cadera y hombros.', 'Aprieta glúteos 1 segundo arriba y baja controlado.'],
  Lying_Leg_Curls: ['Rodillas justo en el borde del banco, rodillo sobre los gemelos.', 'Flexiona llevando los talones hacia los glúteos sin levantar la cadera.', 'Baja en 3 segundos.'],
  Seated_Leg_Curl: ['Ajusta el respaldo y el rodillo sobre el tendón de Aquiles.', 'Flexiona las rodillas hasta el máximo y mantén 1 segundo.', 'Vuelve controlado sin dejar caer la pila.'],
  Pull_Through: ['De espaldas a la polea baja, cuerda entre las piernas y rodillas semiflexionadas.', 'Lleva la cadera atrás con la espalda neutra y brazos relajados.', 'Extiende la cadera hacia delante apretando los glúteos.'],
  'One-Legged_Cable_Kickback': ['Tobillera en la polea baja, apoya las manos en la máquina (sin cargar el hombro).', 'Lleva la pierna hacia atrás extendiendo cadera, sin arquear la lumbar.', 'Vuelve sin apoyar el pie; completa las repeticiones y cambia.'],
  Reverse_Crunch: ['Tumbado con piernas flexionadas a 90°, manos junto al cuerpo.', 'Eleva la pelvis llevando las rodillas hacia el pecho sin balanceo.', 'Baja despacio sin tocar el suelo con los pies.'],
  Pallof_Press: ['De lado a la polea a la altura del pecho, manos junto al esternón.', 'Estira los brazos al frente resistiendo que la polea te gire.', 'Mantén 1–2 segundos y vuelve; cambia de lado.'],
  Face_Pull: ['Polea a la altura de la cara con cuerda; agarre neutro y codos altos.', 'Tira hacia las orejas separando las manos y rotando los hombros hacia fuera.', 'Vuelve despacio; carga ligera y sin encoger el trapecio.'],
  'V-Bar_Pulldown': ['Agarre neutro con la barra en V, pecho alto y escápulas hacia abajo.', 'Tira hacia la parte alta del pecho llevando los codos a las costillas.', 'Sube controlado sin llegar a la elevación máxima del brazo si hay molestia.'],
  Seated_Cable_Rows: ['Sentado con la espalda neutra y rodillas ligeramente flexionadas; agarre neutro.', 'Tira llevando los codos hacia atrás junto al cuerpo y junta las escápulas.', 'Vuelve estirando los brazos sin redondear la espalda.'],
  'One-Arm_Dumbbell_Row': ['Una mano y una rodilla apoyadas en el banco, espalda plana, mancuerna con agarre neutro.', 'Tira del codo hacia la cadera, sin girar el tronco.', 'Baja controlado hasta estirar el brazo.'],
  'Seated_Bent-Over_Rear_Delt_Raise': ['Sentado e inclinado con el pecho cerca de los muslos y mancuernas ligeras.', 'Abre los brazos hacia los lados con codos algo flexionados.', 'Baja despacio sin balancear; carga ligera.'],
  Band_Pull_Apart: ['Banda ligera a la altura del pecho, brazos estirados.', 'Separa las manos hasta abrir el pecho, juntando las escápulas.', 'Vuelve controlado sin encoger los hombros.'],
  'Cable_Rope_Rear-Delt_Rows': ['Polea a la altura del pecho con cuerda y agarre prono.', 'Tira abriendo los codos hacia los lados a la altura de los hombros.', 'Vuelve despacio; carga ligera y sin balanceo.']
};

/* ---------- Menú: plantillas por franja (cantidades base, se escalan al presupuesto kcal) ---------- */
const SLOTS = [
  { k: 'desayuno', n: 'Desayuno', budget: 450, emo: '🍳' },
  { k: 'almuerzo', n: 'Almuerzo', budget: 230, emo: '🍎' },
  { k: 'comida', n: 'Comida', budget: 600, emo: '🍝' },
  { k: 'merienda', n: 'Merienda', budget: 245, emo: '🥛' },
  { k: 'cena', n: 'Cena', budget: 450, emo: '🐟' }
];
const F = {
  avena: 'copos-de-avena-integral-hacendado', claras: 'claras-de-huevo-pasteurizadas-hacendado', arand: 'arandanos-bandeja', skyr: 'skyr-natural-hacendado',
  cacahuete: 'crema-de-cacahuete-100-hacendado', panInt: 'pan-de-molde-100-integral-hacendado', pavoCoc: 'pechuga-de-pavo-cocida-en-lonchas-hacendado',
  aguacate: 'aguacate-hass', huevo: 'huevos-m-hacendado-docena', tomate: 'tomate-pera', yogP: 'yogur-proteinas-natural-hacendado', bosque: 'frutos-del-bosque-congelados-hacendado',
  nueces: 'nueces-peladas-hacendado', jamonCoc: 'jamon-cocido-extra-hacendado', espinacas: 'espinacas-frescas-hacendado-bolsa', panCenteno: 'pan-de-centeno-100-integral-hacendado',
  kiwi: 'kiwi', chia: 'semillas-de-chia-hacendado', champi: 'champinones-laminados', panEspelta: 'pan-de-espelta-integral-hacendado', salmonAh: 'salmon-ahumado-hacendado',
  quesoBat: 'queso-batido-0-m-g-hacendado', huevoCoc: 'huevos-cocidos-pelados-hacendado', pepino: 'pepino', manzana: 'manzana-golden', almendra: 'almendra-cruda-hacendado',
  cottage: 'queso-fresco-tipo-cottage-hacendado', griego: 'yogur-griego-natural-0-m-g-hacendado', fresas: 'fresas-bandeja', tortitas: 'tortitas-de-arroz-integral-hacendado',
  kefir: 'kefir-natural-hacendado', pera: 'pera-conferencia', hummus: 'hummus-clasico-hacendado', zanahoria: 'zanahoria', tostadas: 'tostadas-integrales-finas-hacendado',
  naranja: 'naranja-de-mesa', pistachos: 'pistachos-pelados-sin-sal-hacendado', pipasCal: 'pipas-de-calabaza-peladas-hacendado', pavoFil: 'pechuga-de-pavo-fileteada-hacendado',
  quinoa: 'quinoa-hacendado', brocoli: 'brocoli', aove: 'aceite-de-oliva-virgen-extra-hacendado', salmon: 'lomos-de-salmon-fresco', calabacin: 'calabacin', puerro: 'puerro',
  patata: 'patata', lentejas: 'lentejas-cocidas-hacendado-escurridas', pollo: 'pechuga-de-pollo-fileteada-hacendado', cebolla: 'cebolla', espagu: 'espaguetis-integrales-hacendado',
  picadaPavo: 'carne-picada-de-pavo-hacendado', tomateTr: 'tomate-natural-triturado-hacendado', parmesano: 'parmesano-rallado-hacendado', merluza: 'lomos-de-merluza-congelados-hacendado',
  boniato: 'boniato', judias: 'judias-verdes', alubias: 'alubias-blancas-cocidas-hacendado-escurridas', arrozCoc: 'arroz-integral-cocido-vasito-hacendado',
  atun: 'atun-claro-al-natural-hacendado-pack-3', lechuga: 'lechuga-romana', aceitunas: 'aceitunas-verdes-sin-hueso-hacendado', babilla: 'babilla-de-ternera-fileteada-hacendado',
  basmati: 'arroz-basmati-hacendado', pimRojo: 'pimiento-rojo', whey: 'prozis-100-real-whey-protein', leche: 'leche-semidesnatada-hacendado', frambuesas: 'frambuesas-bandeja',
  tomCherry: 'tomate-cherry', mandarina: 'mandarina', yogVain: 'yogur-proteinas-sabor-vainilla-hacendado', cacao: 'cacao-puro-en-polvo-sin-azucar-hacendado', nectarina: 'nectarina',
  lubina: 'filetes-de-lubina-o-dorada', rucula: 'rucula-hacendado-bolsa', calabaza: 'calabaza', gambas: 'gambas-peladas-congeladas-hacendado', burger: 'burger-de-pavo-hacendado',
  bacalao: 'bacalao-desalado-hacendado', garbanzos: 'garbanzos-cocidos-hacendado-escurridos', tortilla: 'tortillas-de-trigo-integral-hacendado'
};
const T = (id, n, it, r) => ({ id, n, it, r });
const TEMPLATES = {
  desayuno: [
    T('d1', 'Tortitas de avena con claras y arándanos', [[F.avena, 50], [F.claras, 180], [F.arand, 60], [F.skyr, 100], [F.cacahuete, 10]],
      ['Tritura la avena con las claras hasta obtener una masa fina (batidora o túrmix).', 'Cuaja 3–4 tortitas en una sartén antiadherente a fuego medio, 2 minutos por lado.', 'Sirve con el skyr, los arándanos y la crema de cacahuete por encima.']),
    T('d2', 'Tostadas integrales con pavo, aguacate y huevo', [[F.panInt, 3], [F.pavoCoc, 60], [F.aguacate, 0.5], [F.huevo, 1], [F.claras, 100], [F.tomate, 80]],
      ['Tuesta el pan integral.', 'Machaca el aguacate con unas gotas de limón y una pizca de sal y úntalo en el pan.', 'Añade el pavo, rodajas de tomate y el huevo con las claras hechos a la plancha (revuelto o plancha).']),
    T('d3', 'Bol de yogur +Proteínas con avena, frutos rojos y nueces', [[F.yogP, 250], [F.avena, 40], [F.bosque, 100], [F.nueces, 15]],
      ['Pon el yogur en un bol grande.', 'Añade la avena y los frutos rojos (descongelados unos minutos).', 'Termina con las nueces troceadas.']),
    T('d4', 'Revuelto de huevos y claras con espinacas y pan de centeno', [[F.huevo, 2], [F.claras, 100], [F.espinacas, 60], [F.jamonCoc, 30], [F.panCenteno, 3]],
      ['Saltea las espinacas 1 minuto con una gota de aceite.', 'Añade los huevos, las claras y el jamón en dados y remueve a fuego suave.', 'Sirve con las tostadas de pan de centeno.']),
    T('d5', 'Bol de skyr con avena, kiwi y chía', [[F.skyr, 250], [F.avena, 40], [F.kiwi, 2], [F.chia, 10]],
      ['Sirve el skyr en un bol.', 'Añade la avena y el kiwi pelado en trozos.', 'Espolvorea la chía y deja reposar 5 minutos para que se hidrate.']),
    T('d6', 'Tortilla de champiñones con tostada de espelta y aguacate', [[F.huevo, 2], [F.claras, 100], [F.champi, 80], [F.panEspelta, 2], [F.aguacate, 0.5]],
      ['Saltea los champiñones laminados hasta que suelten el agua.', 'Bate huevos y claras, añádelos y cuaja la tortilla a fuego medio.', 'Sirve con el pan de espelta tostado y el aguacate machacado.']),
    T('d7', 'Tostadas de centeno con salmón ahumado, queso batido y huevo cocido', [[F.panCenteno, 3], [F.salmonAh, 50], [F.quesoBat, 100], [F.huevoCoc, 2], [F.pepino, 50]],
      ['Tuesta el pan de centeno.', 'Unta el queso batido y reparte el salmón ahumado y el pepino en rodajas.', 'Acompaña con los huevos cocidos cortados por la mitad.'])
  ],
  almuerzo: [
    T('a1', 'Manzana con almendras y queso cottage', [[F.manzana, 1], [F.almendra, 20], [F.cottage, 100]], ['Corta la manzana en gajos.', 'Sirve con el queso cottage y las almendras.']),
    T('a2', 'Yogur griego con fresas y nueces', [[F.griego, 150], [F.fresas, 100], [F.nueces, 15]], ['Pon el yogur en un vaso o bol.', 'Añade las fresas troceadas y las nueces.']),
    T('a3', 'Tortitas de arroz con crema de cacahuete y queso batido', [[F.tortitas, 4], [F.cacahuete, 12], [F.quesoBat, 100]], ['Unta el queso batido sobre las tortitas.', 'Añade una capa fina de crema de cacahuete.']),
    T('a4', 'Kéfir con pera, almendras y skyr', [[F.kefir, 200], [F.pera, 1], [F.almendra, 10], [F.skyr, 100]], ['Mezcla el kéfir con el skyr.', 'Añade la pera en dados y las almendras troceadas.']),
    T('a5', 'Hummus con crudités, tostadas y pavo', [[F.hummus, 50], [F.zanahoria, 100], [F.pepino, 100], [F.tostadas, 2], [F.pavoCoc, 40]], ['Corta la zanahoria y el pepino en bastones.', 'Sirve con el hummus, las tostadas y el pavo en lonchas.']),
    T('a6', 'Huevo cocido, naranja y pistachos', [[F.huevoCoc, 2], [F.naranja, 1], [F.pistachos, 15]], ['Pela los huevos cocidos y pártelos por la mitad.', 'Acompaña con la naranja y los pistachos.']),
    T('a7', 'Cottage con kiwi y pipas de calabaza', [[F.cottage, 150], [F.kiwi, 1], [F.pipasCal, 10]], ['Sirve el cottage en un bol.', 'Añade el kiwi en trozos y las pipas por encima.'])
  ],
  comida: [
    T('c1', 'Pavo a la plancha con quinoa y brócoli', [[F.pavoFil, 180], [F.quinoa, 60], [F.brocoli, 200], [F.aove, 10]],
      ['Cuece la quinoa 12–15 minutos en agua con sal; escurre y reserva.', 'Cuece el brócoli al vapor 6–7 minutos.', 'Marca el pavo a la plancha 3–4 minutos por lado y sirve todo con el aceite de oliva.']),
    T('c2', 'Salmón al horno con crema de verduras', [[F.salmon, 150], [F.calabacin, 200], [F.puerro, 100], [F.zanahoria, 80], [F.patata, 120], [F.aove, 5]],
      ['Hornea el salmón a 190 °C durante 12–14 minutos con unas gotas de limón.', 'Cuece calabacín, puerro, zanahoria y patata en agua 20 minutos y tritura con un poco de caldo.', 'Sirve la crema caliente con el salmón al lado y el aceite por encima.']),
    T('c3', 'Lentejas estofadas con pollo y verduras', [[F.lentejas, 250], [F.pollo, 120], [F.zanahoria, 80], [F.cebolla, 60], [F.espinacas, 100], [F.aove, 8]],
      ['Sofríe la cebolla y la zanahoria en el aceite 5 minutos.', 'Añade el pollo en tacos, dóralo y agrega las lentejas con un poco de agua.', 'Cocina 10 minutos y añade las espinacas al final.']),
    T('c4', 'Espaguetis integrales con boloñesa de pavo', [[F.espagu, 60], [F.picadaPavo, 200], [F.tomateTr, 150], [F.cebolla, 50], [F.champi, 100], [F.aove, 8], [F.parmesano, 10]],
      ['Cuece los espaguetis según el paquete (al dente).', 'Sofríe cebolla y champiñones, añade el pavo picado y el tomate y cocina 12 minutos.', 'Mezcla con la pasta y termina con el parmesano rallado.']),
    T('c5', 'Merluza al horno con boniato, judías verdes y alubias', [[F.merluza, 250], [F.boniato, 200], [F.judias, 200], [F.alubias, 100], [F.aove, 10]],
      ['Hornea el boniato en rodajas 25 minutos a 200 °C.', 'Añade la merluza con un chorrito de limón los últimos 10 minutos.', 'Cuece las judías verdes y saltéalas con las alubias y el aceite.']),
    T('c6', 'Ensalada completa de atún y arroz integral', [[F.arrozCoc, 125], [F.atun, 150], [F.huevoCoc, 1], [F.tomate, 150], [F.lechuga, 0.5], [F.aceitunas, 20], [F.aove, 10]],
      ['Calienta el arroz en el microondas 2 minutos.', 'Corta el tomate, la lechuga y el huevo cocido.', 'Mezcla todo con el atún escurrido, las aceitunas y el aceite.']),
    T('c7', 'Ternera con arroz basmati y verduras salteadas', [[F.babilla, 150], [F.basmati, 60], [F.pimRojo, 100], [F.calabacin, 150], [F.cebolla, 50], [F.aove, 10]],
      ['Cuece el arroz basmati 10–12 minutos y escurre.', 'Saltea la cebolla, el pimiento y el calabacín en dados 8 minutos.', 'Marca la ternera a la plancha 2 minutos por lado, déjala reposar y sirve en tiras.'])
  ],
  merienda: [
    T('m1', 'Batido de whey con leche y fresas', [[F.whey, 30], [F.leche, 250], [F.fresas, 100]], ['Pon todo en la batidora.', 'Tritura 30 segundos y toma frío.']),
    T('m2', 'Skyr con frambuesas y almendras', [[F.skyr, 200], [F.frambuesas, 100], [F.almendra, 15]], ['Sirve el skyr en un bol.', 'Añade las frambuesas y las almendras troceadas.']),
    T('m3', 'Queso batido con fresas, nueces y whey', [[F.quesoBat, 200], [F.fresas, 150], [F.nueces, 15], [F.whey, 15]], ['Mezcla el queso batido con la whey hasta integrar.', 'Añade las fresas troceadas y las nueces.']),
    T('m4', 'Tostadas de centeno con pavo, queso batido y mandarinas', [[F.panCenteno, 2], [F.pavoCoc, 80], [F.quesoBat, 150], [F.tomCherry, 80], [F.mandarina, 2]], ['Tuesta el pan de centeno y úntalo con el queso batido.', 'Coloca el pavo y los tomates cherry cortados.', 'Termina con las mandarinas de postre.']),
    T('m5', 'Yogur +Proteínas de vainilla con cacao y pipas', [[F.yogVain, 250], [F.cacao, 5], [F.pipasCal, 10], [F.whey, 15]], ['Mezcla el yogur con el cacao y la whey.', 'Añade las pipas de calabaza por encima.']),
    T('m6', 'Batido de whey con kéfir y arándanos', [[F.whey, 30], [F.kefir, 200], [F.arand, 50]], ['Pon el kéfir, la whey y los arándanos en el vaso de la batidora.', 'Tritura hasta que quede homogéneo.']),
    T('m7', 'Cottage con nectarina, chía y whey', [[F.cottage, 150], [F.nectarina, 1], [F.chia, 8], [F.whey, 15]], ['Mezcla el cottage con la whey.', 'Añade la nectarina en dados y la chía.'])
  ],
  cena: [
    T('n1', 'Tortilla de claras y huevos con verduras', [[F.huevo, 2], [F.claras, 150], [F.champi, 100], [F.espinacas, 80], [F.calabacin, 100], [F.aove, 8], [F.panInt, 2]],
      ['Saltea champiñones, calabacín y espinacas con el aceite hasta que se evapore el agua.', 'Añade los huevos y las claras batidos y cuaja a fuego medio.', 'Dale la vuelta, termina 1 minuto y sirve con pan integral tostado.']),
    T('n2', 'Lubina al horno con patata y pimiento', [[F.lubina, 200], [F.patata, 150], [F.pimRojo, 100], [F.cebolla, 60], [F.aove, 8]],
      ['Corta patata, pimiento y cebolla en láminas y hornea 20 minutos a 200 °C con un poco de aceite.', 'Coloca la lubina encima con sal y limón.', 'Hornea 12 minutos más hasta que esté jugosa.']),
    T('n3', 'Pollo con ensalada de rúcula y quinoa', [[F.pollo, 150], [F.quinoa, 40], [F.rucula, 50], [F.tomCherry, 100], [F.pipasCal, 10], [F.aove, 5]],
      ['Cuece la quinoa 12–15 minutos y deja enfriar.', 'Marca el pollo a la plancha y córtalo en tiras.', 'Mezcla con rúcula, tomate cherry, pipas y aliña con aceite.']),
    T('n4', 'Crema de calabaza y puerro con gambas', [[F.calabaza, 250], [F.puerro, 100], [F.zanahoria, 100], [F.gambas, 200], [F.aove, 8], [F.panCenteno, 2]],
      ['Cuece calabaza, puerro y zanahoria 20 minutos y tritura con el caldo.', 'Saltea las gambas peladas 2–3 minutos con ajo y el aceite.', 'Sirve la crema con las gambas encima y el pan de centeno.']),
    T('n5', 'Hamburguesa de pavo con boniato al horno y ensalada', [[F.burger, 180], [F.boniato, 150], [F.lechuga, 0.5], [F.tomate, 100], [F.aove, 5]],
      ['Hornea el boniato en bastones 25 minutos a 200 °C.', 'Cocina las hamburguesas a la plancha 4 minutos por lado.', 'Sirve con la ensalada de lechuga y tomate aliñada con aceite.']),
    T('n6', 'Bacalao con garbanzos y espinacas', [[F.bacalao, 200], [F.garbanzos, 150], [F.espinacas, 100], [F.aove, 8]],
      ['Saltea los garbanzos escurridos con ajo y el aceite 3 minutos.', 'Añade las espinacas hasta que se reduzcan.', 'Cocina el bacalao a la plancha 3 minutos por lado y colócalo sobre los garbanzos.']),
    T('n7', 'Wrap integral de pollo y verduras', [[F.tortilla, 2], [F.pollo, 150], [F.aguacate, 0.5], [F.lechuga, 0.5], [F.tomate, 100]],
      ['Cocina el pollo en tiras a la plancha con especias.', 'Calienta las tortillas 20 segundos por lado.', 'Rellena con pollo, aguacate machacado, lechuga y tomate y enrolla.'])
  ]
};
/* Día de la semana (0 = lunes) → plantilla de cada franja */
const WEEK_MENU = {};
for (let d = 0; d < 7; d++) WEEK_MENU[d] = { desayuno: 'd' + (d + 1), almuerzo: 'a' + (d + 1), comida: 'c' + (d + 1), merienda: 'm' + (d + 1), cena: 'n' + (d + 1) };

const SUPLEMENTOS = [
  { k: 'vitd', n: 'Vitamina D', sub: 'Según la pauta de tu médico', emo: '☀️' },
  { k: 'multi', n: 'Multi PRZ Pro', sub: 'Sin hierro añadido', emo: '💊' },
  { k: 'crea', n: 'Creatina', sub: '3–5 g con agua', emo: '⚡' },
  { k: 'omega', n: 'Omega-3', sub: 'Con una comida', emo: '🐟' }
];
/* ---------- Escalado de plantillas y totales (usa GABYFIT_CATALOG) ---------- */
const CAT = GABYFIT_CATALOG;
const BYID = CAT.ALIMENTOS_POR_ID;
function stepFor(food) {
  if (food.unidad === 'ud') return /huevo|pan|tortilla|tortita|tostada|kiwi|manzana|pera|naranja|mandarina|nectarina|ciruela/i.test(food.nombre + food.id) ? 1 : 0.5;
  return 0; // g / ml: se redondea por tramos
}
function roundQty(food, q) {
  if (food.unidad === 'ud') { const s = stepFor(food); return Math.max(s, Math.round(q / s) * s); }
  if (q < 15) return Math.max(1, Math.round(q));
  return Math.round(q / 5) * 5;
}
function itemsKcal(items) { return items.reduce((a, it) => a + CAT.macrosDe(BYID[it.id], it.q).kcal, 0); }
function mealTotals(m) {
  const t = { kcal: 0, p: 0, c: 0, g: 0 };
  m.it.forEach((x) => { const f = BYID[x.id]; if (!f) return; const mm = CAT.macrosDe(f, x.q); t.kcal += mm.kcal; t.p += mm.p; t.c += mm.c; t.g += mm.g; });
  t.p = Math.round(t.p * 10) / 10; t.c = Math.round(t.c * 10) / 10; t.g = Math.round(t.g * 10) / 10;
  return t;
}
/* Construye una comida a partir de una plantilla, escalada a `budget` kcal.
   1) escala proporcional  2) redondeo a pasos prácticos  3) ajuste fino: cambia de paso en paso
   el ingrediente que más acerca el total al objetivo (sin pasarse de -45 % / +60 % de lo base). */
function stepOf(food, q) {
  if (food.unidad === 'ud') return stepFor(food) || 0.5;
  return q < 15 ? 1 : 5;
}
function buildMeal(slotKey, tplId, budget) {
  const slot = SLOTS.find((s) => s.k === slotKey), tpl = TEMPLATES[slotKey].find((t) => t.id === tplId);
  const base = tpl.it.map(([id, q]) => ({ id, q }));
  const target = budget || slot.budget;
  const f = target / Math.max(1, itemsKcal(base));
  const it = base.map((x) => ({ id: x.id, q: roundQty(BYID[x.id], x.q * f) }));
  const lo = (i) => base[i].q * f * 0.55, hi = (i) => base[i].q * f * 1.6;
  for (let n = 0; n < 40; n++) {
    const cur = Math.abs(itemsKcal(it) - target);
    let best = null;
    it.forEach((x, i) => {
      const food = BYID[x.id], st = stepOf(food, x.q);
      [st, -st].forEach((d) => {
        const q = Math.round((x.q + d) * 100) / 100;
        if (q < st || q < lo(i) - st || q > hi(i) + st) return;
        const save = x.q; x.q = q; const e = Math.abs(itemsKcal(it) - target); x.q = save;
        if (e < cur && (!best || e < best.e)) best = { i, q, e };
      });
    });
    if (!best) break;
    it[best.i].q = best.q;
  }
  return { slot: slotKey, tpl: tplId, nombre: tpl.n, it, r: tpl.r };
}

/* ---------- Plan y fechas ---------- */
const planStart = () => state.plan.start;
const inPlan = (date) => date >= state.plan.start;
function activeDate() { const t = todayIso(); return t < planStart() ? planStart() : t; }
const weekStartOf = (date) => iso(addDays(parse(date), -dowIdx(parse(date))));
function cycleInfo(date) {
  const st = planStart();
  if (date < st) { const n = diffDays(date, st); return `Tu plan arranca el ${longDate(parse(st)).toLowerCase()} · faltan ${n} día${n === 1 ? '' : 's'}`; }
  const n = diffDays(st, date);
  return `Semana ${Math.floor(n / 7) + 1} del plan · día ${n + 1}`;
}

/* ---------- Entreno: sesiones ---------- */
const exMeta = (id) => CAT.EJERCICIOS_POR_ID[id];


function lastMark(id, before) {
  const dates = Object.keys(state.sessions).filter((d) => d < before).sort().reverse();
  for (const d of dates) {
    const ex = state.sessions[d].ex.find((x) => x.id === id);
    if (!ex) continue;
    const done = ex.sets.filter((s) => s.done);
    if (!done.length) continue;
    const b = done.reduce((a, s) => (s.kg > a.kg || (s.kg === a.kg && s.r > a.r) ? s : a));
    return { kg: b.kg, r: b.r, date: d };
  }
  return null;
}
function makeExercise(x, date) {
  const meta = exMeta(x.id), last = lastMark(x.id, date);
  const kg = last ? last.kg : (x.kg || 0);
  return { id: x.id, rest: x.rest || (meta ? meta.descanso : 90), sets: Array.from({ length: x.s }, () => ({ kg, r: x.r, done: false })) };
}
function sessionFor(date) {
  if (!inPlan(date)) return null;
  if (state.sessions[date]) return state.sessions[date];
  const base = state.plan.workouts[dowIdx(parse(date))];
  if (!base) return null;
  return { name: base.name, focus: base.focus, min: base.min, emoji: base.emoji, ex: base.ex.map((x) => makeExercise(x, date)) };
}
function ensureSession(date) {
  if (!state.sessions[date]) state.sessions[date] = sessionFor(date);
  return state.sessions[date];
}
function workoutProgress(date) {
  const s = sessionFor(date);
  if (!s) return { done: 0, total: 0, pct: 0 };
  let done = 0, total = 0;
  s.ex.forEach((e) => e.sets.forEach((x) => { total++; if (x.done) done++; }));
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
const UPPER = ['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Antebrazo'];
const isUpper = (ex) => { const m = exMeta(ex.id); return !!m && UPPER.includes(m.grupo); };
const restOf = (ex) => ex.rest || (exMeta(ex.id) ? exMeta(ex.id).descanso : 90);

/* ---------- Dieta ---------- */
const baseCache = {};
function baseMeal(slot, tplId) {
  const key = slot + '|' + tplId;
  if (!baseCache[key]) { const m = buildMeal(slot, tplId); delete m.r; baseCache[key] = m; }
  return clone(baseCache[key]);
}
function menuFor(date) {
  if (!inPlan(date)) return null;
  const ov = state.menus[date] || {}, dow = dowIdx(parse(date));
  return SLOTS.map((s) => ov[s.k] || baseMeal(s.k, WEEK_MENU[dow][s.k]));
}
function ensureMeal(date, slot) {
  const ov = (state.menus[date] = state.menus[date] || {});
  if (!ov[slot]) ov[slot] = menuFor(date).find((m) => m.slot === slot);
  return ov[slot];
}
const tplOf = (meal) => TEMPLATES[meal.slot].find((t) => t.id === meal.tpl);
const chk = (date) => (state.checks[date] = state.checks[date] || { m: {}, s: {} });
const isMeal = (date, slot) => !!(state.checks[date] && state.checks[date].m && state.checks[date].m[slot]);
const isSup = (date, k) => !!(state.checks[date] && state.checks[date].s && state.checks[date].s[k]);
function nutrition(date) {
  const zero = () => ({ kcal: 0, p: 0, c: 0, g: 0 }), out = { plan: zero(), eaten: zero() };
  const meals = menuFor(date);
  if (!meals) return out;
  meals.forEach((m) => {
    const t = mealTotals(m);
    for (const k in out.plan) { out.plan[k] += t[k]; if (isMeal(date, m.slot)) out.eaten[k] += t[k]; }
  });
  return out;
}
function defaultQty(f) { if (f.unidad === 'ud') return 1; return f.kcal > 450 ? 20 : 100; }
function altOptions(date, slot) {
  const cur = menuFor(date).find((m) => m.slot === slot), ct = mealTotals(cur);
  return TEMPLATES[slot].filter((t) => t.id !== cur.tpl).map((t) => {
    const m = buildMeal(slot, t.id, ct.kcal), tt = mealTotals(m);
    const dist = Math.abs(tt.p - ct.p) + Math.abs(tt.c - ct.c) + Math.abs(tt.g - ct.g) * 1.5 + Math.abs(tt.kcal - ct.kcal) * 0.35;
    delete m.r;
    return { meal: m, tot: tt, ref: ct, dist };
  }).sort((a, b) => a.dist - b.dist).slice(0, 2);
}

/* ---------- Compra ---------- */
function shopList(ws) {
  const auto = {};
  for (let i = 0; i < 7; i++) {
    const d = iso(addDays(parse(ws), i)), meals = menuFor(d);
    if (!meals) continue;
    meals.forEach((m) => m.it.forEach((x) => { auto[x.id] = (auto[x.id] || 0) + x.q; }));
  }
  const extra = state.shop.extra[ws] || [];
  const rows = Object.keys(auto).filter((id) => CAT.ALIMENTOS_POR_ID[id]).map((id) => ({ id, q: auto[id], f: CAT.ALIMENTOS_POR_ID[id] }));
  let total = 0;
  rows.forEach((r) => { r.cost = CAT.costeDe(r.f, r.q); total += r.cost; });
  extra.forEach((x) => { const f = CAT.ALIMENTOS_POR_ID[x.id]; if (f) total += CAT.costeDe(f, x.q); });
  return { rows, extra, total: Math.round(total * 100) / 100 };
}
function qtyLabel(f, q) {
  if (f.unidad === 'ud') return `${num(q, q % 1 ? 1 : 0)} ud`;
  if (q >= 1000) return `${num(q / 1000, 2)} ${f.unidad === 'ml' ? 'l' : 'kg'}`;
  return `${Math.round(q)} ${f.unidad}`;
}

/* ---------- FitDays ---------- */
const fitLog = () => [...state.fit.log].sort((a, b) => a.date.localeCompare(b.date));
const fitLast = () => { const l = fitLog(); return l[l.length - 1] || null; };
const fitPrev = () => { const l = fitLog(); return l.length > 1 ? l[l.length - 2] : null; };
const currentWeight = () => { const l = fitLast(); return l ? l.m.peso : null; };

/* ---------- Mensaje motivador diario ---------- */
const MSG_GENERIC = [
  '¡Vamos a por el día, [[GaBy]]!',
  'Disciplina y constancia. [[¡A por ello!]]',
  'Hoy toca sumar: [[cuerpo y mente]] en marcha',
  'Lo que haces hoy es [[lo que serás]] mañana',
  'Un día más, un paso más. [[Sin excusas]], GaBy',
  'Cada comida y cada serie cuentan: [[tú decides]]'
];
const MSG_WORKOUT = ['Hoy toca [[entrenar]]: cada serie cuenta, GaBy', 'Entreno en agenda: [[hazlo ahora]], el resto viene solo', 'Calienta el hombro, [[técnica primero]] y a por ello'];
const MSG_PRE = ['Tu plan arranca el [[4 de enero]]: ¡prepárate, GaBy!', 'Últimos días antes del plan: [[prepara la compra]]'];
function dailyMessage(d) {
  const di = iso(d), yday = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const s = sessionFor(di);
  const pool = di < planStart() ? [...MSG_PRE, ...MSG_GENERIC] : [...MSG_GENERIC, ...(s && s.ex.length ? MSG_WORKOUT : [])];
  return esc(pool[yday % pool.length]).replace(/\[\[(.+?)\]\]/g, '<span class="gold">$1</span>');
}

/* ---------- Componentes SVG ---------- */
function ring(pct, { size = 120, stroke = 12, color = 'url(#gGold)', id = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - clamp(pct, 0, 100) / 100), m = size / 2;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="${stroke}"/>
    <circle ${id ? `id="${id}"` : ''} cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${m} ${m})"/></svg>`;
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

/* Gráfica de línea interactiva (1 o más puntos). pts = [{t, v, label}] */
function metricChart(pts, { goal = null, unit = '', d = 1, w = 340, h = 210 } = {}) {
  const L = 44, R = 16, T = 22, B = 28;
  const vals = pts.map((p) => p.v).concat(goal != null ? [goal] : []);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pdv = (hi - lo) * 0.18 || Math.max(1, Math.abs(hi) * 0.05); lo -= pdv; hi += pdv;
  const t0 = Math.min(...pts.map((p) => p.t)), t1 = Math.max(...pts.map((p) => p.t));
  const X = (t) => (pts.length === 1 || t1 === t0 ? (L + (w - R)) / 2 : L + ((t - t0) / (t1 - t0)) * (w - L - R));
  const Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (h - T - B);
  let g = '';
  for (let i = 0; i < 4; i++) {
    const y = T + (i / 3) * (h - T - B), v = hi - (i / 3) * (hi - lo);
    g += `<line x1="${L}" x2="${w - R}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.07)"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" fill="#9aa4bb" font-size="11">${num(v, d > 0 && hi - lo < 12 ? 1 : 0)}</text>`;
  }
  const first = pts[0], last = pts[pts.length - 1];
  const dd = (t) => { const x = new Date(t); return `${x.getDate()} ${MON_S[x.getMonth()]}`; };
  g += `<text x="${X(first.t)}" y="${h - 8}" text-anchor="${pts.length === 1 ? 'middle' : 'start'}" fill="#9aa4bb" font-size="11">${dd(first.t)}</text>`;
  if (pts.length > 1) g += `<text x="${X(last.t)}" y="${h - 8}" text-anchor="end" fill="#9aa4bb" font-size="11">${dd(last.t)}</text>`;
  if (goal != null) g += `<line x1="${L}" x2="${w - R}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="#4ade80" stroke-dasharray="5 5" stroke-opacity=".7"/><text x="${w - R}" y="${Y(goal) - 5}" text-anchor="end" fill="#4ade80" font-size="11">Meta ${num(goal, 1)}</text>`;
  const xy = pts.map((p) => [X(p.t), Y(p.v)]);
  let body = '';
  if (xy.length > 1) {
    const path = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    body += `<path d="${path} L${xy[xy.length - 1][0].toFixed(1)} ${h - B} L${xy[0][0].toFixed(1)} ${h - B} Z" fill="url(#gArea)"/><path d="${path}" fill="none" stroke="#60a5fa" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  xy.forEach((p) => { body += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.6" fill="#60a5fa"/>`; });
  return `<svg class="chart mchart" viewBox="0 0 ${w} ${h}" data-w="${w}" data-h="${h}" data-pts='${JSON.stringify(xy.map((p, i) => ({ x: +p[0].toFixed(1), y: +p[1].toFixed(1), v: pts[i].v, l: pts[i].label })))}' data-unit="${esc(unit)}" data-d="${d}">
    ${g}${body}<g id="mk"></g><rect x="0" y="0" width="${w}" height="${h}" fill="transparent" id="mhit" style="touch-action:pan-y"/></svg>`;
}
function bindMetricChart() {
  const svg = $('.mchart'); if (!svg) return;
  const pts = JSON.parse(svg.dataset.pts), W = +svg.dataset.w, H = +svg.dataset.h, unit = svg.dataset.unit, d = +svg.dataset.d, mk = $('#mk', svg);
  const select = (i) => {
    const p = pts[i], txt = `${num(p.v, d)}${unit ? ' ' + unit : ''}`, lab = p.l, bw = Math.max(txt.length, lab.length) * 7.2 + 18, bx = clamp(p.x - bw / 2, 4, W - bw - 4), by = Math.max(2, p.y - 54);
    mk.innerHTML = `<line x1="${p.x}" x2="${p.x}" y1="${by + 40}" y2="${H - 28}" stroke="rgba(255,255,255,.3)" stroke-dasharray="3 3"/>
      <rect x="${bx}" y="${by}" width="${bw}" height="40" rx="10" fill="rgba(70,90,150,.85)" stroke="rgba(255,255,255,.25)"/>
      <text x="${bx + bw / 2}" y="${by + 17}" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${esc(txt)}</text>
      <text x="${bx + bw / 2}" y="${by + 32}" text-anchor="middle" fill="#cfd8ee" font-size="10.5">${esc(lab)}</text>
      <circle cx="${p.x}" cy="${p.y}" r="6" fill="#fff" stroke="#f5b82e" stroke-width="3"/>`;
  };
  const pick = (ev) => {
    const r = svg.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * W;
    let bi = 0; pts.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(pts[bi].x - x)) bi = i; });
    select(bi);
  };
  $('#mhit', svg).addEventListener('pointerdown', pick);
  $('#mhit', svg).addEventListener('pointermove', (ev) => { if (ev.pressure > 0 || ev.buttons) pick(ev); });
  select(pts.length - 1);
}

/* ---------- Piezas de interfaz ---------- */
const topbar = (title, back = false) => `<div class="topbar">${back ? '<button class="back" data-act="go" data-v="inicio" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' : ''}<h2 ${back ? '' : 'class="left"'}>${esc(title)}</h2></div>`;
const chkBtn = (on, act, attrs = '') => `<button class="chk ${on ? 'on' : ''}" data-act="${act}" ${attrs} aria-label="Marcar">${CHECK}</button>`;
const ibtn = (act, attrs) => `<button class="ibtn" data-act="${act}" ${attrs} aria-label="Información">i</button>`;
const kpiLine = (t) => `<span class="sub">${t}</span>`;

function dateStrip() {
  const d = parse(ui.date), start = addDays(d, -dowIdx(d)), t = todayIso();
  let chips = '';
  for (let i = 0; i < 7; i++) {
    const x = addDays(start, i), xi = iso(x);
    chips += `<button class="dchip ${xi === ui.date ? 'on' : ''} ${xi === t ? 'today' : ''} ${inPlan(xi) ? '' : 'off'}" data-act="date" data-v="${xi}">${DAYS_S[i]}<b>${x.getDate()}</b></button>`;
  }
  return `<div class="strip"><button class="arrow" data-act="dateShift" data-v="-7" aria-label="Semana anterior">‹</button><div class="days">${chips}</div><button class="arrow" data-act="dateShift" data-v="7" aria-label="Semana siguiente">›</button></div>
    <div class="stripbar"><div class="cycle">${esc(cycleInfo(ui.date))}</div><button class="btn-ghost calbtn ${ui.calOpen ? 'on' : ''}" data-act="calToggle">📅 ${ui.calOpen ? 'Cerrar' : 'Calendario'}</button></div>`;
}
function calendarCard(statusFn) {
  const m = parse(ui.calMonth), first = new Date(m.getFullYear(), m.getMonth(), 1), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), t = todayIso();
  let h = `<div class="card calcard"><div class="mhead"><button data-act="calShift" data-v="-1" aria-label="Mes anterior">‹</button><b>${monthYear(m)}</b><button data-act="calShift" data-v="1" aria-label="Mes siguiente">›</button></div><div class="cal">`;
  DAYS_S.forEach((x) => { h += `<div class="h">${x}</div>`; });
  for (let i = 0; i < dowIdx(first); i++) h += '<div class="c e"></div>';
  for (let d = 1; d <= n; d++) {
    const xi = `${m.getFullYear()}-${pad(m.getMonth() + 1)}-${pad(d)}`;
    h += `<button class="c ${statusFn(xi)} ${xi === t ? 't' : ''} ${xi === ui.date ? 's' : ''} ${inPlan(xi) ? '' : 'dis'}" data-act="calPick" data-v="${xi}">${d}<i></i></button>`;
  }
  return h + '</div><div class="note">● verde: día completado · ● dorado: en curso</div></div>';
}

/* ---------- Hojas modales ---------- */
let sheetStop = null;
function openSheet(html) {
  const s = $('#sheet');
  s.innerHTML = `<div class="sh-back" data-act="sheetClose"></div><div class="sh-panel" role="dialog" aria-modal="true"><button class="sh-x" data-act="sheetClose" aria-label="Cerrar">✕</button><div class="sh-body">${html}</div></div>`;
  s.classList.add('open'); document.body.classList.add('lock');
  $('.sh-panel', s).scrollTop = 0;
}
function closeSheet() {
  if (sheetStop) { sheetStop(); sheetStop = null; }
  const s = $('#sheet'); s.classList.remove('open'); s.innerHTML = ''; document.body.classList.remove('lock');
}
const sheetOpen = () => $('#sheet').classList.contains('open');

/* ---------- Toast ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400); }

/* ---------- Temporizador de descanso (barra fija) ---------- */
const timer = { total: 90, end: 0, running: false, done: false, label: '' };
let tick = null, audioCtx = null, wakeLock = null;
const mmss = (sec) => { const s = Math.ceil(sec); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
const shortcutUrl = (secs) => `shortcuts://run-shortcut?name=GaByFiT%20Descanso&input=text&text=${Math.max(1, Math.round(secs))}`;
function unlockAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* sin audio */ }
}
function beep() {
  try {
    unlockAudio(); if (!audioCtx) throw 0;
    [0, 0.22, 0.44].forEach((dt, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + dt;
      o.type = 'sine'; o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch (e) { /* sin audio */ }
  if (navigator.vibrate) navigator.vibrate([250, 120, 250, 120, 400]);
}
function timerLeft() { return timer.running ? Math.max(0, (timer.end - Date.now()) / 1000) : 0; }
function timerPaint() {
  const bar = $('#rest'); if (!bar) return;
  const show = timer.running || timer.done;
  bar.classList.toggle('on', show); document.body.classList.toggle('resting', show);
  if (!show) { bar.innerHTML = ''; return; }
  const left = timerLeft(), pct = timer.done ? 0 : (left / timer.total) * 100;
  if (!bar.firstChild) {
    bar.innerHTML = `<div class="ringwrap">${ring(100, { size: 52, stroke: 6, color: 'url(#gGreen)', id: 'restArc' })}<div class="rc"><b id="restTxt" style="font-size:13px"></b></div></div>
      <div class="rl"><b id="restLbl"></b><span id="restSub"></span></div>
      <button class="rb" data-act="restAdj" data-v="-15" aria-label="Restar 15 segundos">−15</button><button class="rb" data-act="restAdj" data-v="15" aria-label="Sumar 15 segundos">+15</button>
      <a class="rb watch" id="restWatch" href="#" aria-label="Avisar en el Apple Watch">⌚</a><button class="rb x" data-act="restStop" aria-label="Cerrar">✕</button>`;
  }
  const arc = $('#restArc'); if (arc) { const c = parseFloat(arc.getAttribute('stroke-dasharray')); arc.setAttribute('stroke-dashoffset', (c * (1 - clamp(pct, 0, 100) / 100)).toFixed(2)); }
  $('#restTxt').textContent = timer.done ? '0:00' : mmss(left);
  $('#restLbl').textContent = timer.done ? '¡Descanso terminado!' : 'Descanso';
  $('#restSub').textContent = timer.label || '';
  $('#restWatch').href = shortcutUrl(timer.done ? timer.total : left);
  bar.classList.toggle('fin', timer.done);
}
async function holdScreen(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}
function timerTick() {
  if (!timer.running) return;
  if (timer.end - Date.now() <= 0) {
    timer.running = false; timer.done = true; clearInterval(tick); beep(); holdScreen(false);
    clearTimeout(timerTick._h); timerTick._h = setTimeout(() => { if (timer.done) { timer.done = false; timerPaint(); } }, 20000);
  }
  timerPaint();
}
function timerStart(secs, label) {
  unlockAudio();
  timer.total = Math.max(5, secs); timer.end = Date.now() + secs * 1000; timer.running = true; timer.done = false; timer.label = label || '';
  clearInterval(tick); tick = setInterval(timerTick, 250); holdScreen(true); timerPaint();
}
function timerStop() { timer.running = false; timer.done = false; clearInterval(tick); holdScreen(false); timerPaint(); }
function timerAdjust(sec) {
  if (!timer.running) return;
  timer.end += sec * 1000; timer.total = Math.max(5, timer.total + sec);
  if (timer.end <= Date.now()) timer.end = Date.now() + 1000;
  timerPaint();
}

/* ---------- Imágenes de ejercicio ---------- */
const thumbImg = (ex) => {
  const m = typeof ex === 'string' ? exMeta(ex) : ex;
  if (!m) return '<span class="thumb">🏋️</span>';
  return `<span class="thumb"><img src="${CAT.urlsEjercicio(m)[0]}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=GABYFIT_CATALOG.ICONO_RESPALDO"></span>`;
};
async function fetchInstr(id) {
  if (state.instr[id]) return state.instr[id];
  try {
    const r = await fetch('https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/' + encodeURIComponent(id) + '.json');
    if (!r.ok) throw 0;
    const j = await r.json();
    if (Array.isArray(j.instructions) && j.instructions.length) { state.instr[id] = j.instructions.map(String); save(); return state.instr[id]; }
  } catch (e) { /* sin red */ }
  return null;
}

/* =====================================================================
   VISTAS
   ===================================================================== */
const views = {};
const pctOf = (v, t) => clamp(t ? (v / t) * 100 : 0, 0, 100);
const dn = (f) => f.nombre.replace(/ Hacendado/gi, '');
const kgTxt = (kg) => (kg ? `${num(kg, kg % 1 ? 1 : 0)} kg` : 'sin carga');

/* ---------- INICIO ---------- */
views.inicio = function () {
  const now = new Date(), t = activeDate(), nut = nutrition(t), s = sessionFor(t), prog = workoutProgress(t);
  const last = fitLast(), prev = fitPrev(), w = last ? last.m.peso : null, delta = last && prev ? last.m.peso - prev.m.peso : null;
  const goal = state.fit.goal, first = fitLog()[0], gp = w != null && first ? pctOf(first.m.peso - w, first.m.peso - goal) : 0;
  const ws = weekStartOf(t), list = shopList(ws);
  const log = fitLog();
  const chart = log.length > 1
    ? metricChart(log.map((x) => ({ t: parse(x.date).getTime(), v: x.m.peso, label: shortDate(x.date) })), { goal, unit: 'kg', d: 1, h: 190 })
    : (last ? `<div class="donutRow">${donut([{ v: last.m.masaGrasa, color: '#f59e0b' }, { v: last.m.masaMuscular, color: '#3b82f6' }, { v: last.m.masaOsea, color: '#a78bfa' }], { size: 124, stroke: 20, center: `<b style="font-size:16px">${num(last.m.grasa, 1)}%</b><small>grasa</small>` })}
      <div class="leg"><div><i style="background:#f59e0b"></i><span>Grasa</span><b>${num(last.m.masaGrasa, 1)} kg</b></div><div><i style="background:#3b82f6"></i><span>Músculo</span><b>${num(last.m.masaMuscular, 1)} kg</b></div><div><i style="background:#a78bfa"></i><span>Ósea</span><b>${num(last.m.masaOsea, 1)} kg</b></div></div></div>
      <div class="note">Registra otra pesada en FitDays para ver aquí tu evolución.</div>` : '<div class="empty">Registra tu primera pesada en FitDays</div>');
  return `
  <div class="hdr">
    <button class="avatar" data-act="avatar" aria-label="Cambiar foto"><img src="${esc(state.avatar || 'avatar.png')}" alt="GaByFiT"></button>
    <div class="brand"><h1>GaBy<i>FiT</i></h1><p>Tu centro de control personal</p></div>
    <button class="gear" data-act="go" data-v="ajustes" aria-label="Ajustes">${GEAR}</button>
  </div>
  <div class="hello"><h2>${dailyMessage(now)}</h2><p>${longDate(now)}</p></div>
  <div class="cycle" style="margin-bottom:12px">${esc(cycleInfo(todayIso()))}</div>
  <div class="row2">
    <div class="card kpi blue"><span class="ico">⚖️</span>
      <div class="val">${w != null ? num(w, 1) : '—'}<small>kg</small></div>
      ${delta != null ? `<div class="${delta <= 0 ? 'down' : 'up'}">${delta <= 0 ? '↓' : '↑'} ${num(Math.abs(delta), 1)} kg</div>` : `<div class="sub" style="margin-top:6px">${last ? shortDate(last.date) : ''}</div>`}
      <div class="lbl">Peso actual</div></div>
    <div class="card kpi warm"><span class="ico">🔥</span>
      <div class="val">${fmt(nut.eaten.kcal)}<small>kcal</small></div>
      <div class="lbl">Objetivo: ${fmt(state.profile.kcalTarget)}</div>
      <div class="bar"><i style="width:${pctOf(nut.eaten.kcal, state.profile.kcalTarget)}%"></i></div></div>
  </div>
  <div class="row2">
    <button class="card tile workout" data-act="nav" data-v="entreno"><span class="ti">🏋️</span><span class="tt"><span>${t === todayIso() ? 'Hoy' : esc(DAYS[dowIdx(parse(t))])}</span><b>${esc(s ? s.name.split('·')[0].trim() : 'Libre')}</b><span>${s && s.min ? s.min + ' min · ' + prog.done + '/' + prog.total : 'Descanso'}</span></span><span class="chev">›</span></button>
    <button class="card tile shop" data-act="nav" data-v="compra"><span class="ti">🛒</span><span class="tt"><span>Compra</span><b>${list.rows.length} productos</b><span>${eur(list.total)}</span></span><span class="chev">›</span></button>
  </div>
  <div class="card mt"><div class="sum"><h3>Tu progreso</h3><span class="sub">${log.length > 1 ? 'Peso · FitDays' : 'Composición corporal'}</span></div>${chart}</div>
  <div class="sect sm">Accesos rápidos</div>
  <div class="quick">
    <button data-act="nav" data-v="entreno"><span class="q c1">🏋️</span>Entreno</button>
    <button data-act="nav" data-v="dieta"><span class="q c2">🍴</span>Dieta</button>
    <button data-act="nav" data-v="compra"><span class="q c4">🛒</span>Compra</button>
    <button data-act="nav" data-v="fitdays"><span class="q c3">📊</span>FitDays</button>
    <button data-act="go" data-v="ajustes"><span class="q c5">⚙️</span>Ajustes</button>
  </div>
  <div class="card goal mt2"><span class="gi">🏆</span>
    <div class="gt"><b>Meta: ${num(goal, 1)} kg</b><span>${w != null ? `Te faltan ${num(Math.max(0, w - goal), 1)} kg` : 'Tú puedes conseguirlo 💪'}</span></div>
    <div class="ringwrap">${ring(gp, { size: 74, stroke: 8 })}<div class="rc"><b style="font-size:17px">${fmt(gp)}%</b></div></div></div>`;
};

/* ---------- ENTRENO ---------- */
function setRows(ex, i) {
  let h = '<div class="sets hd"><span>Serie</span><span>kg</span><span>Reps</span><span></span></div>';
  ex.sets.forEach((st, j) => {
    h += `<div class="sets"><span class="sn">${j + 1}</span>
      <input class="in sm" type="text" inputmode="decimal" value="${st.kg ? num(st.kg, st.kg % 1 ? 1 : 0) : '0'}" data-chg="setKg" data-i="${i}" data-j="${j}" aria-label="Peso serie ${j + 1}">
      <input class="in sm" type="text" inputmode="numeric" value="${st.r}" data-chg="setReps" data-i="${i}" data-j="${j}" aria-label="Repeticiones serie ${j + 1}">
      ${chkBtn(st.done, 'setChk', `data-i="${i}" data-j="${j}"`)}</div>`;
  });
  return h;
}
function exSummary(ex) {
  const s0 = ex.sets[0]; if (!s0) return 'sin series';
  const same = ex.sets.every((x) => x.kg === s0.kg && x.r === s0.r);
  return same ? `${ex.sets.length}×${s0.r} · ${kgTxt(s0.kg)}` : `${ex.sets.length} series · ${kgTxt(Math.max(...ex.sets.map((x) => x.kg)))} máx.`;
}
function lastTxt(ex, date) {
  const l = lastMark(ex.id, date);
  return l ? `Última marca: ${kgTxt(l.kg)} × ${l.r} · ${dm(l.date)}` : 'Sin marca previa';
}
function exBlock(date, ex, i) {
  const m = exMeta(ex.id), open = ui.openEx === i, done = ex.sets.filter((x) => x.done).length, all = ex.sets.length > 0 && done === ex.sets.length;
  let h = `<div class="exwrap ${open ? 'open' : ''}"><div class="ex" data-act="exOpen" data-i="${i}">${thumbImg(m)}
    <div class="et"><b>${esc(m ? m.nombre : ex.id)}</b><span id="exs${i}">${esc(exSummary(ex))} · ${done}/${ex.sets.length}</span><span class="last" id="exl${i}">${esc(lastTxt(ex, date))}</span></div>
    ${ibtn('exInfo', `data-id="${esc(ex.id)}"`)}${chkBtn(all, 'exAll', `data-i="${i}"`)}</div>`;
  if (open) {
    h += `<div class="exbody"><div id="setsBox">${setRows(ex, i)}</div>
      <div class="btn-row exctl"><button class="btn-ghost" data-act="setAdd" data-i="${i}">＋ Serie</button><button class="btn-ghost" data-act="setDel" data-i="${i}">－ Serie</button>
        <span class="restctl"><button data-act="restEx" data-i="${i}" data-v="-15" aria-label="Menos descanso">−</button><b id="exr${i}">${restOf(ex)} s</b><button data-act="restEx" data-i="${i}" data-v="15" aria-label="Más descanso">＋</button></span>
        <a class="btn-ghost watchbtn" href="${shortcutUrl(restOf(ex))}" aria-label="Avisar descanso en el Apple Watch">⌚</a></div>
      <div class="note">Descanso entre series. Al marcar una serie arranca el temporizador.</div>
      <div class="btn-row" style="margin-top:8px"><button class="btn-ghost danger" data-act="exDel" data-i="${i}">Quitar ejercicio</button></div></div>`;
  }
  return h + '</div>';
}
views.entreno = function () {
  const date = ui.date;
  let h = topbar('Entrenamiento') + dateStrip();
  if (ui.calOpen) h += calendarCard((xi) => { const p = workoutProgress(xi); return p.total && p.done === p.total ? 'full' : p.done ? 'part' : ''; });
  if (!inPlan(date)) return h + `<div class="card empty">Tu plan de entrenamiento arranca el <b>${longDate(parse(planStart())).toLowerCase()}</b>.<div class="mt"><button class="btn-gold" data-act="date" data-v="${planStart()}">Ir al primer día del plan</button></div></div>`;
  const s = sessionFor(date);
  if (!s) return h + '<div class="card empty">No hay entrenamiento para este día.</div>';
  const pr = workoutProgress(date), upper = s.ex.some(isUpper);
  h += `<div class="card hero"><span class="bg">${s.emoji || '🏋️'}</span><h3>${esc(s.name)}</h3><p>${esc(s.focus || '')}</p><p>${s.min ? '~' + s.min + ' min' : 'Día libre'}${pr.total ? ` · <b id="prog">${pr.done}/${pr.total} series</b>` : ''}</p></div>`;
  if (upper) h += `<div class="shield">🛡️ <span><b>Hombro y bíceps izq.:</b> carga moderada, recorrido corto, codos a ~45° y para si hay dolor punzante.</span></div>`;
  if (!s.ex.length) h += '<div class="card empty mt">Descanso activo 😴<br><span class="sub">Paseo suave y movilidad. Si quieres, añade ejercicios abajo.</span></div>';
  else {
    h += `<div class="sect sm" style="display:flex;justify-content:space-between"><span>Ejercicios</span><span class="sub" id="progPct">${pr.pct}%</span></div><div class="card" style="padding:6px 14px">`;
    s.ex.forEach((ex, i) => { h += exBlock(date, ex, i); });
    h += '</div>';
  }
  h += `<div class="mt"><button class="btn-ghost wide" data-act="exAdd">＋ Añadir ejercicio <span class="sub">(${CAT.EJERCICIOS.length} en el catálogo)</span></button></div>`;
  return h;
};

/* Hoja (i) del ejercicio */
function exInfoSheet(id) {
  const m = exMeta(id); if (!m) return;
  const tech = TECNICA[id];
  const risk = m.riesgo === 'libre' ? '<span class="pill ok">Sin restricción</span>' : '<span class="pill warn">Con precaución</span>';
  openSheet(`<h3 style="margin:0 40px 4px 0">${esc(m.nombre)}</h3><div class="sub">${esc(m.en)}</div>
    <div class="eximgbox"><img id="exImg" class="eximg" alt="${esc(m.nombre)}"></div>
    <div class="btn-row" style="margin:10px 0">${risk}<span class="pill">${esc(m.grupo)}</span><span class="pill">${esc(m.equipo)}</span><span class="pill">${esc(m.tipo)}</span><span class="pill">Descanso ${m.descanso} s</span></div>
    <div class="sub">Músculos: ${esc(m.musculos.join(', '))}</div>
    <div class="sect sm" style="margin-top:14px">Técnica</div>
    <ol class="steps" id="instr">${tech ? tech.map((x) => `<li>${esc(x)}</li>`).join('') : '<li class="sub">Cargando pasos…</li>'}</ol>
    <div class="guard"><b>🛡️ Protección hombro / bíceps izquierdo</b><p>${esc(m.nota)}</p>
      <details><summary>Reglas generales de tu lesión</summary><ul>${CAT.RESTRICCIONES.reglas.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details></div>
    <div class="note">Imágenes: free-exercise-db (dominio público). Pautas generales; contrástalas con tu fisioterapeuta.</div>`);
  sheetStop = CAT.animarEjercicio($('#exImg'), m, { intervalo: 900 });
  if (!tech) fetchInstr(id).then((ins) => {
    const el = $('#instr'); if (!el || !sheetOpen()) return;
    el.innerHTML = ins ? ins.map((x) => `<li>${esc(x)}</li>`).join('') + '<li class="sub">(pasos en inglés, origen free-exercise-db)</li>' : '<li class="sub">Sin conexión: pasos no disponibles ahora mismo.</li>';
  });
}

/* Hoja "+ Añadir ejercicio" */
const exAddState = { q: '', g: '' };
function exAddResults() {
  const res = CAT.buscarEjercicios(exAddState.q, exAddState.g ? { grupo: exAddState.g } : {});
  const shown = res.slice(0, 60);
  return `<div class="sub" style="margin:8px 2px">${res.length} ejercicio${res.length === 1 ? '' : 's'}${res.length > shown.length ? ` · mostrando ${shown.length}` : ''}</div>` +
    (shown.map((e) => `<div class="li"><div class="lt"><b>${esc(e.nombre)}</b><small>${esc(e.grupo)} · ${esc(e.equipo)} · ${e.riesgo === 'libre' ? 'sin restricción' : 'con precaución'}</small></div>${ibtn('exInfo', `data-id="${esc(e.id)}"`)}<button class="btn-ghost addb" data-act="exPick" data-id="${esc(e.id)}">＋</button></div>`).join('') || '<div class="empty">Sin resultados</div>');
}
function exAddSheet() {
  const dow = dowIdx(parse(ui.date));
  openSheet(`<h3 style="margin:0 40px 10px 0">Añadir ejercicio</h3>
    <input class="in" id="exQ" type="search" placeholder="Buscar: prensa, remo, glúteo…" data-inp="exSearch" value="${esc(exAddState.q)}" autocomplete="off">
    <div class="chips"><button class="chip ${exAddState.g ? '' : 'on'}" data-act="exGroup" data-v="">Todos</button>${CAT.GRUPOS.map((g) => `<button class="chip ${exAddState.g === g ? 'on' : ''}" data-act="exGroup" data-v="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    <label class="check"><input type="checkbox" id="exFix"> Añadir también a mi rutina fija de los ${DAYS[dow].toLowerCase()}s</label>
    <div id="exRes">${exAddResults()}</div>`);
}

/* ---------- DIETA ---------- */
function mealItemRows(date, m) {
  return m.it.map((x, k) => {
    const f = CAT.ALIMENTOS_POR_ID[x.id]; if (!f) return '';
    const mm = CAT.macrosDe(f, x.q), u = f.unidad === 'ud' ? 'ud' : f.unidad;
    return `<div class="li mi-row"><div class="lt"><b>${esc(dn(f))}</b><small id="ik-${m.slot}-${k}">${mm.kcal} kcal · P ${num(mm.p)} · C ${num(mm.c)} · G ${num(mm.g)}</small></div>
      <input class="in sm qty" type="text" inputmode="decimal" value="${num(x.q, x.q % 1 ? 1 : 0)}" data-chg="qty" data-slot="${m.slot}" data-k="${k}" aria-label="Cantidad de ${esc(f.nombre)}"><span class="unit">${u}</span>
      ${ibtn('foodInfo', `data-id="${esc(x.id)}" data-q="${x.q}"`)}<button class="xbtn" data-act="itemDel" data-slot="${m.slot}" data-k="${k}" aria-label="Quitar">✕</button></div>`;
  }).join('');
}
function dietTopCard(date) {
  const nut = nutrition(date), tg = state.profile.macros, kt = state.profile.kcalTarget;
  const macro = (n, v, t, col) => `<div><i class="dot" style="background:${col}"></i><span>${n}</span><b>${fmt(v)} / ${t} g</b></div>`;
  return `<div class="card" id="dietTop"><div class="dietTop"><div class="ringwrap">${ring(pctOf(nut.eaten.kcal, kt), { size: 118, stroke: 12 })}<div class="rc"><b>${fmt(nut.eaten.kcal)}</b><small>de ${fmt(kt)} kcal</small></div></div>
    <div class="macros">${macro('Proteína', nut.eaten.p, tg.p, '#3b82f6')}${macro('Carbohidratos', nut.eaten.c, tg.c, '#f59e0b')}${macro('Grasas', nut.eaten.g, tg.g, '#a78bfa')}</div></div>
    <div class="note">Plan del día: <b>${fmt(nut.plan.kcal)} kcal</b> · P ${fmt(nut.plan.p)} · C ${fmt(nut.plan.c)} · G ${fmt(nut.plan.g)}</div></div>`;
}
function mealBlock(date, m, idx) {
  const s = SLOTS.find((x) => x.k === m.slot), t = mealTotals(m), open = ui.openMeal === m.slot, on = isMeal(date, m.slot);
  let h = `<div class="mealwrap ${open ? 'open' : ''}"><div class="meal" data-act="mealOpen" data-slot="${m.slot}"><span class="mi m${idx % 4}">${s.emo}</span>
    <div class="mt"><b>${s.n}</b><span class="k" id="mk-${m.slot}">${t.kcal} kcal</span><small>${esc(m.nombre)}</small><small id="mm-${m.slot}">P ${num(t.p)} · C ${num(t.c)} · G ${num(t.g)}</small></div>
    ${ibtn('recipe', `data-slot="${m.slot}"`)}${chkBtn(on, 'mealChk', `data-slot="${m.slot}"`)}</div>`;
  if (open) {
    h += `<div class="mbody"><div id="items-${m.slot}">${mealItemRows(date, m)}</div>
      <div class="btn-row" style="margin-top:10px"><button class="btn-ghost" data-act="foodAdd" data-slot="${m.slot}">＋ Alimento</button><button class="btn-ghost alt" data-act="altOpen" data-slot="${m.slot}">↻ Alternativa</button></div>
      <div class="note">Cambia gramos o unidades y las kcal y macros se recalculan al momento.</div></div>`;
  }
  return h + '</div>';
}
views.dieta = function () {
  const date = ui.date;
  let h = topbar('Dieta') + dateStrip();
  if (ui.calOpen) h += calendarCard((xi) => { if (!inPlan(xi)) return ''; const ms = SLOTS.filter((s) => isMeal(xi, s.k)).length; return ms === 5 ? 'full' : ms ? 'part' : ''; });
  if (!inPlan(date)) return h + `<div class="card empty">Tu dieta arranca el <b>${longDate(parse(planStart())).toLowerCase()}</b>.<div class="mt"><button class="btn-gold" data-act="date" data-v="${planStart()}">Ir al primer día del plan</button></div></div>`;
  h += dietTopCard(date);
  const meals = menuFor(date);
  h += '<div class="sect sm">Comidas del día</div>' + meals.map((m, i) => mealBlock(date, m, i)).join('');
  h += `<div class="sect sm">Suplementación</div><div class="card" style="padding:4px 14px">${SUPLEMENTOS.map((s) => `<div class="li"><span class="semo">${s.emo}</span><div class="lt"><b>${s.n}</b><small>${s.sub}</small></div>${chkBtn(isSup(date, s.k), 'supChk', `data-k="${s.k}"`)}</div>`).join('')}</div>
  <div class="note" style="margin:10px 4px">Menú orientado a hígado graso y HbA1c 5,8 %: fibra alta, grasa mayoritariamente insaturada y sin azúcares añadidos. Son pautas generales; contrástalas con tu médico o dietista. El Multi PRZ Pro, sin hierro añadido (tu ferritina es alta).</div>`;
  return h;
};
function recipeSheet(date, slot) {
  const m = menuFor(date).find((x) => x.slot === slot), t = mealTotals(m), tpl = tplOf(m), sl = SLOTS.find((x) => x.k === slot);
  openSheet(`<h3 style="margin:0 40px 2px 0">${sl.emo} ${esc(m.nombre)}</h3><div class="sub">${sl.n} · ${t.kcal} kcal · P ${num(t.p)} · C ${num(t.c)} · G ${num(t.g)}</div>
    <div class="sect sm">Ingredientes (tus cantidades)</div>
    ${m.it.map((x) => { const f = CAT.ALIMENTOS_POR_ID[x.id]; return f ? `<div class="li"><div class="lt"><b>${esc(f.nombre)}</b></div><div class="lv">${num(x.q, x.q % 1 ? 1 : 0)} ${f.unidad}</div></div>` : ''; }).join('')}
    <div class="sect sm">Preparación</div><ol class="steps">${(tpl ? tpl.r : []).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`);
}
function altSheet(date, slot) {
  const opts = altOptions(date, slot), sl = SLOTS.find((x) => x.k === slot);
  const d = (a, b, u) => { const v = Math.round((a - b) * 10) / 10; return `<span class="${v === 0 ? '' : v > 0 ? 'dpos' : 'dneg'}">${v === 0 ? '=' : (v > 0 ? '+' : '') + num(v, v % 1 ? 1 : 0) + u}</span>`; };
  openSheet(`<h3 style="margin:0 40px 4px 0">↻ Alternativa · ${sl.n}</h3><div class="sub">Dos opciones con kcal y macros equivalentes (diferencia respecto a tu comida actual).</div>` +
    opts.map((o, i) => `<div class="card altc"><b>${esc(o.meal.nombre)}</b>
      <div class="sub" style="margin:4px 0">${o.tot.kcal} kcal (${d(o.tot.kcal, o.ref.kcal, '')}) · P ${num(o.tot.p)} (${d(o.tot.p, o.ref.p, '')}) · C ${num(o.tot.c)} (${d(o.tot.c, o.ref.c, '')}) · G ${num(o.tot.g)} (${d(o.tot.g, o.ref.g, '')})</div>
      <div class="note" style="margin:0 0 10px">${o.meal.it.map((x) => { const f = CAT.ALIMENTOS_POR_ID[x.id]; return f ? esc(f.nombre.replace(/ (Hacendado|hacendado)/g, '')) + ' ' + num(x.q, x.q % 1 ? 1 : 0) + (f.unidad === 'ud' ? ' ud' : ' ' + f.unidad) : ''; }).join(' · ')}</div>
      <button class="btn-gold" data-act="altPick" data-slot="${slot}" data-i="${i}">Usar esta opción</button></div>`).join(''));
  altSheet.opts = opts;
}
const foodAddState = { q: '', slot: null, mode: 'meal' };
function foodAddResults() {
  const res = CAT.buscarAlimentos(foodAddState.q).slice(0, 50);
  return res.map((f) => `<div class="li"><div class="lt"><b>${esc(f.nombre)}</b><small>${esc(f.tienda)} · ${f.kcal} kcal/100${f.unidad === 'ud' ? 'g' : f.unidad}</small></div>${ibtn('foodInfo', `data-id="${esc(f.id)}"`)}<button class="btn-ghost addb" data-act="foodPick" data-id="${esc(f.id)}">＋</button></div>`).join('') || '<div class="empty">Sin resultados</div>';
}
function foodAddSheet(slot, mode) {
  foodAddState.slot = slot; foodAddState.mode = mode || 'meal'; foodAddState.q = '';
  openSheet(`<h3 style="margin:0 40px 10px 0">Añadir alimento</h3><input class="in" id="foodQ" type="search" placeholder="Buscar entre los ${CAT.ALIMENTOS.length} productos…" data-inp="foodSearch" autocomplete="off"><div id="foodRes" style="margin-top:6px">${foodAddResults()}</div>`);
}
function foodInfoSheet(id, q) {
  const f = CAT.ALIMENTOS_POR_ID[id]; if (!f) return;
  const per = f.unidad === 'ud' ? 'g' : f.unidad, row = (n, v, u) => `<div class="li"><div class="lt"><b>${n}</b></div><div class="lv">${v}${u ? ' ' + u : ''}</div></div>`;
  const ud = f.unidad === 'ud' ? CAT.macrosDe(f, 1) : null;
  const mine = q ? CAT.macrosDe(f, +q) : null;
  openSheet(`<h3 style="margin:0 40px 2px 0">${esc(f.nombre)}</h3><div class="sub">${esc(f.tienda)} · ${esc(f.categoria)}</div>
    <div class="sect sm">Valores por 100 ${per}</div><div class="card" style="padding:2px 14px">${row('Energía', f.kcal, 'kcal')}${row('Proteínas', num(f.p, 1), 'g')}${row('Hidratos de carbono', num(f.c, 1), 'g')}${row('Grasas', num(f.g, 1), 'g')}</div>
    ${ud ? `<div class="sect sm">Por unidad (≈ ${f.gUd} g)</div><div class="card" style="padding:2px 14px">${row('Energía', ud.kcal, 'kcal')}${row('Proteínas', num(ud.p, 1), 'g')}${row('Hidratos de carbono', num(ud.c, 1), 'g')}${row('Grasas', num(ud.g, 1), 'g')}</div>` : ''}
    ${mine ? `<div class="sect sm">En tu cantidad (${num(+q, +q % 1 ? 1 : 0)} ${f.unidad})</div><div class="card" style="padding:2px 14px">${row('Energía', mine.kcal, 'kcal')}${row('Proteínas', num(mine.p, 1), 'g')}${row('Hidratos', num(mine.c, 1), 'g')}${row('Grasas', num(mine.g, 1), 'g')}</div>` : ''}
    <div class="sect sm">Precio orientativo</div><div class="card" style="padding:2px 14px">${row('Precio', eur(f.precio), '/ ' + f.precioPor)}${f.pack ? row('Formato', f.pack, f.unidad === 'ud' ? 'uds' : '') : ''}</div>
    ${f.nota ? `<div class="note">${esc(f.nota)}</div>` : ''}<div class="note">Valores de referencia; confirma la etiqueta del producto antes de depender de ellos.</div>`);
}

/* ---------- COMPRA ---------- */
function shopResults() {
  if (!ui.shopQ.trim()) return '';
  const res = CAT.buscarAlimentos(ui.shopQ).slice(0, 12);
  return `<div class="card" style="padding:4px 14px;margin-top:10px">${res.map((f) => `<div class="li"><div class="lt"><b>${esc(f.nombre)}</b><small>${esc(f.tienda)} · ${f.kcal} kcal/100${f.unidad === 'ud' ? 'g' : f.unidad}</small></div>${ibtn('foodInfo', `data-id="${esc(f.id)}"`)}<button class="btn-ghost addb" data-act="shopAdd" data-id="${esc(f.id)}">＋</button></div>`).join('') || '<div class="empty">Sin resultados</div>'}</div>`;
}
views.compra = function () {
  const ws = ui.shopWeek, list = shopList(ws), bought = state.shop.bought[ws] || {}, we = iso(addDays(parse(ws), 6));
  const a = parse(ws), b = parse(we), range = `${a.getDate()} ${MON_S[a.getMonth()]} – ${b.getDate()} ${MON_S[b.getMonth()]} ${b.getFullYear()}`;
  const doneN = list.rows.filter((r) => bought[r.id]).length;
  let h = topbar('Compra') + `<div class="card"><div class="mhead"><button data-act="shopShift" data-v="-7" aria-label="Semana anterior">‹</button><b>${range}</b><button data-act="shopShift" data-v="7" aria-label="Semana siguiente">›</button></div>
    <div class="row2" style="margin-top:6px"><div class="stat"><b>${eur(list.total).replace(' €', '')}<small>€</small></b><span>Coste orientativo</span></div><div class="stat"><b>${doneN}<small>/ ${list.rows.length}</small></b><span>Comprados</span></div></div>
    ${list.rows.length ? '' : `<div class="note">Esta semana no hay plan: la dieta empieza el ${longDate(parse(planStart())).toLowerCase()}. Ve a la semana siguiente con ›.</div>`}</div>
    <input class="in mt" id="shopQ" type="search" placeholder="Buscar entre los ${CAT.ALIMENTOS.length} productos y añadir…" data-inp="shopSearch" value="${esc(ui.shopQ)}" autocomplete="off"><div id="shopRes">${shopResults()}</div>`;
  const byCat = {};
  list.rows.forEach((r) => { (byCat[r.f.categoria] = byCat[r.f.categoria] || []).push(r); });
  CAT.CATEGORIAS_ALIMENTO.forEach((c) => {
    const rows = byCat[c]; if (!rows) return;
    h += `<div class="sect sm">${esc(c)}</div><div class="card" style="padding:2px 14px">` + rows.sort((x, y) => x.f.nombre.localeCompare(y.f.nombre, 'es')).map((r) => `<div class="li ${bought[r.id] ? 'done' : ''}">${chkBtn(!!bought[r.id], 'shopChk', `data-id="${esc(r.id)}"`)}<div class="lt"><b>${esc(r.f.nombre)}</b><small>${esc(r.f.tienda)} · ${qtyLabel(r.f, r.q)}</small></div><div class="lv">${eur(r.cost)}</div>${ibtn('foodInfo', `data-id="${esc(r.id)}" data-q="${r.q}"`)}</div>`).join('') + '</div>';
  });
  if (list.extra.length) {
    h += `<div class="sect sm">Añadidos por ti</div><div class="card" style="padding:2px 14px">` + list.extra.map((x, k) => { const f = CAT.ALIMENTOS_POR_ID[x.id]; return f ? `<div class="li"><div class="lt"><b>${esc(f.nombre)}</b><small>${esc(f.tienda)} · ${eur(CAT.costeDe(f, x.q))}</small></div><input class="in sm qty" type="text" inputmode="decimal" value="${num(x.q, x.q % 1 ? 1 : 0)}" data-chg="extraQty" data-k="${k}" aria-label="Cantidad"><span class="unit">${f.unidad}</span>${ibtn('foodInfo', `data-id="${esc(x.id)}" data-q="${x.q}"`)}<button class="xbtn" data-act="extraDel" data-k="${k}" aria-label="Quitar">✕</button></div>` : ''; }).join('') + '</div>';
  }
  h += '<div class="note" style="margin:12px 4px">La lista suma los ingredientes de la dieta activa de los 7 días (incluidos los cambios que hagas en cada comida). Precios aproximados y por la cantidad que consumes: en la tienda pagas el envase completo.</div>';
  return h;
};

/* ---------- FITDAYS ---------- */
function deltaHtml(f, cur, prev) {
  if (prev == null) return '<span class="dl neu">Primera medición</span>';
  const d = Math.round((cur - prev) * Math.pow(10, f.d + 1)) / Math.pow(10, f.d + 1);
  if (d === 0) return `<span class="dl neu">= ant. ${fitVal(f, prev)}</span>`;
  const good = f.good == null ? null : (f.good === 'down' ? d < 0 : d > 0);
  return `<span class="dl ${good == null ? 'neu' : good ? 'ok' : 'bad'}">${d > 0 ? '▲' : '▼'} ${num(Math.abs(d), f.d)} <small>ant. ${fitVal(f, prev)}</small></span>`;
}
views.fitdays = function () {
  const log = fitLog(), last = log[log.length - 1], prev = log.length > 1 ? log[log.length - 2] : null;
  let h = topbar('FitDays');
  if (!last) return h + '<div class="card empty">Aún no hay mediciones.<div class="mt"><button class="btn-gold" data-act="fitNew">＋ Registrar medición</button></div></div>';
  const m = last.m, first = log[0], goal = state.fit.goal, gp = pctOf(first.m.peso - m.peso, first.m.peso - goal);
  h += `<div class="card hero fithero"><span class="bg">⚖️</span><div class="sub">${prev ? 'Última medición' : 'Medición'} · ${shortDate(last.date)}</div>
    <div class="big">${num(m.peso, 2)} <small style="font-size:20px">kg</small></div><div class="sub">IMC ${num(m.imc, 1)} · Grasa ${num(m.grasa, 1)} % · Visceral ${num(m.grasaVisc, 1)}</div>
    <div class="bar" style="margin-top:12px"><i style="width:${gp}%"></i></div><div class="sub" style="margin-top:6px">Meta ${num(goal, 1)} kg · ${fmt(gp)} % del camino · faltan ${num(Math.max(0, m.peso - goal), 1)} kg</div></div>
    <div class="btn-row mt"><button class="btn-gold" style="flex:1" data-act="fitNew">＋ Nueva medición</button></div>
    <div class="sect sm" style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span>Anterior vs. actual</span>${prev ? `<span class="sub" style="white-space:nowrap">${dm(prev.date)} → ${dm(last.date)}</span>` : ''}</div><div class="note" style="margin:-4px 2px 10px">Toca una medida para ver su gráfica${prev ? '' : '. La comparativa aparecerá al registrar la siguiente medición.'}</div>
    <div class="grid2">`;
  FIT.forEach((f) => {
    h += `<button class="card mtile" data-act="fitMetric" data-k="${f.k}"><span class="mn">${f.ico} ${f.n}</span><span class="mv">${fitVal(f, m[f.k])}<small>${f.u}</small></span>${deltaHtml(f, m[f.k], prev ? prev.m[f.k] : null)}</button>`;
  });
  h += '</div>';
  h += `<div class="card mt"><div class="sum"><h3>Composición</h3><span class="sub">${shortDate(last.date)}</span></div><div class="donutRow">${donut([{ v: m.masaGrasa, color: '#f59e0b' }, { v: m.masaMuscular, color: '#3b82f6' }, { v: m.masaOsea, color: '#a78bfa' }], { size: 124, stroke: 20, center: `<b style="font-size:16px">${num(m.peso, 1)}</b><small>kg</small>` })}
    <div class="leg"><div><i style="background:#f59e0b"></i><span>Grasa</span><b>${num(m.masaGrasa, 1)} kg</b></div><div><i style="background:#3b82f6"></i><span>Músculo</span><b>${num(m.masaMuscular, 1)} kg</b></div><div><i style="background:#a78bfa"></i><span>Ósea</span><b>${num(m.masaOsea, 1)} kg</b></div></div></div></div>`;
  h += `<div class="sect sm">Historial</div><div class="card" style="padding:2px 14px">${[...log].reverse().map((x) => `<div class="li"><div class="lt"><b>${shortDate(x.date)}</b><small>${num(x.m.peso, 2)} kg · grasa ${num(x.m.grasa, 1)} % · músculo ${num(x.m.masaMuscular, 1)} kg</small></div><button class="xbtn" data-act="fitDel" data-d="${x.date}" aria-label="Borrar medición">🗑</button></div>`).join('')}</div>
    <div class="btn-row mt"><button class="btn-ghost" style="flex:1" data-act="fitExport">⬇︎ Exportar JSON</button><button class="btn-ghost" style="flex:1" data-act="fitImport">⬆︎ Importar JSON</button></div>`;
  return h;
};
function fitMetricSheet(k) {
  const f = FIT_BY[k], log = fitLog(), last = log[log.length - 1], prev = log.length > 1 ? log[log.length - 2] : null;
  const pts = log.filter((x) => x.m[k] != null).map((x) => ({ t: parse(x.date).getTime(), v: x.m[k], label: shortDate(x.date) }));
  const goal = k === 'peso' ? state.fit.goal : null;
  openSheet(`<h3 style="margin:0 40px 2px 0">${f.ico} ${f.n}</h3><div class="sub">${last ? shortDate(last.date) : ''}</div>
    <div class="row2" style="margin:12px 0"><div class="stat"><b>${fitVal(f, last ? last.m[k] : null)}<small>${f.u}</small></b><span>Actual</span></div><div class="stat"><b>${prev ? fitVal(f, prev.m[k]) : '—'}<small>${prev ? f.u : ''}</small></b><span>Anterior${prev ? ' · ' + dm(prev.date) : ''}</span></div></div>
    ${pts.length ? metricChart(pts, { goal, unit: f.u, d: f.d }) : '<div class="empty">Sin datos</div>'}
    <div class="note">${pts.length > 1 ? 'Toca o arrastra sobre la gráfica para ver cada medición.' : 'Con una sola medición solo hay un punto: registra otra pesada para ver la evolución.'}</div>`);
  bindMetricChart();
}
function fitNewSheet() {
  const base = fitLast() ? fitLast().m : {};
  openSheet(`<h3 style="margin:0 40px 4px 0">Nueva medición</h3><div class="sub">Copia los valores de tu báscula FitDays. Los campos vienen con tu última medición.</div>
    <div class="field"><label>Fecha</label><input class="in" type="date" id="fitDate" value="${todayIso()}"></div>
    <div class="grid2" style="margin-top:4px">${FIT.map((f) => `<div class="field"><label>${f.n}${f.u ? ' (' + f.u + ')' : ''}</label><input class="in" type="text" inputmode="decimal" data-fit="${f.k}" value="${base[f.k] != null ? num(base[f.k], f.d) : ''}"></div>`).join('')}
    <div class="field"><label>Meta de peso (kg)</label><input class="in" type="text" inputmode="decimal" id="fitGoal" value="${num(state.fit.goal, 1)}"></div></div>
    <div class="mt"><button class="btn-gold" data-act="fitSave">Guardar medición</button></div>`);
}

/* ---------- AJUSTES ---------- */
views.ajustes = function () {
  return topbar('Ajustes', true) + `
  <div class="card"><h3>Foto de perfil</h3><div class="btn-row"><button class="btn-ghost" data-act="avatar">Cambiar foto</button>${state.avatar ? '<button class="btn-ghost" data-act="avatarReset">Usar avatar.png</button>' : ''}</div></div>
  <div class="card"><h3>Copia de seguridad</h3><div class="sub">Todo se guarda en IndexedDB de este iPhone. Exporta un JSON de vez en cuando y guárdalo en iCloud.</div>
    <div class="btn-row mt"><button class="btn-ghost" data-act="exportAll">⬇︎ Exportar todo</button><button class="btn-ghost" data-act="importAll">⬆︎ Importar</button></div><div class="note" id="storeInfo">Calculando espacio…</div></div>
  <div class="card"><h3>⌚ Aviso en el Apple Watch</h3><div class="sub">El botón ⌚ abre el atajo <b>GaByFiT Descanso</b>. Créalo en la app Atajos:</div>
    <ol class="steps"><li>Nuevo atajo → nómbralo exactamente <b>GaByFiT Descanso</b>.</li><li>Acción «Recibir entrada» (tipo Texto).</li><li>Acción «Esperar» con la variable de entrada (segundos).</li><li>Acción «Mostrar notificación» o «Reproducir sonido».</li><li>Activa «Mostrar en Apple Watch».</li></ol>
    <div class="note">Al lanzarlo, iOS abre Atajos. Si bloqueas el iPhone, el temporizador interno se pausa; el atajo sí te avisa en el reloj.</div></div>
  <div class="card"><h3>Plan</h3><div class="sub">Arranque: ${esc(longDate(parse(planStart())))} de ${parse(planStart()).getFullYear()}. Catálogo ${esc(CAT.version)}: ${CAT.ALIMENTOS.length} alimentos y ${CAT.EJERCICIOS.length} ejercicios.</div>
    <div class="btn-row mt"><button class="btn-ghost danger" data-act="planReset">Restablecer rutinas y menús</button></div><div class="note">No borra tus marcas, checks, compra ni mediciones de FitDays.</div></div>`;
};

/* =====================================================================
   RENDER, EVENTOS Y ACCIONES
   ===================================================================== */
const NAV_OF = { inicio: 'inicio', entreno: 'entreno', dieta: 'dieta', compra: 'compra', fitdays: 'fitdays', ajustes: 'inicio' };
function render(keep) {
  const y = window.scrollY;
  let html;
  try { html = views[ui.view](); }
  catch (e) { console.error(e); html = '<div class="screen"><div class="card empty">No se pudo mostrar esta pantalla.<div class="mt"><button class="btn-gold" data-act="nav" data-v="inicio">Volver al inicio</button></div></div></div>'; }
  $('#app').innerHTML = html;
  $$('#nav button').forEach((b) => {
    b.classList.toggle('on', b.dataset.v === NAV_OF[ui.view]);
    const s = b.querySelector('.ni'); if (!s.firstChild) s.innerHTML = icon(b.dataset.v);
  });
  if (keep) window.scrollTo(0, y);
  if (ui.view === 'ajustes') storeInfo();
}
function go(view) { ui.view = view; ui.calOpen = false; ui.openEx = null; ui.openMeal = null; ui.shopQ = ''; render(); window.scrollTo(0, 0); }
async function storeInfo() {
  const el = $('#storeInfo'); if (!el) return;
  try {
    const e = await navigator.storage.estimate(), p = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    if ($('#storeInfo')) $('#storeInfo').textContent = `Espacio usado: ${(e.usage / 1048576).toFixed(1)} MB${e.quota ? ' de ' + Math.round(e.quota / 1048576) + ' MB disponibles' : ''} · ${DB.ok ? 'IndexedDB' : 'localStorage (IndexedDB no disponible)'}${p ? ' · almacenamiento persistente' : ''}`;
  } catch (err) { el.textContent = DB.ok ? 'Datos en IndexedDB.' : 'IndexedDB no disponible: se usa localStorage.'; }
}

/* ---------- Import / export ---------- */
function exportJson(obj, name) {
  const json = JSON.stringify(obj, null, 2);
  const file = new File([json], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'GaByFiT' }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('JSON exportado');
}
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s));
function cleanFitEntry(e) {
  if (!isObj(e) || !isDate(e.date) || !isObj(e.m)) return null;
  const m = {};
  FIT.forEach((f) => { const v = e.m[f.k]; if (typeof v === 'number' && Number.isFinite(v)) m[f.k] = v; });
  return typeof m.peso === 'number' ? { date: e.date, m } : null;
}
function mergeFit(entries) {
  let n = 0;
  entries.map(cleanFitEntry).filter(Boolean).forEach((e) => {
    const i = state.fit.log.findIndex((x) => x.date === e.date);
    if (i >= 0) state.fit.log[i] = e; else state.fit.log.push(e); n++;
  });
  return n;
}
const numOk = (v) => typeof v === 'number' && Number.isFinite(v);
function cleanSessions(o) {
  const out = {};
  if (!isObj(o)) return out;
  for (const d of Object.keys(o)) {
    const s = o[d]; if (!isDate(d) || !isObj(s) || !Array.isArray(s.ex)) continue;
    const ex = s.ex.filter((e) => isObj(e) && typeof e.id === 'string' && Array.isArray(e.sets)).map((e) => ({ id: e.id, rest: numOk(e.rest) ? e.rest : 90, sets: e.sets.filter(isObj).map((x) => ({ kg: numOk(x.kg) ? x.kg : 0, r: numOk(x.r) ? x.r : 10, done: !!x.done })) }));
    out[d] = { name: String(s.name || 'Entreno'), focus: String(s.focus || ''), min: numOk(s.min) ? s.min : 60, emoji: String(s.emoji || '🏋️'), ex };
  }
  return out;
}
function cleanMenus(o) {
  const out = {};
  if (!isObj(o)) return out;
  for (const d of Object.keys(o)) {
    if (!isDate(d) || !isObj(o[d])) continue;
    out[d] = {};
    for (const slot of Object.keys(o[d])) {
      const m = o[d][slot];
      if (!SLOTS.some((s) => s.k === slot) || !isObj(m) || !Array.isArray(m.it)) continue;
      out[d][slot] = { slot, tpl: String(m.tpl || ''), nombre: String(m.nombre || ''), it: m.it.filter((x) => isObj(x) && CAT.ALIMENTOS_POR_ID[x.id] && numOk(x.q) && x.q > 0).map((x) => ({ id: x.id, q: x.q })) };
    }
  }
  return out;
}
function importData(text, mode) {
  try {
    const obj = JSON.parse(text, (k, v) => (UNSAFE_KEYS.has(k) ? undefined : v));
    if (mode === 'fit' || Array.isArray(obj) || (isObj(obj) && obj.type === 'gabyfit-fitdays')) {
      const arr = Array.isArray(obj) ? obj : (obj.log || (obj.fit && obj.fit.log) || []);
      const n = mergeFit(arr);
      if (isObj(obj) && numOk(obj.goal)) state.fit.goal = obj.goal;
      if (!n) throw new Error('sin mediciones');
      save(); render(true); toast(`${n} medición${n === 1 ? '' : 'es'} importada${n === 1 ? '' : 's'} ✓`); return;
    }
    if (!isObj(obj)) throw new Error('formato');
    if (typeof obj.avatar === 'string' && obj.avatar.startsWith('data:image/')) state.avatar = obj.avatar;
    if (isObj(obj.profile)) {
      if (numOk(obj.profile.kcalTarget)) state.profile.kcalTarget = obj.profile.kcalTarget;
      if (isObj(obj.profile.macros)) ['p', 'c', 'g'].forEach((k) => { if (numOk(obj.profile.macros[k])) state.profile.macros[k] = obj.profile.macros[k]; });
    }
    if (isObj(obj.plan) && isDate(obj.plan.start)) state.plan.start = obj.plan.start;
    if (isObj(obj.plan) && isObj(obj.plan.workouts)) state.plan.workouts = obj.plan.workouts;
    if (obj.sessions) state.sessions = cleanSessions(obj.sessions);
    if (obj.menus) state.menus = cleanMenus(obj.menus);
    if (isObj(obj.checks)) state.checks = obj.checks;
    if (isObj(obj.shop)) state.shop = { bought: isObj(obj.shop.bought) ? obj.shop.bought : {}, extra: isObj(obj.shop.extra) ? obj.shop.extra : {} };
    if (isObj(obj.fit)) { if (numOk(obj.fit.goal)) state.fit.goal = obj.fit.goal; if (Array.isArray(obj.fit.log)) { state.fit.log = []; mergeFit(obj.fit.log); } }
    if (!state.fit.log.length) state.fit.log = [clone(FIRST_FIT)];
    save(); render(true); toast('Datos importados ✓');
  } catch (e) { toast('JSON no válido'); }
}
function resizeImage(file, max, cb) {
  const fr = new FileReader();
  fr.onload = () => { const img = new Image(); img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.82));
  }; img.src = fr.result; };
  fr.readAsDataURL(file);
}
let importMode = 'all';

/* ---------- Refrescos parciales (no pierden el foco del teclado) ---------- */
function refreshEx(i) {
  const s = sessionFor(ui.date); if (!s || !s.ex[i]) return;
  const ex = s.ex[i], done = ex.sets.filter((x) => x.done).length, pr = workoutProgress(ui.date);
  const a = $('#exs' + i); if (a) a.textContent = `${exSummary(ex)} · ${done}/${ex.sets.length}`;
  const b = $('#prog'); if (b) b.textContent = `${pr.done}/${pr.total} series`;
  const c = $('#progPct'); if (c) c.textContent = pr.pct + '%';
}
function refreshMeal(slot) {
  const date = ui.date, m = menuFor(date).find((x) => x.slot === slot), t = mealTotals(m);
  const k = $('#mk-' + slot); if (k) k.textContent = t.kcal + ' kcal';
  const mm = $('#mm-' + slot); if (mm) mm.textContent = `P ${num(t.p)} · C ${num(t.c)} · G ${num(t.g)}`;
  m.it.forEach((x, i) => { const f = CAT.ALIMENTOS_POR_ID[x.id], el = $(`#ik-${slot}-${i}`); if (f && el) { const q = CAT.macrosDe(f, x.q); el.textContent = `${q.kcal} kcal · P ${num(q.p)} · C ${num(q.c)} · G ${num(q.g)}`; } });
  const top = $('#dietTop'); if (top) top.outerHTML = dietTopCard(date);
}
function setDate(v) { ui.date = v; ui.openEx = null; ui.openMeal = null; ui.calMonth = v.slice(0, 8) + '01'; }

/* ---------- Acciones (click) ---------- */
const actions = {
  nav: (el) => go(el.dataset.v),
  go: (el) => go(el.dataset.v),
  sheetClose: () => closeSheet(),

  /* fechas */
  date: (el) => { setDate(el.dataset.v); render(true); },
  dateShift: (el) => { setDate(iso(addDays(parse(ui.date), +el.dataset.v))); render(true); },
  calToggle: () => { ui.calOpen = !ui.calOpen; ui.calMonth = ui.date.slice(0, 8) + '01'; render(true); },
  calShift: (el) => { const m = parse(ui.calMonth); ui.calMonth = iso(new Date(m.getFullYear(), m.getMonth() + +el.dataset.v, 1)); render(true); },
  calPick: (el) => { setDate(el.dataset.v); ui.calOpen = false; render(true); },

  /* entreno */
  exOpen: (el) => { const i = +el.dataset.i; ui.openEx = ui.openEx === i ? null : i; render(true); },
  exInfo: (el) => exInfoSheet(el.dataset.id),
  exAdd: () => { exAddState.q = ''; exAddState.g = ''; exAddSheet(); },
  exGroup: (el) => { exAddState.g = el.dataset.v; exAddSheet(); },
  exPick: (el) => {
    const id = el.dataset.id, fix = $('#exFix') && $('#exFix').checked, date = ui.date, s = ensureSession(date), m = exMeta(id);
    s.ex.push(makeExercise({ id, s: 3, r: 12, kg: 0, rest: m ? m.descanso : 90 }, date));
    if (fix) state.plan.workouts[dowIdx(parse(date))].ex.push({ id, s: 3, r: 12, kg: 0, rest: m ? m.descanso : 90 });
    ui.openEx = s.ex.length - 1; save(); closeSheet(); render(true); toast('Ejercicio añadido' + (fix ? ' a tu rutina' : ''));
  },
  setChk: (el) => {
    const i = +el.dataset.i, j = +el.dataset.j, s = ensureSession(ui.date), ex = s.ex[i], st = ex.sets[j];
    st.done = !st.done; save();
    if (st.done) { const m = exMeta(ex.id); timerStart(restOf(ex), `${m ? m.nombre : ''} · serie ${j + 1}`); }
    render(true);
  },
  exAll: (el) => {
    const i = +el.dataset.i, s = ensureSession(ui.date), ex = s.ex[i], all = ex.sets.every((x) => x.done);
    ex.sets.forEach((x) => { x.done = !all; }); save(); render(true);
  },
  setAdd: (el) => { const ex = ensureSession(ui.date).ex[+el.dataset.i], l = ex.sets[ex.sets.length - 1] || { kg: 0, r: 10 }; ex.sets.push({ kg: l.kg, r: l.r, done: false }); save(); render(true); },
  setDel: (el) => { const ex = ensureSession(ui.date).ex[+el.dataset.i]; if (ex.sets.length > 1) { ex.sets.pop(); save(); render(true); } },
  restEx: (el) => { const ex = ensureSession(ui.date).ex[+el.dataset.i]; ex.rest = clamp(restOf(ex) + +el.dataset.v, 15, 300); save(); const t = $('#exr' + el.dataset.i); if (t) t.textContent = ex.rest + ' s'; const a = el.closest('.exctl').querySelector('.watchbtn'); if (a) a.href = shortcutUrl(ex.rest); },
  exDel: (el) => {
    const i = +el.dataset.i, s = ensureSession(ui.date);
    if (!confirm('¿Quitar este ejercicio de la sesión de hoy?')) return;
    s.ex.splice(i, 1); ui.openEx = null; save(); render(true);
  },
  restAdj: (el) => timerAdjust(+el.dataset.v),
  restStop: () => timerStop(),

  /* dieta */
  mealOpen: (el) => { const s = el.dataset.slot; ui.openMeal = ui.openMeal === s ? null : s; render(true); },
  mealChk: (el) => { const c = chk(ui.date); c.m[el.dataset.slot] = !c.m[el.dataset.slot]; save(); render(true); },
  supChk: (el) => { const c = chk(ui.date); c.s[el.dataset.k] = !c.s[el.dataset.k]; save(); render(true); },
  recipe: (el) => recipeSheet(ui.date, el.dataset.slot),
  altOpen: (el) => altSheet(ui.date, el.dataset.slot),
  altPick: (el) => {
    const o = altSheet.opts && altSheet.opts[+el.dataset.i]; if (!o) return;
    ensureMeal(ui.date, el.dataset.slot); state.menus[ui.date][el.dataset.slot] = clone(o.meal);
    save(); closeSheet(); render(true); toast('Comida cambiada ✓');
  },
  foodAdd: (el) => foodAddSheet(el.dataset.slot, 'meal'),
  foodPick: (el) => {
    const f = CAT.ALIMENTOS_POR_ID[el.dataset.id]; if (!f) return;
    const m = ensureMeal(ui.date, foodAddState.slot), ex = m.it.find((x) => x.id === f.id);
    if (ex) ex.q += defaultQty(f); else m.it.push({ id: f.id, q: defaultQty(f) });
    save(); closeSheet(); render(true); toast(`${f.nombre} añadido`);
  },
  foodInfo: (el) => foodInfoSheet(el.dataset.id, el.dataset.q),
  itemDel: (el) => { const m = ensureMeal(ui.date, el.dataset.slot); m.it.splice(+el.dataset.k, 1); save(); render(true); },

  /* compra */
  shopShift: (el) => { ui.shopWeek = iso(addDays(parse(ui.shopWeek), +el.dataset.v)); render(true); },
  shopChk: (el) => { const b = (state.shop.bought[ui.shopWeek] = state.shop.bought[ui.shopWeek] || {}); b[el.dataset.id] = !b[el.dataset.id]; save(); render(true); },
  shopAdd: (el) => {
    const f = CAT.ALIMENTOS_POR_ID[el.dataset.id], ws = ui.shopWeek, arr = (state.shop.extra[ws] = state.shop.extra[ws] || []), ex = arr.find((x) => x.id === f.id);
    const q = f.unidad === 'ud' ? 1 : 250;
    if (ex) ex.q += q; else arr.push({ id: f.id, q });
    ui.shopQ = ''; save(); render(true); toast(`${f.nombre} añadido a la compra`);
  },
  extraDel: (el) => { state.shop.extra[ui.shopWeek].splice(+el.dataset.k, 1); save(); render(true); },

  /* fitdays */
  fitNew: () => fitNewSheet(),
  fitMetric: (el) => fitMetricSheet(el.dataset.k),
  fitSave: () => {
    const date = $('#fitDate').value, m = {};
    if (!isDate(date)) { toast('Fecha no válida'); return; }
    let bad = null;
    $$('[data-fit]').forEach((i) => { const v = toNum(i.value); if (i.value.trim() === '') return; if (!Number.isFinite(v) || v < 0) bad = i.dataset.fit; else m[i.dataset.fit] = v; });
    if (bad) { toast(`Valor no válido en ${FIT_BY[bad].n}`); return; }
    if (m.peso == null || m.peso < 20 || m.peso > 400) { toast('Indica un peso válido'); return; }
    const goal = toNum($('#fitGoal').value); if (Number.isFinite(goal) && goal > 20 && goal < 400) state.fit.goal = goal;
    const i = state.fit.log.findIndex((x) => x.date === date), e = { date, m };
    if (i >= 0) state.fit.log[i] = e; else state.fit.log.push(e);
    save(); closeSheet(); render(true); toast('Medición guardada ✓');
  },
  fitDel: (el) => {
    if (state.fit.log.length < 2) { toast('Debe quedar al menos una medición'); return; }
    if (!confirm(`¿Borrar la medición del ${shortDate(el.dataset.d)}?`)) return;
    state.fit.log = state.fit.log.filter((x) => x.date !== el.dataset.d); save(); render(true);
  },
  fitExport: () => exportJson({ type: 'gabyfit-fitdays', goal: state.fit.goal, log: fitLog() }, `gabyfit-fitdays-${todayIso()}.json`),
  fitImport: () => { importMode = 'fit'; $('#fileImport').click(); },

  /* ajustes */
  avatar: () => $('#fileAvatar').click(),
  avatarReset: () => { state.avatar = null; save(); render(true); },
  exportAll: () => exportJson({ app: 'GaByFiT', version: 3, exported: new Date().toISOString(), ...state }, `gabyfit-copia-${todayIso()}.json`),
  importAll: () => { importMode = 'all'; $('#fileImport').click(); },
  planReset: () => {
    if (!confirm('¿Restablecer las rutinas y los menús al plan original? Tus marcas, checks, compra y mediciones no se borran.')) return;
    state.plan.workouts = clone(PLAN_WORKOUTS); state.menus = {}; save(); toast('Plan restablecido ✓'); render(true);
  }
};

/* ---------- Cambios en campos (change) ---------- */
const changes = {
  setKg: (el) => {
    const i = +el.dataset.i, j = +el.dataset.j, st = ensureSession(ui.date).ex[i].sets[j], v = toNum(el.value);
    if (Number.isFinite(v) && v >= 0 && v < 1000) st.kg = Math.round(v * 100) / 100; el.value = st.kg ? num(st.kg, st.kg % 1 ? 1 : 0) : '0';
    save(); refreshEx(i);
  },
  setReps: (el) => {
    const i = +el.dataset.i, j = +el.dataset.j, st = ensureSession(ui.date).ex[i].sets[j], v = Math.round(toNum(el.value));
    if (Number.isFinite(v) && v >= 0 && v < 1000) st.r = v; el.value = st.r;
    save(); refreshEx(i);
  },
  qty: (el) => {
    const slot = el.dataset.slot, k = +el.dataset.k, m = ensureMeal(ui.date, slot), it = m.it[k], f = CAT.ALIMENTOS_POR_ID[it.id], v = toNum(el.value);
    if (Number.isFinite(v) && v > 0 && v < 5000) it.q = f.unidad === 'ud' ? Math.round(v * 2) / 2 : Math.round(v * 10) / 10;
    el.value = num(it.q, it.q % 1 ? 1 : 0); save(); refreshMeal(slot);
  },
  extraQty: (el) => {
    const x = state.shop.extra[ui.shopWeek][+el.dataset.k], v = toNum(el.value);
    if (Number.isFinite(v) && v > 0 && v < 20000) x.q = v; save(); render(true);
  }
};
/* ---------- Búsquedas en vivo (input) ---------- */
const inputs = {
  exSearch: (el) => { exAddState.q = el.value; $('#exRes').innerHTML = exAddResults(); },
  foodSearch: (el) => { foodAddState.q = el.value; $('#foodRes').innerHTML = foodAddResults(); },
  shopSearch: (el) => { ui.shopQ = el.value; $('#shopRes').innerHTML = shopResults(); }
};

/* =====================================================================
   ARRANQUE
   ===================================================================== */
function restoreState(saved) {
  const def = defaultState();
  const st = { ...def, ...saved };
  st.profile = { ...def.profile, ...(isObj(saved.profile) ? saved.profile : {}) };
  st.profile.macros = { ...def.profile.macros, ...(isObj(st.profile.macros) ? st.profile.macros : {}) };
  st.plan = isObj(saved.plan) && isDate(saved.plan.start) && isObj(saved.plan.workouts) ? saved.plan : def.plan;
  st.shop = { bought: {}, extra: {}, ...(isObj(saved.shop) ? saved.shop : {}) };
  st.fit = isObj(saved.fit) && Array.isArray(saved.fit.log) && saved.fit.log.length ? { goal: numOk(saved.fit.goal) ? saved.fit.goal : 83.8, log: saved.fit.log } : def.fit;
  ['sessions', 'menus', 'checks', 'instr'].forEach((k) => { if (!isObj(st[k])) st[k] = {}; });
  return st;
}
async function boot() {
  await DB.open();
  let saved = DB.ok ? await DB.get('state') : null;
  if (!saved) { try { saved = JSON.parse(localStorage.getItem('gabyfit.state.v3') || 'null'); } catch (e) { saved = null; } }
  if (isObj(saved)) state = restoreState(saved);
  else {
    state = defaultState();
    /* Migración desde la v2 (localStorage): solo se conserva la foto de perfil */
    try {
      const old = JSON.parse(localStorage.getItem('gabyfit.state.v1') || 'null');
      if (old && typeof old.avatar === 'string' && old.avatar.startsWith('data:image/')) state.avatar = old.avatar;
    } catch (e) { /* sin datos antiguos */ }
    save();
  }
  ui.date = activeDate(); ui.calMonth = ui.date.slice(0, 8) + '01'; ui.shopWeek = weekStartOf(activeDate());
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* opcional */ }
  render();
  if (!DB.ok) toast('IndexedDB no disponible: uso localStorage');
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) { unlockAudio(); fn(el, e); }
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-chg]');
  if (el && changes[el.dataset.chg]) changes[el.dataset.chg](el);
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-inp]');
  if (el && inputs[el.dataset.inp]) inputs[el.dataset.inp](el);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input.in')) e.target.blur(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
  else { timerTick(); if (timer.running) holdScreen(true); }
});
window.addEventListener('pagehide', flush);
window.addEventListener('DOMContentLoaded', () => {
  $('#fileImport').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => importData(String(r.result), importMode); r.readAsText(f); e.target.value = '';
  });
  $('#fileAvatar').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    resizeImage(f, 320, (data) => { state.avatar = data; save(); render(true); toast('Foto actualizada ✓'); }); e.target.value = '';
  });
  boot();
});
