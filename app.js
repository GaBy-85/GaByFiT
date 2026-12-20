// ============================================================================
// GaByFiT v3 - Motor Principal con IndexedDB (Sin límite 5MB)
// ============================================================================

const DB_NAME = 'GaByFiT_DB_v3';
const DB_STORE = 'state';

// ---------- Utilidades de Fecha ----------
function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseISO(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatLongDate(date) {
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

// ---------- Plan Base de Entrenamiento (Desde Lunes 4 Enero 2027) ----------
// 1 = Lunes, 2 = Martes, 4 = Jueves, 5 = Viernes
const DEFAULT_ROUTINE_TEMPLATE = {
  1: {
    title: 'Pierna (Cuádriceps) + Core',
    focus: 'Fuerza controlada · 60 min · Cero carga en hombro/bíceps',
    exercises: [
      { exId: 'prensa_piernas', sets: [{ kg: 110, reps: 12 }, { kg: 120, reps: 10 }, { kg: 130, reps: 10 }, { kg: 130, reps: 8 }] },
      { exId: 'hack_squat', sets: [{ kg: 60, reps: 10 }, { kg: 70, reps: 10 }, { kg: 75, reps: 8 }] },
      { exId: 'ext_cuadriceps', sets: [{ kg: 55, reps: 15 }, { kg: 60, reps: 12 }, { kg: 65, reps: 12 }] },
      { exId: 'gemelo_prensa', sets: [{ kg: 90, reps: 18 }, { kg: 90, reps: 15 }, { kg: 90, reps: 15 }] },
      { exId: 'crunch_polea', sets: [{ kg: 35, reps: 20 }, { kg: 40, reps: 15 }, { kg: 40, reps: 15 }] }
    ]
  },
  2: {
    title: 'Pecho + Hombro Lateral + Tríceps',
    focus: 'Empuje protegido · 55 min · Agarre neutro y plano escapular',
    exercises: [
      { exId: 'press_convergente', sets: [{ kg: 45, reps: 12 }, { kg: 50, reps: 10 }, { kg: 55, reps: 10 }, { kg: 55, reps: 8 }] },
      { exId: 'press_inclinado_maquina', sets: [{ kg: 35, reps: 12 }, { kg: 40, reps: 10 }, { kg: 40, reps: 10 }] },
      { exId: 'contractora_corta', sets: [{ kg: 35, reps: 15 }, { kg: 40, reps: 12 }, { kg: 40, reps: 12 }] },
      { exId: 'elev_lateral_polea', sets: [{ kg: 7.5, reps: 15 }, { kg: 7.5, reps: 15 }, { kg: 10, reps: 12 }] },
      { exId: 'ext_triceps_polea', sets: [{ kg: 22.5, reps: 15 }, { kg: 25, reps: 12 }, { kg: 25, reps: 12 }] }
    ]
  },
  4: {
    title: 'Cadena Posterior (Femoral + Glúteo)',
    focus: 'Metabólico y posterior · 60 min · Uso de straps',
    exercises: [
      { exId: 'femoral_sentado', sets: [{ kg: 50, reps: 12 }, { kg: 55, reps: 10 }, { kg: 60, reps: 10 }, { kg: 60, reps: 8 }] },
      { exId: 'peso_muerto_rumano_maq', sets: [{ kg: 22, reps: 12 }, { kg: 24, reps: 10 }, { kg: 26, reps: 10 }] },
      { exId: 'hip_thrust_maq', sets: [{ kg: 80, reps: 12 }, { kg: 90, reps: 10 }, { kg: 100, reps: 10 }] },
      { exId: 'aductores_maq', sets: [{ kg: 45, reps: 15 }, { kg: 50, reps: 15 }, { kg: 50, reps: 12 }] },
      { exId: 'plancha_pallof', sets: [{ kg: 12.5, reps: 12 }, { kg: 15, reps: 12 }, { kg: 15, reps: 12 }] }
    ]
  },
  5: {
    title: 'Espalda + Hombro Posterior + Readaptación',
    focus: 'Tracción neutra · 60 min · Salud supraespinoso y bíceps',
    exercises: [
      { exId: 'jalon_neutro', sets: [{ kg: 50, reps: 12 }, { kg: 55, reps: 10 }, { kg: 60, reps: 10 }, { kg: 60, reps: 8 }] },
      { exId: 'remo_gironda_neutro', sets: [{ kg: 50, reps: 12 }, { kg: 55, reps: 10 }, { kg: 60, reps: 10 }] },
      { exId: 'remo_maquina_apoyo', sets: [{ kg: 40, reps: 12 }, { kg: 45, reps: 10 }, { kg: 45, reps: 10 }] },
      { exId: 'face_pull', sets: [{ kg: 15, reps: 15 }, { kg: 17.5, reps: 15 }, { kg: 17.5, reps: 15 }] },
      { exId: 'curl_martillo_suave', sets: [{ kg: 10, reps: 15 }, { kg: 10, reps: 15 }, { kg: 12.5, reps: 12 }] }
    ]
  }
};

// ---------- Dieta Base Elaborada (~1.950 kcal · Hígado Graso Grado II · HbA1c 5.8%) ----------
const DEFAULT_MEALS_TEMPLATE = [
  {
    id: 'desayuno',
    name: 'Desayuno',
    time: '08:15',
    icon: '🥞',
    items: [
      { prodId: 'copos_avena', qty: 45 },
      { prodId: 'claras_huevo', qty: 180 },
      { prodId: 'huevo_campero', qty: 1 },
      { prodId: 'arandanos_frescos', qty: 60 },
      { prodId: 'leche_desnatada', qty: 120 }
    ],
    recipe: 'Bate 45 g de copos de avena con 180 g de claras, 1 huevo entero, canela y una pizca de levadura. Haz 2 tortitas esponjosas en sartén antiadherente a fuego medio, corona con los arándanos frescos y acompaña con tu café con leche desnatada.',
    alternatives: [
      {
        label: 'Tostadas integrales con jamón serrano, huevo revuelto y café',
        items: [
          { prodId: 'pan_100_integral', qty: 2 },
          { prodId: 'huevo_campero', qty: 2 },
          { prodId: 'jamon_serrano', qty: 35 },
          { prodId: 'aove', qty: 5 },
          { prodId: 'leche_desnatada', qty: 120 }
        ]
      },
      {
        label: 'Bol de Corn Flakes 0% con bebida de soja sin azúcar y batido Whey',
        items: [
          { prodId: 'corn_flakes_0', qty: 45 },
          { prodId: 'bebida_soja_0', qty: 250 },
          { prodId: 'whey_prozis', qty: 35 }
        ]
      }
    ]
  },
  {
    id: 'almuerzo',
    name: 'Almuerzo Media Mañana',
    time: '11:15',
    icon: '🥪',
    items: [
      { prodId: 'thins_integral', qty: 1 },
      { prodId: 'pechuga_pavo_92', qty: 120 },
      { prodId: 'aguacate', qty: 35 }
    ],
    recipe: 'Tuesta ligeramente el pan Thins 100% integral, unta los 35 g de aguacate chafado con un toque de limón y pimienta negra, y rellena con las lonchas de pechuga de pavo 92%.',
    alternatives: [
      {
        label: 'Crackers de espelta con lomo embuchado y queso cottage',
        items: [
          { prodId: 'crackers_espelta', qty: 2 },
          { prodId: 'lomo_embuchado', qty: 65 },
          { prodId: 'queso_cottage', qty: 80 }
        ]
      }
    ]
  },
  {
    id: 'comida',
    name: 'Comida Principal',
    time: '14:15',
    icon: '🍲',
    items: [
      { prodId: 'solomillo_pavo', qty: 200 },
      { prodId: 'quinoa_vasito', qty: 125 },
      { prodId: 'brocoli', qty: 180 },
      { prodId: 'aove', qty: 8 },
      { prodId: 'kiwi_verde', qty: 1 }
    ],
    recipe: 'Saltea los floretes de brócoli al vapor/sartén con ajo en polvo y un chorrito de salsa de soja sin azúcar. Marca el solomillo de pavo troceado con cúrcuma y pimienta (protege el hígado), mezcla con el vasito de quinoa caliente y aliña con 8 ml de AOVE en crudo. Postre: 1 kiwi.',
    alternatives: [
      {
        label: 'Pasta 100% integral salteada con pechuga de pollo, espárragos y piña',
        items: [
          { prodId: 'pechuga_pollo', qty: 200 },
          { prodId: 'pasta_100_integral', qty: 65 },
          { prodId: 'esparragos_verdes', qty: 150 },
          { prodId: 'aove', qty: 8 },
          { prodId: 'pina_natural', qty: 100 }
        ]
      },
      {
        label: 'Ternera magra a la plancha con patata asada, gazpacho y kiwi',
        items: [
          { prodId: 'ternera_magra', qty: 190 },
          { prodId: 'patata_asada', qty: 200 },
          { prodId: 'gazpacho_tradicional', qty: 250 },
          { prodId: 'kiwi_verde', qty: 1 }
        ]
      }
    ]
  },
  {
    id: 'merienda',
    name: 'Merienda Pre/Post Entreno',
    time: '17:30',
    icon: '🥣',
    items: [
      { prodId: 'yogur_proteina_nat', qty: 1 },
      { prodId: 'tostadas_recondo', qty: 2 },
      { prodId: 'atun_natural', qty: 1 },
      { prodId: 'nueces_naturales', qty: 15 }
    ],
    recipe: 'Prepara 2 tostadas integrales Recondo con 1 lata de atún al natural escurrido y orégano. De postre toma 1 yogur +Proteínas de Mercadona con 15 g de nueces troceadas por encima.',
    alternatives: [
      {
        label: 'Queso fresco batido 0% con Whey, nueces y crackers de espelta',
        items: [
          { prodId: 'queso_fresco_batido', qty: 200 },
          { prodId: 'whey_prozis', qty: 20 },
          { prodId: 'nueces_naturales', qty: 15 },
          { prodId: 'crackers_espelta', qty: 1 }
        ]
      }
    ]
  },
  {
    id: 'cena',
    name: 'Cena Reparadora',
    time: '21:15',
    icon: '🐟',
    items: [
      { prodId: 'salmon_fresco', qty: 165 },
      { prodId: 'ensalada_mezclum', qty: 120 },
      { prodId: 'crema_verduras', qty: 200 },
      { prodId: 'mousse_proteinas', qty: 1 }
    ],
    recipe: 'Cocina el lomo de salmón en freidora de aire o horno 11 min a 190 °C con eneldo, limón y sal marina (omega-3 clave para revertir la esteatosis hepática). Acompaña con crema de verduras caliente y ensalada verde. Postre: 1 mousse +Proteínas.',
    alternatives: [
      {
        label: 'Lomos de merluza al horno con boniato asado, ensalada y queso batido 0%',
        items: [
          { prodId: 'merluza_lomos', qty: 220 },
          { prodId: 'boniato', qty: 140 },
          { prodId: 'ensalada_mezclum', qty: 120 },
          { prodId: 'aove', qty: 8 },
          { prodId: 'queso_fresco_batido', qty: 200 }
        ]
      }
    ]
  }
];

const DEFAULT_SUPPLEMENTS = [
  { id: 'sup_vitd', name: 'Vitamina D (pauta médica IMED)', dose: 'Según pauta mensual/diaria' },
  { id: 'sup_multi', name: 'Multi PRZ Pro (Prozis)', dose: '1 cápsula en el desayuno' },
  { id: 'sup_creatina', name: 'Creatina Monohidrato', dose: '5 g diarios con agua' },
  { id: 'sup_omega3', name: 'Omega-3 EPA/DHA (apoyo hepático)', dose: '2 perlas en la comida' }
];

// ---------- FitDays: 18 Parámetros Exactos de tu Báscula ----------
const FITDAYS_METRICS = [
  { key: 'peso', label: 'Peso', unit: 'kg', lowerBetter: true },
  { key: 'imc', label: 'IMC', unit: '', lowerBetter: true },
  { key: 'grasaPct', label: 'Grasa corporal', unit: '%', lowerBetter: true },
  { key: 'masaGrasa', label: 'Masa grasa', unit: 'kg', lowerBetter: true },
  { key: 'ritmoMuscular', label: 'Ritmo muscular', unit: '%', lowerBetter: false },
  { key: 'masaMuscular', label: 'Masa muscular', unit: 'kg', lowerBetter: false },
  { key: 'musculoEsq', label: 'Músculo esquelético', unit: '%', lowerBetter: false },
  { key: 'masaOsea', label: 'Masa ósea', unit: 'kg', lowerBetter: false },
  { key: 'proteinaPct', label: 'Proteína', unit: '%', lowerBetter: false },
  { key: 'masaProteica', label: 'Masa proteica', unit: 'kg', lowerBetter: false },
  { key: 'aguaPct', label: 'Agua corporal', unit: '%', lowerBetter: false },
  { key: 'pesoAgua', label: 'Peso del agua', unit: 'kg', lowerBetter: false },
  { key: 'grasaSubcutanea', label: 'Grasa subcutánea', unit: '%', lowerBetter: true },
  { key: 'grasaVisceral', label: 'Grasa visceral', unit: '', lowerBetter: true },
  { key: 'edadCuerpo', label: 'Edad del cuerpo', unit: 'años', lowerBetter: true },
  { key: 'tmb', label: 'TMB', unit: 'kcal', lowerBetter: false },
  { key: 'pesoLibreGrasa', label: 'Peso libre de grasa', unit: 'kg', lowerBetter: false },
  { key: 'pesoIdeal', label: 'Peso corporal ideal', unit: 'kg', lowerBetter: false }
];

const INITIAL_FITDAYS_HISTORY = [
  {
    date: '2026-09-25',
    peso: 98.70,
    imc: 27.9,
    grasaPct: 27.0,
    masaGrasa: 26.6,
    ritmoMuscular: 69.6,
    masaMuscular: 68.7,
    musculoEsq: 39.1,
    masaOsea: 3.4,
    proteinaPct: 17.7,
    masaProteica: 17.5,
    aguaPct: 51.9,
    pesoAgua: 51.2,
    grasaSubcutanea: 19.3,
    grasaVisceral: 10.0,
    edadCuerpo: 43,
    tmb: 2043,
    pesoLibreGrasa: 72.1,
    pesoIdeal: 77.8
  }
];

const HERO_QUOTES = [
  'Un día más, un paso más. <span>Sin excusas, GaBy</span>',
  'Protege el hombro, ataca la pierna. <span>Constancia, GaBy</span>',
  'Cada comida limpia baja esa grasa visceral. <span>A por ello</span>',
  'Disciplina diaria: cuerpo fuerte y analítica limpia. <span>Vamos</span>',
  'No hace falta entrenar 2 horas, hace falta entrenar bien. <span>Dale</span>'
];

// ---------- Capa IndexedDB ----------
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadStateFromDB() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get('appState');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function saveStateToDB(data) {
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(data, 'appState');
      tx.oncomplete = () => resolve();
    });
  } catch (e) {
    console.error('Error guardando en IndexedDB:', e);
  }
}

// ---------- Estado Global ----------
let state = {
  activeTab: 'inicio',
  selectedDate: '2027-01-04', // Arranque oficial plan 4 de enero
  monthDrawerOpen: false,
  drawerMonth: '2027-01',
  expandedExercise: null,
  expandedMeal: null,
  calorieGoal: 1950,
  waterGoalMl: 3500,
  workoutLogs: {},     // { 'YYYY-MM-DD': { title, focus, exercises: [{ exId, sets: [{kg, reps, done}] }] } }
  exerciseMemory: {},  // { exId: [{ kg, reps }] } última marca guardada
  dietLogs: {},        // { 'YYYY-MM-DD': { meals: [...], checkedMeals: {}, supChecks: {}, waterMl: 0 } }
  customProducts: {},  // productos extra añadidos por usuario
  shoppingChecked: {}, // { prodId: true }
  extraShopping: [],   // [{ name, qtyLabel, checked }]
  fitdaysHistory: INITIAL_FITDAYS_HISTORY,
  selectedBioMetric: 'peso'
};

let restInterval = null;
let restRemaining = 0;

// ---------- Helpers de Catálogo y Nutrición ----------
function getAllProducts() {
  return { ...PRODUCT_CATALOG, ...state.customProducts };
}

function calcItemMacros(prodId, qty) {
  const prod = getAllProducts()[prodId];
  if (!prod) return { kcal: 0, p: 0, c: 0, g: 0, grams: 0 };
  const grams = prod.unitType === 'ud' ? qty * (prod.gramsPerUnit || 100) : qty;
  const factor = grams / 100;
  return {
    kcal: Math.round(prod.per100.kcal * factor),
    p: +(prod.per100.p * factor).toFixed(1),
    c: +(prod.per100.c * factor).toFixed(1),
    g: +(prod.per100.g * factor).toFixed(1),
    grams: Math.round(grams)
  };
}

function calcMealTotals(meal) {
  return meal.items.reduce(
    (acc, it) => {
      const m = calcItemMacros(it.prodId, it.qty);
      acc.kcal += m.kcal;
      acc.p = +(acc.p + m.p).toFixed(1);
      acc.c = +(acc.c + m.c).toFixed(1);
      acc.g = +(acc.g + m.g).toFixed(1);
      return acc;
    },
    { kcal: 0, p: 0, c: 0, g: 0 }
  );
}

// ---------- Inicialización de Datos del Día ----------
function ensureWorkoutForDate(iso) {
  if (state.workoutLogs[iso]) return state.workoutLogs[iso];
  const d = parseISO(iso);
  const dow = d.getDay(); // 0=Dom, 1=Lun, 2=Mar, 4=Jue, 5=Vie
  const tpl = DEFAULT_ROUTINE_TEMPLATE[dow];
  if (!tpl) {
    state.workoutLogs[iso] = {
      isRestDay: true,
      title: 'Descanso Activo / Recuperación',
      focus: 'Caminata 8.000-10.000 pasos · Movilidad escapular suave',
      exercises: []
    };
  } else {
    state.workoutLogs[iso] = {
      isRestDay: false,
      title: tpl.title,
      focus: tpl.focus,
      exercises: tpl.exercises.map((item) => {
        const mem = state.exerciseMemory[item.exId];
        const baseSets = mem || item.sets;
        return {
          exId: item.exId,
          sets: baseSets.map((s) => ({ kg: s.kg, reps: s.reps, done: false }))
        };
      })
    };
  }
  return state.workoutLogs[iso];
}

function ensureDietForDate(iso) {
  if (state.dietLogs[iso]) return state.dietLogs[iso];
  state.dietLogs[iso] = {
    meals: JSON.parse(JSON.stringify(DEFAULT_MEALS_TEMPLATE)),
    checkedMeals: {},
    supChecks: {},
    waterMl: 0
  };
  return state.dietLogs[iso];
}

function persist() {
  saveStateToDB(state);
}

// ---------- Temporizador de Descanso + Apple Watch ----------
function startRestTimer(seconds, exerciseName) {
  clearInterval(restInterval);
  restRemaining = seconds;
  const banner = document.getElementById('rest-banner');
  const nameEl = document.getElementById('rest-exercise-name');
  const countEl = document.getElementById('rest-countdown');

  nameEl.textContent = `${exerciseName} (${seconds}s)`;
  banner.classList.remove('hidden');

  const updateUI = () => {
    const m = String(Math.floor(restRemaining / 60)).padStart(2, '0');
    const s = String(restRemaining % 60).padStart(2, '0');
    countEl.textContent = `${m}:${s}`;
  };
  updateUI();

  restInterval = setInterval(() => {
    restRemaining--;
    if (restRemaining <= 0) {
      clearInterval(restInterval);
      banner.classList.add('hidden');
      triggerFinishAlert(exerciseName);
    } else {
      updateUI();
    }
  }, 1000);
}

function triggerFinishAlert(exerciseName) {
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 400]);
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1100].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.22);
      osc.stop(ctx.currentTime + idx * 0.22 + 0.18);
    });
  } catch {}
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('GaByFiT · ¡Descanso terminado!', {
      body: `Siguiente serie de ${exerciseName}`,
      icon: './icon-192.png'
    });
  }
}

function launchWatchTimer(seconds) {
  // Dispara un atajo de iOS llamado "GaByFiT Descanso" pasando los segundos al reloj nativo (que vibra en el Apple Watch)
  const url = `shortcuts://run-shortcut?name=${encodeURIComponent('GaByFiT Descanso')}&input=text&text=${seconds}`;
  window.location.href = url;
}

// ---------- Animaciones SVG Demostrativas para (i) Ejercicios ----------
function getExerciseSVG(animType) {
  const gold = '#f5b942';
  const stroke = '#e2e8f0';
  if (animType === 'squat') {
    return `<svg viewBox="0 0 120 100">
      <circle cx="60" cy="22" r="8" fill="${gold}" class="anim-bob"/>
      <path d="M60 32 L60 56 L42 74 L42 92 M60 56 L78 74 L78 92" stroke="${stroke}" stroke-width="5" fill="none" stroke-linecap="round" class="anim-bob"/>
      <path d="M36 42 L84 42" stroke="${gold}" stroke-width="4" stroke-linecap="round" class="anim-bob"/>
    </svg>`;
  }
  if (animType === 'press' || animType === 'fly') {
    return `<svg viewBox="0 0 120 100">
      <rect x="25" y="65" width="70" height="8" rx="4" fill="#334155"/>
      <circle cx="60" cy="54" r="7" fill="${stroke}"/>
      <path d="M40 56 L40 24 M80 56 L80 24" stroke="${gold}" stroke-width="5" stroke-linecap="round" class="anim-bob"/>
      <line x1="28" y1="24" x2="92" y2="24" stroke="${stroke}" stroke-width="4" stroke-linecap="round" class="anim-bob"/>
    </svg>`;
  }
  if (animType === 'pull' || animType === 'curl' || animType === 'pushdown') {
    return `<svg viewBox="0 0 120 100">
      <line x1="60" y1="8" x2="60" y2="38" stroke="${gold}" stroke-width="3" stroke-dasharray="4 3"/>
      <line x1="35" y1="38" x2="85" y2="38" stroke="${gold}" stroke-width="5" stroke-linecap="round" class="anim-bob"/>
      <circle cx="60" cy="56" r="8" fill="${stroke}"/>
      <path d="M60 66 L60 92 M42 52 L60 68 L78 52" stroke="${stroke}" stroke-width="5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 120 100">
    <circle cx="60" cy="24" r="8" fill="${gold}"/>
    <path d="M60 34 L60 66 L46 92 M60 66 L74 92" stroke="${stroke}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M30 44 L60 44 L90 44" stroke="${gold}" stroke-width="5" stroke-linecap="round" class="anim-bob"/>
  </svg>`;
}

// ---------- Modales ----------
function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

function showExerciseInfoModal(exId) {
  const ex = EXERCISE_LIBRARY[exId];
  if (!ex) return;
  openModal(ex.name, `
    <div class="demo-stage">
      ${getExerciseSVG(ex.animType)}
      <div class="text-xs text-gold fw-bold">Grupo: ${ex.group} · Descanso óptimo: ${ex.restSec}s</div>
    </div>
    <div class="card card-gold" style="padding:11px; margin-bottom:10px;">
      <div class="text-xs fw-bold text-gold mb-8">🛡️ Protección Hombro / Bíceps (IMED)</div>
      <div class="text-sm">${ex.safeNote}</div>
    </div>
    <div class="fw-bold text-sm mb-8">Ejecución paso a paso:</div>
    <ul style="padding-left:18px; color:var(--text-muted); font-size:13px;">
      ${ex.cues.map((c) => `<li style="margin-bottom:6px;">${c}</li>`).join('')}
    </ul>
  `);
}

function showProductInfoModal(prodId) {
  const p = getAllProducts()[prodId];
  if (!p) return;
  openModal(p.name, `
    <div class="row-between mb-8">
      <span class="badge badge-gold">${p.store}</span>
      <span class="text-sm fw-bold text-green">~${p.price.toFixed(2)} € <span class="text-xs text-muted">(${p.packLabel})</span></span>
    </div>
    <div class="card" style="padding:12px;">
      <div class="text-xs text-muted mb-8">Información nutricional por 100 g / 100 ml:</div>
      <div class="grid-2" style="margin-bottom:0;">
        <div class="bio-item"><div class="bio-name">Calorías</div><div class="bio-val text-gold">${p.per100.kcal} kcal</div></div>
        <div class="bio-item"><div class="bio-name">Proteínas</div><div class="bio-val text-green">${p.per100.p} g</div></div>
        <div class="bio-item"><div class="bio-name">Hidratos</div><div class="bio-val">${p.per100.c} g</div></div>
        <div class="bio-item"><div class="bio-name">Grasas</div><div class="bio-val">${p.per100.g} g</div></div>
      </div>
      ${p.unitType === 'ud' ? `<div class="text-xs text-muted mt-8">Peso medio por unidad: <b>${p.gramsPerUnit} g</b></div>` : ''}
    </div>
  `);
}

function showSettingsModal() {
  openModal('Ajustes & Copias de Seguridad', `
    <div class="card">
      <div class="fw-bold text-sm mb-8">Objetivos Diarios Clínicos</div>
      <div class="grid-2">
        <div>
          <label class="text-xs text-muted">Objetivo Kcal</label>
          <input id="set-kcal" type="number" class="mini-input mt-8" value="${state.calorieGoal}">
        </div>
        <div>
          <label class="text-xs text-muted">Objetivo Agua (ml)</label>
          <input id="set-water" type="number" class="mini-input mt-8" value="${state.waterGoalMl}">
        </div>
      </div>
      <button id="btn-save-goals" class="btn btn-gold btn-block mt-8">Guardar objetivos</button>
    </div>

    <div class="card">
      <div class="fw-bold text-sm mb-8">⌚ Aviso de descanso en Apple Watch</div>
      <div class="text-xs text-muted mb-8">
        Para que te vibre y suene en el reloj aunque bloquees el iPhone: abre la app <b>Atajos</b> en tu iPhone → crea un atajo llamado <b>GaByFiT Descanso</b> con una sola acción: <i>"Iniciar temporizador de [Entrada del atajo] segundos"</i>.
      </div>
      <button id="btn-req-notif" class="btn btn-ghost-gold btn-block btn-sm">Activar notificaciones web en Safari</button>
    </div>

    <div class="card">
      <div class="fw-bold text-sm mb-8">Copia de seguridad IndexedDB (JSON)</div>
      <div class="row-gap">
        <button id="btn-export-json" class="btn btn-sm" style="flex:1;">⬇ Exportar JSON</button>
        <label class="btn btn-sm btn-ghost-gold" style="flex:1; cursor:pointer;">
          ⬆ Importar JSON
          <input id="inp-import-json" type="file" accept=".json" style="display:none;">
        </label>
      </div>
    </div>
  `);

  document.getElementById('btn-save-goals').onclick = () => {
    state.calorieGoal = Number(document.getElementById('set-kcal').value) || 1950;
    state.waterGoalMl = Number(document.getElementById('set-water').value) || 3500;
    persist();
    closeModal();
    render();
  };

  document.getElementById('btn-req-notif').onclick = async () => {
    if ('Notification' in window) {
      const res = await Notification.requestPermission();
      alert('Estado de notificaciones: ' + res);
    }
  };

  document.getElementById('btn-export-json').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `GaByFiT_Backup_${toISO(new Date())}.json`;
    a.click();
  };

  document.getElementById('inp-import-json').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        state = { ...state, ...imported };
        persist();
        closeModal();
        render();
        alert('Datos importados correctamente.');
      } catch {
        alert('El archivo JSON no es válido.');
      }
    };
    reader.readAsText(file);
  };
}

// ---------- Selector de Fecha Compartido (Semana + Desplegable Mes) ----------
function renderDateNavigator() {
  const sel = parseISO(state.selectedDate);
  const mon = getMondayOfWeek(sel);
  const dayNames = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  let weekHtml = '';
  for (let i = 0; i < 7; i++) {
    const cur = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    const iso = toISO(cur);
    const dow = cur.getDay();
    const isTrain = [1, 2, 4, 5].includes(dow);
    const active = iso === state.selectedDate ? 'active' : '';
    weekHtml += `
      <div class="day-pill ${isTrain ? 'has-workout' : ''} ${active}" data-select-date="${iso}">
        <div class="dow">${dayNames[i]}</div>
        <div class="dom">${cur.getDate()}</div>
      </div>
    `;
  }

  const monthTitle = sel.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  let drawerHtml = '';
  if (state.monthDrawerOpen) {
    const [dy, dm] = state.drawerMonth.split('-').map(Number);
    const firstDay = new Date(dy, dm - 1, 1);
    const lastDay = new Date(dy, dm, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;
    const drawerTitle = firstDay.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

    let cells = '';
    for (let b = 0; b < startOffset; b++) cells += `<div class="m-cell empty"></div>`;
    for (let d = 1; d <= lastDay; d++) {
      const cDate = new Date(dy, dm - 1, d);
      const cIso = toISO(cDate);
      const isTrain = [1, 2, 4, 5].includes(cDate.getDay());
      const isSel = cIso === state.selectedDate;
      cells += `<button class="m-cell ${isTrain ? 'train' : ''} ${isSel ? 'selected' : ''}" data-select-date="${cIso}">${d}</button>`;
    }

    drawerHtml = `
      <div class="month-drawer">
        <div class="row-between">
          <button class="btn btn-sm" data-shift-month="-1">◀</button>
          <span class="fw-bold text-sm" style="text-transform:capitalize;">${drawerTitle}</span>
          <button class="btn btn-sm" data-shift-month="1">▶</button>
        </div>
        <div class="month-grid">
          ${dayNames.map((n) => `<div class="text-center text-xs text-muted" style="text-align:center;">${n}</div>`).join('')}
          ${cells}
        </div>
      </div>
    `;
  }

  return `
    <div class="date-bar">
      <button id="btn-toggle-month" class="month-pill" style="text-transform:capitalize;">
        📅 ${monthTitle} ${state.monthDrawerOpen ? '▲' : '▼'}
      </button>
      <button id="btn-jump-4ene" class="btn btn-sm btn-ghost-gold">Plan 4 Ene</button>
    </div>
    ${drawerHtml}
    <div class="week-strip">${weekHtml}</div>
  `;
}

// ============================================================================
// RENDERIZADO DE LAS 5 PESTAÑAS
// ============================================================================

function renderInicio() {
  const latest = state.fitdaysHistory[state.fitdaysHistory.length - 1];
  const prev = state.fitdaysHistory.length > 1 ? state.fitdaysHistory[state.fitdaysHistory.length - 2] : latest;
  const diffPeso = +(latest.peso - prev.peso).toFixed(2);

  const diet = ensureDietForDate(state.selectedDate);
  const workout = ensureWorkoutForDate(state.selectedDate);

  let consumedKcal = 0;
  diet.meals.forEach((m) => {
    if (diet.checkedMeals[m.id]) consumedKcal += calcMealTotals(m).kcal;
  });

  const dayIndex = parseISO(state.selectedDate).getDate() % HERO_QUOTES.length;
  const kcalPct = Math.min(100, Math.round((consumedKcal / state.calorieGoal) * 100));
  const waterPct = Math.min(100, Math.round((diet.waterMl / state.waterGoalMl) * 100));

  // Gráfica SVG simple de peso FitDays
  const pts = state.fitdaysHistory.slice(-10);
  let svgChart = '';
  if (pts.length === 1) {
    svgChart = `<div class="text-xs text-muted" style="padding:18px 0;text-align:center;">Pesada base registrada: <b class="text-gold">${pts[0].peso} kg</b> (${pts[0].date}). Añade nuevas mediciones en FitDays para ver la curva.</div>`;
  } else {
    const vals = pts.map((p) => p.peso);
    const minV = Math.min(...vals) - 0.5;
    const maxV = Math.max(...vals) + 0.5;
    const coords = pts.map((p, idx) => {
      const x = 15 + (idx / (pts.length - 1)) * 270;
      const y = 75 - ((p.peso - minV) / (maxV - minV || 1)) * 60;
      return `${x},${y}`;
    });
    svgChart = `
      <svg viewBox="0 0 300 90" style="width:100%;height:88px;overflow:visible;">
        <polyline fill="none" stroke="#f5b942" stroke-width="3" stroke-linecap="round" points="${coords.join(' ')}"/>
        ${coords.map((c) => {
          const [cx, cy] = c.split(',');
          return `<circle cx="${cx}" cy="${cy}" r="4" fill="#f5b942"/>`;
        }).join('')}
      </svg>
    `;
  }

  return `
    <header class="top-header">
      <div class="brand-group">
        <div class="avatar-ring"><img src="./avatar.png" alt="GaByFiT"></div>
        <div>
          <div class="brand-title">GaBy<span>FiT</span></div>
          <div class="brand-sub">Rendimiento · Nutrición · Salud</div>
        </div>
      </div>
      <button id="btn-open-settings" class="icon-btn" title="Ajustes">⚙️</button>
    </header>

    <div class="hero-quote">
      <h2>${HERO_QUOTES[dayIndex]}</h2>
      <div class="hero-date">${formatLongDate(parseISO(state.selectedDate))}</div>
    </div>

    <div class="grid-2">
      <div class="stat-card cool" data-go-tab="fitdays" style="cursor:pointer;">
        <div class="row-between">
          <span class="text-xs text-muted">Peso FitDays</span>
          <span class="badge ${diffPeso <= 0 ? 'badge-green' : 'badge-red'}">${diffPeso <= 0 ? '↓' : '↑'} ${Math.abs(diffPeso)} kg</span>
        </div>
        <div class="stat-val">${latest.peso.toFixed(2)} <small>kg</small></div>
        <div class="stat-label">Grasa: ${latest.grasaPct}% · Visceral: ${latest.grasaVisceral}</div>
      </div>

      <div class="stat-card warm" data-go-tab="dieta" style="cursor:pointer;">
        <div class="row-between">
          <span class="text-xs text-muted">Calorías marcadas</span>
          <span class="badge badge-gold">${kcalPct}%</span>
        </div>
        <div class="stat-val">${consumedKcal} <small>kcal</small></div>
        <div class="stat-label">Objetivo: ${state.calorieGoal} kcal</div>
        <div class="progress-track"><div class="progress-fill" style="width:${kcalPct}%"></div></div>
      </div>
    </div>

    <div class="card card-gold" data-go-tab="entreno" style="cursor:pointer;">
      <div class="row-between">
        <div>
          <div class="text-xs text-gold fw-bold">ENTRENO DEL DÍA (${state.selectedDate})</div>
          <div class="fw-bold" style="font-size:16px;margin-top:2px;">${workout.title}</div>
          <div class="text-xs text-muted mt-8">${workout.focus}</div>
        </div>
        <span class="badge badge-gold">Abrir ›</span>
      </div>
    </div>

    <div class="card">
      <div class="row-between">
        <div>
          <div class="fw-bold text-sm">💧 Hidratación Diaria (Apoyo Hepático)</div>
          <div class="text-xs text-muted">${(diet.waterMl / 1000).toFixed(2)} L / ${(state.waterGoalMl / 1000).toFixed(1)} L</div>
        </div>
        <div class="row-gap">
          <button class="btn btn-sm" data-add-water="-250">-250</button>
          <button class="btn btn-sm btn-ghost-gold" data-add-water="300">+300 ml</button>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill blue" style="width:${waterPct}%"></div></div>
    </div>

    <div class="card">
      <div class="row-between mb-8">
        <span class="fw-bold text-sm">Tendencia de Peso</span>
        <span class="text-xs text-gold">Meta: 83,8 kg</span>
      </div>
      ${svgChart}
    </div>
  `;
}

function renderEntreno() {
  const workout = ensureWorkoutForDate(state.selectedDate);
  const totalSets = workout.exercises.reduce((a, e) => a + e.sets.length, 0);
  const doneSets = workout.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
  const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;

  let exHtml = '';
  if (workout.isRestDay && workout.exercises.length === 0) {
    exHtml = `
      <div class="card text-center" style="text-align:center;padding:24px 16px;">
        <div style="font-size:32px;margin-bottom:8px;">🚶‍♂️</div>
        <div class="fw-bold">Día de Descanso Muscular</div>
        <div class="text-xs text-muted mt-8">Enfócate en caminar 8.000-10.000 pasos para oxidar grasa hepática sin fatigar el supraespinoso.</div>
      </div>
    `;
  } else {
    exHtml = workout.exercises.map((item, exIdx) => {
      const meta = EXERCISE_LIBRARY[item.exId] || { name: item.exId, group: 'General', restSec: 90 };
      const isExpanded = state.expandedExercise === exIdx;
      const allDone = item.sets.length > 0 && item.sets.every((s) => s.done);
      const prevMem = state.exerciseMemory[item.exId];
      const summarySet = item.sets[0] || { kg: 0, reps: 0 };

      let bodyHtml = '';
      if (isExpanded) {
        bodyHtml = `
          <div class="acc-body">
            ${prevMem ? `<div class="text-xs text-gold mt-8">📌 Última marca guardada: ${prevMem.map((s) => `${s.kg}kg×${s.reps}`).join(' · ')}</div>` : ''}
            <div class="set-row text-xs text-muted" style="padding-bottom:4px;">
              <span>Serie</span><span style="text-align:center;">Peso (kg)</span><span style="text-align:center;">Repes</span><span style="text-align:center;">OK</span>
            </div>
            ${item.sets.map((s, sIdx) => `
              <div class="set-row">
                <span class="text-xs fw-bold text-muted">S${sIdx + 1}</span>
                <input type="number" step="0.5" class="mini-input" value="${s.kg}" data-set-kg="${exIdx}:${sIdx}">
                <input type="number" class="mini-input" value="${s.reps}" data-set-reps="${exIdx}:${sIdx}">
                <button class="check-circle ${s.done ? 'checked' : ''}" data-toggle-set="${exIdx}:${sIdx}">✓</button>
              </div>
            `).join('')}
            <div class="row-between mt-8">
              <div class="row-gap">
                <button class="btn btn-sm" data-add-set="${exIdx}">+ Serie</button>
                <button class="btn btn-sm" data-rem-set="${exIdx}">- Serie</button>
              </div>
              <button class="btn btn-sm" style="color:var(--red);" data-del-ex="${exIdx}">Quitar</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="acc-card ${allDone ? 'done' : ''}">
          <div class="acc-header" data-expand-ex="${exIdx}">
            <div class="acc-left">
              <div class="thumb-box">🏋️</div>
              <div style="min-width:0;">
                <div class="acc-title">${meta.name}</div>
                <div class="acc-sub">${item.sets.length} series · ${summarySet.kg} kg × ${summarySet.reps} · ⏱ ${meta.restSec}s</div>
              </div>
            </div>
            <div class="acc-actions">
              <button class="info-btn" data-info-ex="${item.exId}" title="Ver técnica">i</button>
              <span class="text-muted text-xs">${isExpanded ? '▲' : '▼'}</span>
            </div>
          </div>
          ${bodyHtml}
        </div>
      `;
    }).join('');
  }

  return `
    <div class="row-between mb-8">
      <h2 style="font-size:21px;font-weight:800;">Entreno <span class="text-gold">Clínico</span></h2>
      <span class="badge badge-gold">${doneSets}/${totalSets} series (${pct}%)</span>
    </div>

    ${renderDateNavigator()}

    <div class="card card-gold">
      <div class="fw-bold" style="font-size:16px;">${workout.title}</div>
      <div class="text-xs text-muted mt-8">${workout.focus}</div>
      <div class="progress-track"><div class="progress-fill green" style="width:${pct}%"></div></div>
    </div>

    ${exHtml}

    <button id="btn-open-ex-library" class="btn btn-ghost-gold btn-block mt-8">+ Añadir ejercicio de la biblioteca</button>
  `;
}

function renderDieta() {
  const diet = ensureDietForDate(state.selectedDate);
  const products = getAllProducts();

  let tot = { kcal: 0, p: 0, c: 0, g: 0 };
  let eatenKcal = 0;
  diet.meals.forEach((m) => {
    const mt = calcMealTotals(m);
    tot.kcal += mt.kcal;
    tot.p = +(tot.p + mt.p).toFixed(1);
    tot.c = +(tot.c + mt.c).toFixed(1);
    tot.g = +(tot.g + mt.g).toFixed(1);
    if (diet.checkedMeals[m.id]) eatenKcal += mt.kcal;
  });

  const mealsHtml = diet.meals.map((meal, mIdx) => {
    const mt = calcMealTotals(meal);
    const isChecked = !!diet.checkedMeals[meal.id];
    const isExpanded = state.expandedMeal === mIdx;

    let bodyHtml = '';
    if (isExpanded) {
      bodyHtml = `
        <div class="acc-body">
          ${meal.items.map((it, iIdx) => {
            const pr = products[it.prodId] || { name: it.prodId, unitType: 'g' };
            const im = calcItemMacros(it.prodId, it.qty);
            return `
              <div class="food-row">
                <div>
                  <div class="text-sm fw-bold">${pr.name}</div>
                  <div class="text-xs text-muted">${im.kcal} kcal · P:${im.p}g C:${im.c}g G:${im.g}g</div>
                </div>
                <div style="display:flex;align-items:center;gap:4px;">
                  <input type="number" class="mini-input" value="${it.qty}" data-meal-qty="${mIdx}:${iIdx}">
                  <span class="text-xs text-muted">${pr.unitType}</span>
                </div>
                <button class="btn-icon-sm" style="color:var(--red);width:26px;height:26px;" data-del-food="${mIdx}:${iIdx}">✕</button>
              </div>
            `;
          }).join('')}
          <div class="row-gap mt-8">
            <button class="btn btn-sm" data-add-food-meal="${mIdx}">+ Alimento</button>
            ${meal.alternatives && meal.alternatives.length ? `<button class="btn btn-sm btn-ghost-gold" data-swap-meal="${mIdx}">↻ Alternativa</button>` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="acc-card ${isChecked ? 'done' : ''}">
        <div class="acc-header" data-expand-meal="${mIdx}">
          <div class="acc-left">
            <div class="thumb-box">${meal.icon}</div>
            <div style="min-width:0;">
              <div class="acc-title">${meal.name} <span class="text-xs text-muted">(${meal.time})</span></div>
              <div class="acc-sub text-gold fw-bold">${mt.kcal} kcal · <span class="text-muted">P:${mt.p}g C:${mt.c}g G:${mt.g}g</span></div>
            </div>
          </div>
          <div class="acc-actions">
            <button class="info-btn" data-recipe-meal="${mIdx}" title="Ver receta">i</button>
            <button class="check-circle ${isChecked ? 'checked' : ''}" data-toggle-meal="${meal.id}">✓</button>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;
  }).join('');

  const supsHtml = DEFAULT_SUPPLEMENTS.map((sup) => {
    const ok = !!diet.supChecks[sup.id];
    return `
      <div class="row-between" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
        <div>
          <div class="text-sm fw-bold">${sup.name}</div>
          <div class="text-xs text-muted">${sup.dose}</div>
        </div>
        <button class="check-circle ${ok ? 'checked' : ''}" data-toggle-sup="${sup.id}">✓</button>
      </div>
    `;
  }).join('');

  return `
    <div class="row-between mb-8">
      <h2 style="font-size:21px;font-weight:800;">Nutrición <span class="text-gold">Hepática</span></h2>
      <span class="badge badge-gold">Plan: ${tot.kcal} kcal</span>
    </div>

    ${renderDateNavigator()}

    <div class="card card-gold">
      <div class="row-between">
        <div>
          <div class="text-xs text-muted">Consumido hoy vs. Plan</div>
          <div class="stat-val" style="font-size:22px;">${eatenKcal} <small>/ ${tot.kcal} kcal</small></div>
        </div>
        <div style="text-align:right;" class="text-xs">
          <div class="text-green fw-bold">Proteína: ${tot.p} g</div>
          <div class="text-muted">Carbs: ${tot.c} g</div>
          <div class="text-gold">Grasas: ${tot.g} g</div>
        </div>
      </div>
    </div>

    ${mealsHtml}

    <div class="card mt-12">
      <div class="fw-bold text-sm text-gold mb-8">💊 Suplementación Diaria (Checks)</div>
      ${supsHtml}
    </div>
  `;
}

function renderCompra() {
  const diet = ensureDietForDate(state.selectedDate);
  const products = getAllProducts();

  // Agregamos gramos semanales (x7 días de la dieta actual)
  const weeklyMap = {};
  diet.meals.forEach((meal) => {
    meal.items.forEach((it) => {
      const p = products[it.prodId];
      if (!p) return;
      const dailyGrams = p.unitType === 'ud' ? it.qty * (p.gramsPerUnit || 100) : it.qty;
      if (!weeklyMap[it.prodId]) {
        weeklyMap[it.prodId] = { prod: p, weeklyGrams: 0, weeklyUnits: 0 };
      }
      weeklyMap[it.prodId].weeklyGrams += dailyGrams * 7;
      if (p.unitType === 'ud') weeklyMap[it.prodId].weeklyUnits += it.qty * 7;
    });
  });

  const autoItems = Object.values(weeklyMap);
  const totalEstCost = autoItems.reduce((sum, entry) => sum + entry.prod.price, 0);

  return `
    <div class="row-between mb-8">
      <h2 style="font-size:21px;font-weight:800;">Lista de <span class="text-gold">Compra</span></h2>
      <span class="badge badge-green">Est. ~${totalEstCost.toFixed(2)} €</span>
    </div>

    <div class="card card-gold">
      <div class="row-between">
        <div>
          <div class="fw-bold text-sm">Generada automáticamente desde tu Dieta</div>
          <div class="text-xs text-muted">Cálculo semanal (7 días) · Pulsa (i) para ver tabla nutricional</div>
        </div>
        <button id="btn-open-catalog" class="btn btn-sm btn-gold">Catálogo</button>
      </div>
    </div>

    <div class="card">
      <div class="fw-bold text-sm mb-8">🛒 Necesario esta semana (${autoItems.length} productos)</div>
      ${autoItems.map((entry) => {
        const p = entry.prod;
        const checked = !!state.shoppingChecked[p.id];
        const qtyStr = p.unitType === 'ud'
          ? `${entry.weeklyUnits} uds (~${Math.round(entry.weeklyGrams)} g)`
          : `${Math.round(entry.weeklyGrams)} g/ml`;
        return `
          <div class="row-between" style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.05);opacity:${checked ? '0.45' : '1'};">
            <div style="min-width:0;flex:1;padding-right:8px;">
              <div class="text-sm fw-bold" style="text-decoration:${checked ? 'line-through' : 'none'};">${p.name}</div>
              <div class="text-xs text-muted">${p.store} · <b class="text-gold">${qtyStr}</b> · ~${p.price.toFixed(2)} €</div>
            </div>
            <div class="row-gap">
              <button class="info-btn" data-info-prod="${p.id}">i</button>
              <button class="check-circle ${checked ? 'checked' : ''}" data-toggle-shop="${p.id}">✓</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderFitDays() {
  const hist = state.fitdaysHistory;
  const cur = hist[hist.length - 1];
  const prev = hist.length > 1 ? hist[hist.length - 2] : cur;
  const selKey = state.selectedBioMetric;
  const selMeta = FITDAYS_METRICS.find((m) => m.key === selKey) || FITDAYS_METRICS[0];

  // Gráfica de la métrica seleccionada
  let graphHtml = '';
  if (hist.length < 2) {
    graphHtml = `<div class="text-xs text-muted" style="padding:16px 0;text-align:center;">Mostrando <b>${selMeta.label}: ${cur[selKey]} ${selMeta.unit}</b> (${cur.date}). Registra una nueva pesada para comparar curvas.</div>`;
  } else {
    const vals = hist.map((h) => Number(h[selKey]) || 0);
    const minV = Math.min(...vals) * 0.98;
    const maxV = Math.max(...vals) * 1.02;
    const coords = vals.map((v, idx) => {
      const x = 15 + (idx / (vals.length - 1)) * 270;
      const y = 75 - ((v - minV) / (maxV - minV || 1)) * 60;
      return `${x},${y}`;
    });
    graphHtml = `
      <svg viewBox="0 0 300 90" style="width:100%;height:88px;overflow:visible;">
        <polyline fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" points="${coords.join(' ')}"/>
        ${coords.map((c) => {
          const [cx, cy] = c.split(',');
          return `<circle cx="${cx}" cy="${cy}" r="4" fill="#f5b942"/>`;
        }).join('')}
      </svg>
    `;
  }

  return `
    <div class="row-between mb-8">
      <h2 style="font-size:21px;font-weight:800;">Evolución <span class="text-gold">FitDays</span></h2>
      <button id="btn-new-fitdays" class="btn btn-sm btn-gold">+ Nueva pesada</button>
    </div>

    <div class="card card-gold">
      <div class="row-between mb-8">
        <div>
          <div class="text-xs text-gold fw-bold">CURVA EVOLUTIVA · ${selMeta.label.toUpperCase()}</div>
          <div class="text-xs text-muted">Toca cualquier parámetro de abajo para ver su gráfica</div>
        </div>
        <span class="badge badge-blue">Meta: 83,8 kg</span>
      </div>
      ${graphHtml}
    </div>

    <div class="row-between mb-8">
      <span class="text-xs text-muted">Última medición: <b>${cur.date}</b></span>
      <span class="text-xs text-muted">Anterior: <b>${prev.date}</b></span>
    </div>

    <div class="bio-grid">
      ${FITDAYS_METRICS.map((m) => {
        const val = Number(cur[m.key] ?? 0);
        const old = Number(prev[m.key] ?? val);
        const diff = +(val - old).toFixed(2);
        let diffClass = 'text-muted';
        if (diff !== 0) {
          const improved = m.lowerBetter ? diff < 0 : diff > 0;
          diffClass = improved ? 'text-green' : 'text-red';
        }
        const activeBorder = m.key === selKey ? 'border-color:var(--gold);background:var(--gold-soft);' : '';
        return `
          <div class="bio-item" data-pick-metric="${m.key}" style="cursor:pointer;${activeBorder}">
            <div class="bio-name">${m.label}</div>
            <div class="bio-val">${val} <span class="text-xs text-muted">${m.unit}</span></div>
            <div class="bio-diff ${diffClass}">${diff === 0 ? 'Sin cambio' : (diff > 0 ? `+${diff}` : diff)}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ============================================================================
// RENDER PRINCIPAL & EVENTOS
// ============================================================================
function render() {
  const main = document.getElementById('main-content');
  if (state.activeTab === 'inicio') main.innerHTML = renderInicio();
  else if (state.activeTab === 'entreno') main.innerHTML = renderEntreno();
  else if (state.activeTab === 'dieta') main.innerHTML = renderDieta();
  else if (state.activeTab === 'compra') main.innerHTML = renderCompra();
  else if (state.activeTab === 'fitdays') main.innerHTML = renderFitDays();

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
  });

  bindDynamicEvents();
}

function bindDynamicEvents() {
  // Navegación desde tarjetas de Inicio
  document.querySelectorAll('[data-go-tab]').forEach((el) => {
    el.onclick = () => {
      state.activeTab = el.dataset.goTab;
      render();
    };
  });

  // Ajustes
  const setBtn = document.getElementById('btn-open-settings');
  if (setBtn) setBtn.onclick = showSettingsModal;

  // Agua
  document.querySelectorAll('[data-add-water]').forEach((btn) => {
    btn.onclick = () => {
      const diet = ensureDietForDate(state.selectedDate);
      diet.waterMl = Math.max(0, diet.waterMl + Number(btn.dataset.addWater));
      persist();
      render();
    };
  });

  // Selector de fechas y calendario desplegable
  const toggleMonthBtn = document.getElementById('btn-toggle-month');
  if (toggleMonthBtn) {
    toggleMonthBtn.onclick = () => {
      state.monthDrawerOpen = !state.monthDrawerOpen;
      state.drawerMonth = state.selectedDate.slice(0, 7);
      render();
    };
  }

  const jump4Btn = document.getElementById('btn-jump-4ene');
  if (jump4Btn) {
    jump4Btn.onclick = () => {
      state.selectedDate = '2027-01-04';
      state.drawerMonth = '2027-01';
      render();
    };
  }

  document.querySelectorAll('[data-select-date]').forEach((el) => {
    el.onclick = () => {
      state.selectedDate = el.dataset.selectDate;
      state.expandedExercise = null;
      state.expandedMeal = null;
      render();
    };
  });

  document.querySelectorAll('[data-shift-month]').forEach((btn) => {
    btn.onclick = () => {
      const [y, m] = state.drawerMonth.split('-').map(Number);
      const next = new Date(y, m - 1 + Number(btn.dataset.shiftMonth), 1);
      state.drawerMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
      render();
    };
  });

  // --- Eventos Entreno ---
  document.querySelectorAll('[data-expand-ex]').forEach((hdr) => {
    hdr.onclick = (e) => {
      if (e.target.closest('button')) return;
      const idx = Number(hdr.dataset.expandEx);
      state.expandedExercise = state.expandedExercise === idx ? null : idx;
      render();
    };
  });

  document.querySelectorAll('[data-info-ex]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      showExerciseInfoModal(btn.dataset.infoEx);
    };
  });

  document.querySelectorAll('[data-set-kg]').forEach((inp) => {
    inp.onchange = () => {
      const [exIdx, sIdx] = inp.dataset.setKg.split(':').map(Number);
      const w = ensureWorkoutForDate(state.selectedDate);
      w.exercises[exIdx].sets[sIdx].kg = Number(inp.value);
      state.exerciseMemory[w.exercises[exIdx].exId] = w.exercises[exIdx].sets.map(({ kg, reps }) => ({ kg, reps }));
      persist();
    };
  });

  document.querySelectorAll('[data-set-reps]').forEach((inp) => {
    inp.onchange = () => {
      const [exIdx, sIdx] = inp.dataset.setReps.split(':').map(Number);
      const w = ensureWorkoutForDate(state.selectedDate);
      w.exercises[exIdx].sets[sIdx].reps = Number(inp.value);
      state.exerciseMemory[w.exercises[exIdx].exId] = w.exercises[exIdx].sets.map(({ kg, reps }) => ({ kg, reps }));
      persist();
    };
  });

  document.querySelectorAll('[data-toggle-set]').forEach((btn) => {
    btn.onclick = () => {
      const [exIdx, sIdx] = btn.dataset.toggleSet.split(':').map(Number);
      const w = ensureWorkoutForDate(state.selectedDate);
      const exObj = w.exercises[exIdx];
      const setObj = exObj.sets[sIdx];
      setObj.done = !setObj.done;
      state.exerciseMemory[exObj.exId] = exObj.sets.map(({ kg, reps }) => ({ kg, reps }));
      persist();
      if (setObj.done) {
        const meta = EXERCISE_LIBRARY[exObj.exId] || { name: 'Ejercicio', restSec: 90 };
        startRestTimer(meta.restSec, meta.name);
      }
      render();
    };
  });

  document.querySelectorAll('[data-add-set]').forEach((btn) => {
    btn.onclick = () => {
      const exIdx = Number(btn.dataset.addSet);
      const w = ensureWorkoutForDate(state.selectedDate);
      const sets = w.exercises[exIdx].sets;
      const last = sets[sets.length - 1] || { kg: 20, reps: 12 };
      sets.push({ kg: last.kg, reps: last.reps, done: false });
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-rem-set]').forEach((btn) => {
    btn.onclick = () => {
      const exIdx = Number(btn.dataset.remSet);
      const w = ensureWorkoutForDate(state.selectedDate);
      if (w.exercises[exIdx].sets.length > 1) w.exercises[exIdx].sets.pop();
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-del-ex]').forEach((btn) => {
    btn.onclick = () => {
      const exIdx = Number(btn.dataset.delEx);
      const w = ensureWorkoutForDate(state.selectedDate);
      w.exercises.splice(exIdx, 1);
      state.expandedExercise = null;
      persist();
      render();
    };
  });

  const addExLibBtn = document.getElementById('btn-open-ex-library');
  if (addExLibBtn) {
    addExLibBtn.onclick = () => {
      const listHtml = Object.values(EXERCISE_LIBRARY).map((ex) => `
        <div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--border);">
          <div style="padding-right:8px;">
            <div class="text-sm fw-bold">${ex.name}</div>
            <div class="text-xs text-muted">${ex.group} · Descanso ${ex.restSec}s</div>
          </div>
          <button class="btn btn-sm btn-gold" data-pick-add-ex="${ex.id}">+ Añadir</button>
        </div>
      `).join('');
      openModal('Biblioteca de Ejercicios Seguros', listHtml);
      document.querySelectorAll('[data-pick-add-ex]').forEach((b) => {
        b.onclick = () => {
          const w = ensureWorkoutForDate(state.selectedDate);
          w.isRestDay = false;
          const mem = state.exerciseMemory[b.dataset.pickAddEx] || [{ kg: 20, reps: 12 }, { kg: 20, reps: 12 }, { kg: 20, reps: 12 }];
          w.exercises.push({
            exId: b.dataset.pickAddEx,
            sets: mem.map((s) => ({ kg: s.kg, reps: s.reps, done: false }))
          });
          persist();
          closeModal();
          render();
        };
      });
    };
  }

  // --- Eventos Dieta ---
  document.querySelectorAll('[data-expand-meal]').forEach((hdr) => {
    hdr.onclick = (e) => {
      if (e.target.closest('button')) return;
      const idx = Number(hdr.dataset.expandMeal);
      state.expandedMeal = state.expandedMeal === idx ? null : idx;
      render();
    };
  });

  document.querySelectorAll('[data-toggle-meal]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const diet = ensureDietForDate(state.selectedDate);
      const id = btn.dataset.toggleMeal;
      diet.checkedMeals[id] = !diet.checkedMeals[id];
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-recipe-meal]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const diet = ensureDietForDate(state.selectedDate);
      const meal = diet.meals[Number(btn.dataset.recipeMeal)];
      const mt = calcMealTotals(meal);
      openModal(`Receta · ${meal.name}`, `
        <div class="badge badge-gold mb-8">${mt.kcal} kcal · P:${mt.p}g · C:${mt.c}g · G:${mt.g}g</div>
        <div class="card" style="line-height:1.55;font-size:14px;">${meal.recipe}</div>
      `);
    };
  });

  document.querySelectorAll('[data-swap-meal]').forEach((btn) => {
    btn.onclick = () => {
      const mIdx = Number(btn.dataset.swapMeal);
      const diet = ensureDietForDate(state.selectedDate);
      const meal = diet.meals[mIdx];
      const html = meal.alternatives.map((alt, aIdx) => `
        <div class="card">
          <div class="fw-bold text-sm mb-8">${alt.label}</div>
          <button class="btn btn-sm btn-gold btn-block" data-apply-alt="${mIdx}:${aIdx}">Aplicar esta alternativa</button>
        </div>
      `).join('');
      openModal(`Alternativas Equivalentes · ${meal.name}`, html);
      document.querySelectorAll('[data-apply-alt]').forEach((ab) => {
        ab.onclick = () => {
          const [mi, ai] = ab.dataset.applyAlt.split(':').map(Number);
          diet.meals[mi].items = JSON.parse(JSON.stringify(diet.meals[mi].alternatives[ai].items));
          persist();
          closeModal();
          render();
        };
      });
    };
  });

  document.querySelectorAll('[data-meal-qty]').forEach((inp) => {
    inp.onchange = () => {
      const [mIdx, iIdx] = inp.dataset.mealQty.split(':').map(Number);
      const diet = ensureDietForDate(state.selectedDate);
      diet.meals[mIdx].items[iIdx].qty = Math.max(0, Number(inp.value));
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-del-food]').forEach((btn) => {
    btn.onclick = () => {
      const [mIdx, iIdx] = btn.dataset.delFood.split(':').map(Number);
      const diet = ensureDietForDate(state.selectedDate);
      diet.meals[mIdx].items.splice(iIdx, 1);
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-add-food-meal]').forEach((btn) => {
    btn.onclick = () => {
      const mIdx = Number(btn.dataset.addFoodMeal);
      const prods = Object.values(getAllProducts());
      const html = prods.map((p) => `
        <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);">
          <div>
            <div class="text-sm fw-bold">${p.name}</div>
            <div class="text-xs text-muted">${p.store} · ${p.per100.kcal} kcal/100g</div>
          </div>
          <button class="btn btn-sm btn-gold" data-pick-food="${mIdx}:${p.id}">+ Añadir</button>
        </div>
      `).join('');
      openModal('Añadir Producto Mercadona / Hiperber', html);
      document.querySelectorAll('[data-pick-food]').forEach((pb) => {
        pb.onclick = () => {
          const [mi, pid] = pb.dataset.pickFood.split(':');
          const p = getAllProducts()[pid];
          const diet = ensureDietForDate(state.selectedDate);
          diet.meals[Number(mi)].items.push({ prodId: pid, qty: p.unitType === 'ud' ? 1 : 100 });
          persist();
          closeModal();
          render();
        };
      });
    };
  });

  document.querySelectorAll('[data-toggle-sup]').forEach((btn) => {
    btn.onclick = () => {
      const diet = ensureDietForDate(state.selectedDate);
      const sid = btn.dataset.toggleSup;
      diet.supChecks[sid] = !diet.supChecks[sid];
      persist();
      render();
    };
  });

  // --- Eventos Compra ---
  document.querySelectorAll('[data-info-prod]').forEach((btn) => {
    btn.onclick = () => showProductInfoModal(btn.dataset.infoProd);
  });

  document.querySelectorAll('[data-toggle-shop]').forEach((btn) => {
    btn.onclick = () => {
      const pid = btn.dataset.toggleShop;
      state.shoppingChecked[pid] = !state.shoppingChecked[pid];
      persist();
      render();
    };
  });

  const openCatBtn = document.getElementById('btn-open-catalog');
  if (openCatBtn) {
    openCatBtn.onclick = () => {
      const all = Object.values(getAllProducts());
      const html = all.map((p) => `
        <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);">
          <div style="padding-right:8px;">
            <div class="text-sm fw-bold">${p.name}</div>
            <div class="text-xs text-muted">${p.store} · ${p.per100.kcal} kcal · P:${p.per100.p}g C:${p.per100.c}g G:${p.per100.g}g</div>
          </div>
          <span class="text-xs text-gold fw-bold">~${p.price.toFixed(2)}€</span>
        </div>
      `).join('');
      openModal(`Catálogo Completo (${all.length} productos)`, html);
    };
  }

  // --- Eventos FitDays ---
  document.querySelectorAll('[data-pick-metric]').forEach((el) => {
    el.onclick = () => {
      state.selectedBioMetric = el.dataset.pickMetric;
      render();
    };
  });

  const newFitBtn = document.getElementById('btn-new-fitdays');
  if (newFitBtn) {
    newFitBtn.onclick = () => {
      const last = state.fitdaysHistory[state.fitdaysHistory.length - 1];
      const fieldsHtml = FITDAYS_METRICS.map((m) => `
        <div>
          <label class="text-xs text-muted">${m.label} (${m.unit})</label>
          <input id="fd-${m.key}" type="number" step="0.01" class="mini-input mt-8" value="${last[m.key] ?? 0}">
        </div>
      `).join('');

      openModal('Registrar Nueva Medición FitDays', `
        <div class="mb-8">
          <label class="text-xs text-muted">Fecha de medición</label>
          <input id="fd-date" type="date" class="mini-input mt-8" value="${toISO(new Date())}">
        </div>
        <div class="grid-2">${fieldsHtml}</div>
        <button id="btn-save-fitdays" class="btn btn-gold btn-block mt-12">Guardar medición completa</button>
      `);

      document.getElementById('btn-save-fitdays').onclick = () => {
        const entry = { date: document.getElementById('fd-date').value || toISO(new Date()) };
        FITDAYS_METRICS.forEach((m) => {
          entry[m.key] = Number(document.getElementById(`fd-${m.key}`).value) || 0;
        });
        state.fitdaysHistory.push(entry);
        persist();
        closeModal();
        render();
      };
    };
  }
}

// ---------- Arranque Global ----------
(async function init() {
  const saved = await loadStateFromDB();
  if (saved) {
    state = { ...state, ...saved };
  } else {
    persist();
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.tab;
      render();
    };
  });

  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  };

  document.getElementById('btn-stop-rest').onclick = () => {
    clearInterval(restInterval);
    document.getElementById('rest-banner').classList.add('hidden');
  };

  document.getElementById('btn-watch-timer').onclick = () => {
    launchWatchTimer(restRemaining || 90);
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  render();
})();