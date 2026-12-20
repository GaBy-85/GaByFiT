const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const MEALS = ["Desayuno", "Almuerzo", "Comida", "Merienda", "Cena"];

const MEAL_SCHEDULES = {
  normal: {
    Desayuno: { title: "Desayuno", time: "08:00 - 08:30" },
    Almuerzo: { title: "Almuerzo", time: "11:00" },
    Comida:   { title: "Comida",   time: "14:00" },
    Merienda: { title: "Merienda", time: "17:30 - 19:00" },
    Cena:     { title: "Cena",     time: "21:30" }
  },
  night: {
    Desayuno: { title: "Al despertar",              time: "13:00" },
    Almuerzo: { title: "Comida principal",          time: "16:30" },
    Comida:   { title: "Cena antes del turno",      time: "21:00" },
    Merienda: { title: "En el turno (Opcional)",    time: "01:00 - 03:00" },
    Cena:     { title: "Final del turno (Opcional)",time: "06:00" }
  }
};

const SUPPLEMENTS = [
  { id: "creatina", name: "Creatina (8-10 g)", note: "Diaria" },
  { id: "colageno", name: "Colágeno", note: "30' pre-entreno" },
  { id: "vitd", name: "Vitamina D", note: "Con comida" },
  { id: "multi", name: "Multivitamínico", note: "Mañana" },
  { id: "whey", name: "Proteína Whey", note: "Solo si faltan macros" }
];

const FOOD = [
  { name: "Pechuga de pollo", kcal: 110, p: 23, c: 0, f: 1.5, group: "Proteínas" },
  { name: "Clara de huevo líquida", kcal: 46, p: 10.2, c: 0.7, f: 0.2, group: "Proteínas" },
  { name: "Huevo L", kcal: 143, p: 12.6, c: 0.7, f: 9.5, group: "Proteínas" },
  { name: "Copos de avena", kcal: 372, p: 13.5, c: 58.7, f: 7, group: "Cereales" },
  { name: "Arroz basmati seco", kcal: 356, p: 7.5, c: 78, f: 1, group: "Cereales" },
  { name: "Pasta integral seca", kcal: 350, p: 13, c: 67, f: 2.5, group: "Cereales" },
  { name: "Patata", kcal: 77, p: 2, c: 17, f: 0.1, group: "Cereales" },
  { name: "Salmón", kcal: 208, p: 20, c: 0, f: 13, group: "Proteínas" },
  { name: "Filete de dorada", kcal: 96, p: 19.8, c: 0, f: 1.9, group: "Proteínas" },
  { name: "Filete de lubina", kcal: 97, p: 18.4, c: 0, f: 2.0, group: "Proteínas" },
  { name: "Atún al natural escurrido", kcal: 116, p: 26, c: 0, f: 1, group: "Proteínas" },
  { name: "Ternera magra", kcal: 145, p: 21, c: 0, f: 6, group: "Proteínas" },
  { name: "Lomo embuchado", kcal: 250, p: 38, c: 1, f: 10, group: "Proteínas" },
  { name: "Pavo en lonchas", kcal: 105, p: 20, c: 2, f: 2, group: "Proteínas" },
  { name: "AOVE", kcal: 884, p: 0, c: 0, f: 100, group: "Grasas" },
  { name: "Pan integral", kcal: 247, p: 9, c: 41, f: 4, group: "Cereales" },
  { name: "Yogur griego natural 0%", kcal: 54, p: 9.5, c: 4.0, f: 0, group: "Lácteos" },
  { name: "Yogur +Proteínas", kcal: 60, p: 10, c: 4, f: 0.2, group: "Lácteos" },
  { name: "Queso fresco batido 0%", kcal: 46, p: 8, c: 4, f: 0.2, group: "Lácteos" },
  { name: "Leche desnatada", kcal: 34, p: 3.4, c: 5, f: 0.1, group: "Lácteos" },
  { name: "Plátano", kcal: 89, p: 1.1, c: 22.8, f: 0.3, group: "Fruta" },
  { name: "Manzana", kcal: 52, p: 0.3, c: 14, f: 0.2, group: "Fruta" },
  { name: "Frutos rojos", kcal: 50, p: 1, c: 12, f: 0.3, group: "Fruta" },
  { name: "Nueces", kcal: 654, p: 15, c: 14, f: 65, group: "Grasas" },
  { name: "Crema de cacahuete", kcal: 588, p: 25, c: 20, f: 50, group: "Grasas" },
  { name: "Proteína whey", kcal: 400, p: 80, c: 8, f: 6, group: "Proteínas" },
  { name: "Arroz cocido", kcal: 130, p: 2.7, c: 28, f: 0.3, group: "Cereales" },
  { name: "Pasta cocida", kcal: 157, p: 5.8, c: 30, f: 0.9, group: "Cereales" },
  { name: "Pavo pechuga fresca", kcal: 110, p: 24, c: 0, f: 1.5, group: "Proteínas" },
  { name: "Lomo de cerdo", kcal: 143, p: 21, c: 0, f: 6, group: "Proteínas" },
  { name: "Merluza", kcal: 82, p: 18, c: 0, f: 1.5, group: "Proteínas" },
  { name: "Bacalao", kcal: 82, p: 18, c: 0, f: 0.7, group: "Proteínas" },
  { name: "Gambas", kcal: 99, p: 24, c: 0.2, f: 0.3, group: "Proteínas" },
  { name: "Queso semicurado", kcal: 350, p: 25, c: 1, f: 27, group: "Lácteos" },
  { name: "Mozzarella", kcal: 250, p: 18, c: 2, f: 19, group: "Lácteos" },
  { name: "Jamón cocido", kcal: 110, p: 19, c: 1, f: 3, group: "Proteínas" },
  { name: "Jamón serrano", kcal: 240, p: 31, c: 0.5, f: 13, group: "Proteínas" },
  { name: "Yogur natural", kcal: 62, p: 3.8, c: 4.7, f: 3.2, group: "Lácteos" },
  { name: "Kéfir natural", kcal: 60, p: 3.5, c: 4.5, f: 3, group: "Lácteos" },
  { name: "Requesón", kcal: 98, p: 11, c: 3, f: 4, group: "Lácteos" },
  { name: "Tortitas de arroz", kcal: 387, p: 8, c: 81, f: 3, group: "Cereales" },
  { name: "Pan de molde integral", kcal: 250, p: 10, c: 42, f: 4, group: "Cereales" },
  { name: "Tortilla de trigo", kcal: 310, p: 8, c: 51, f: 8, group: "Cereales" },
  { name: "Garbanzos cocidos", kcal: 139, p: 7.2, c: 22, f: 2.8, group: "Legumbres" },
  { name: "Lentejas cocidas", kcal: 116, p: 9, c: 20, f: 0.4, group: "Legumbres" },
  { name: "Alubias cocidas", kcal: 127, p: 8.7, c: 22, f: 0.5, group: "Legumbres" },
  { name: "Maíz dulce", kcal: 86, p: 3.2, c: 19, f: 1.2, group: "Verduras" },
  { name: "Tomate", kcal: 18, p: 0.9, c: 3.9, f: 0.2, group: "Verduras" },
  { name: "Lechuga", kcal: 15, p: 1.4, c: 2.9, f: 0.2, group: "Verduras" },
  { name: "Brócoli", kcal: 34, p: 2.8, c: 7, f: 0.4, group: "Verduras" },
  { name: "Pimiento", kcal: 31, p: 1, c: 6, f: 0.3, group: "Verduras" },
  { name: "Cebolla", kcal: 40, p: 1.1, c: 9.3, f: 0.1, group: "Verduras" },
  { name: "Calabacín", kcal: 17, p: 1.2, c: 3.1, f: 0.3, group: "Verduras" },
  { name: "Zanahoria", kcal: 41, p: 0.9, c: 9.6, f: 0.2, group: "Verduras" },
  { name: "Aguacate", kcal: 160, p: 2, c: 8.5, f: 14.7, group: "Grasas" },
  { name: "Almendras", kcal: 579, p: 21, c: 22, f: 50, group: "Grasas" },
  { name: "Anacardos", kcal: 553, p: 18, c: 30, f: 44, group: "Grasas" },
  { name: "Tomate triturado", kcal: 30, p: 1.5, c: 5, f: 0.2, group: "Verduras" },
  { name: "Café solo", kcal: 2, p: 0.1, c: 0, f: 0, group: "Otros" }
];

// RECETAS Y FICHAS DE COCINADO POR TOMA
const MEAL_GUIDES = {
  Desayuno: [
    { name: "Tostadas integrales con jamón serrano/pavo y café", tips: "Tuesta el pan 100% integral. Añade tomate rallado natural y unas gotas de AOVE medido. Acompaña con café con leche desnatada." },
    { name: "Tortitas de avena con claras y huevo entero", tips: "Bate los copos de avena con las claras líquidas y el huevo L (puedes añadir canela). Hazlas a la plancha antiadherente sin aceite extra." }
  ],
  Almuerzo: [
    { name: "Bocadillo o pita integral de pechuga de pollo y verduras", tips: "Marca la pechuga a la plancha con ajo en polvo, pimentón y pimienta. Rellena el pan integral con tomate en rodajas, pimiento asado y un hilo de AOVE." },
    { name: "Tostada de atún al natural, tomate y aguacate", tips: "Escurre bien el atún al natural, mézclalo con tomate picado, orégano y unas gotas de limón sobre el pan integral." }
  ],
  Comida: [
    { name: "Pollo al chilindrón / estofado ligero con arroz o patata", tips: "Sofríe cebolla, ajo y pimiento rojo/verde con 1 cucharadita de AOVE. Añade el pollo troceado, tomate triturado natural, laurel y pimentón dulce. Cocina a fuego lento 20 min." },
    { name: "Estofado de ternera magra con patata y zanahoria", tips: "Sella la ternera magra en olla con ajo, cebolla, zanahoria y laurel. Cubre con agua o caldo desgrasado y guisa hasta que esté tierna (sin harinas ni nata)." },
    { name: "Lentejas o garbanzos estofados con verduras y pollo/pavo", tips: "Cuece las legumbres con zanahoria, cebolla, pimiento, ajo, comino y pimentón. Añade taquitos de pechuga para asegurar los 45-50 g de proteína." }
  ],
  Merienda: [
    { name: "Yogur griego 0% / +Proteínas con fruta y nueces", tips: "Mezcla el yogur frío con manzana o frutos rojos troceados y las nueces pesadas. Puedes añadir canela." },
    { name: "Batido Whey con plátano (días de entreno o falta de proteína)", tips: "Mezcla 1 cazo de Whey (30 g) con agua fría o leche desnatada y 1 plátano." }
  ],
  Cena: [
    { name: "Dorada o lubina al horno/plancha con patata y calabacín", tips: "Haz la dorada al horno o plancha con limón, ajo y perejil. Acompaña con calabacín a la plancha y patata cocida o al microondas (7 min)." },
    { name: "Revuelto de claras y huevo con champiñones/espinacas", tips: "Saltea las verduras con una gota de AOVE y cuaja 150-200 ml de claras + 1 huevo entero. Ideal para digestión ligera nocturna." }
  ]
};

// ALTERNATIVAS REALES POR TOMA PARA "CAMBIAR PLATO"
const MEAL_ALTERNATIVES = {
  Desayuno: [
    [["Pan integral", 60], ["Jamón serrano", 45], ["Tomate", 60], ["Leche desnatada", 200]],
    [["Copos de avena", 50], ["Clara de huevo líquida", 150], ["Huevo L", 60], ["Leche desnatada", 150]]
  ],
  Almuerzo: [
    [["Pan integral", 60], ["Pechuga de pollo", 110], ["Tomate", 70], ["Pimiento", 60], ["AOVE", 5]],
    [["Pan integral", 60], ["Atún al natural escurrido", 112], ["Tomate", 80], ["Aguacate", 35]]
  ],
  Comida: [
    [["Pechuga de pollo", 180], ["Arroz basmati seco", 70], ["Pimiento", 100], ["Tomate triturado", 100], ["AOVE", 7]],
    [["Ternera magra", 170], ["Patata", 240], ["Zanahoria", 80], ["Cebolla", 60], ["AOVE", 7]],
    [["Lentejas cocidas", 250], ["Pechuga de pollo", 130], ["Zanahoria", 80], ["Cebolla", 60], ["AOVE", 7]]
  ],
  Merienda: [
    [["Yogur griego natural 0%", 250], ["Manzana", 150], ["Nueces", 15]],
    [["Yogur +Proteínas", 240], ["Plátano", 100], ["Almendras", 15]]
  ],
  Cena: [
    [["Filete de dorada", 180], ["Patata", 140], ["Calabacín", 200], ["AOVE", 7], ["Yogur griego natural 0%", 125]],
    [["Filete de lubina", 180], ["Patata", 140], ["Brócoli", 200], ["AOVE", 7], ["Yogur griego natural 0%", 125]],
    [["Clara de huevo líquida", 200], ["Huevo L", 60], ["Champiñones", 150], ["Pan integral", 40], ["AOVE", 5]]
  ]
};

// RUTINA FIJA DE 4 DÍAS Y TIEMPOS DE DESCANSO ÓPTIMOS
const DEFAULT_ROUTINE = {
  0: ["Sentadilla hack", "Prensa inclinada", "Extensión de cuádriceps", "Curl femoral sentado", "Gemelo sentado"],
  1: ["Press en máquina convergente", "Press inclinado multipower", "Contractora / pec deck", "Extensión cuerda polea", "Extensión barra V"],
  2: [],
  3: ["Jalón al pecho neutro", "Remo sentado en polea", "Pullover en polea", "Pájaros en máquina", "Curl martillo"],
  4: ["Rotación externa con goma/polea", "Face pull", "Elevaciones laterales en polea", "Crunch en polea", "Plancha"],
  5: [],
  6: []
};

const EXERCISE_META = {
  "Sentadilla hack": { rest: 120, muscle: "Cuádriceps / Glúteo", type: "legs", tips: "Pies a anchura de hombros, baja controlado hasta 90° sin despegar lumbares del respaldo." },
  "Prensa inclinada": { rest: 120, muscle: "Cuádriceps / Femoral", type: "legs", tips: "No bloquees las rodillas arriba del todo. Mantén la cadera pegada al asiento." },
  "Extensión de cuádriceps": { rest: 90, muscle: "Cuádriceps", type: "legs", tips: "Aguanta 1 segundo arriba apretando el muslo y baja en 2 segundos." },
  "Curl femoral sentado": { rest: 90, muscle: "Isquiotibiales", type: "legs", tips: "Ajusta el rodillo justo encima del tobillo y lleva los talones hacia atrás con control." },
  "Gemelo sentado": { rest: 60, muscle: "Sóleo / Gemelo", type: "legs", tips: "Pausa 1 segundo en estiramiento abajo para evitar el rebote del tendón de Aquiles." },
  "Press en máquina convergente": { rest: 120, muscle: "Pectoral", type: "push", tips: "Escápulas pegadas al respaldo y codos ligeramente por debajo de la línea de los hombros para proteger el supraespinoso." },
  "Press inclinado multipower": { rest: 120, muscle: "Pectoral superior", type: "push", tips: "Banco a 30°. Baja la barra a la parte alta del pecho sin abrir los codos a 90°." },
  "Contractora / pec deck": { rest: 90, muscle: "Pectoral", type: "push", tips: "No lleves los brazos demasiado atrás en el estiramiento para no tensionar la cápsula anterior del hombro." },
  "Extensión cuerda polea": { rest: 60, muscle: "Tríceps", type: "push", tips: "Codos pegados al costado sin balancear el hombro; abre la cuerda al final." },
  "Extensión barra V": { rest: 60, muscle: "Tríceps", type: "push", tips: "Mantén muñecas neutras y codos fijos." },
  "Jalón al pecho neutro": { rest: 120, muscle: "Dorsal ancho", type: "pull", tips: "El agarre neutro protege tanto el supraespinoso como el tendón distal del bíceps. Lleva los codos hacia la cadera." },
  "Remo sentado en polea": { rest: 120, muscle: "Espalda media / Dorsal", type: "pull", tips: "Pecho alto, tira hacia el ombligo juntando escápulas sin encoger los trapecios." },
  "Pullover en polea": { rest: 90, muscle: "Dorsal", type: "pull", tips: "Brazos semirrígidos sin forzar la elevación por encima de la cabeza si hay molestia en el hombro." },
  "Pájaros en máquina": { rest: 90, muscle: "Deltoides posterior", type: "pull", tips: "Empuja hacia atrás con los codos, sin cargar peso excesivo." },
  "Curl martillo": { rest: 60, muscle: "Braquial / Bíceps", type: "pull", tips: "Agarre neutro (pulgar arriba): mucho más seguro para el tendón distal del bíceps que el agarre supino." },
  "Rotación externa con goma/polea": { rest: 60, muscle: "Manguito rotador (Infraespinoso)", type: "rehab", tips: "Coloca una toalla doblada entre el codo y el costado. Rota hacia fuera lento (3s ida / 3s vuelta) sin dolor." },
  "Face pull": { rest: 60, muscle: "Deltoides post. / Manguito", type: "rehab", tips: "Tira de la cuerda hacia la frente separando las manos y rotando pulgares hacia atrás." },
  "Elevaciones laterales en polea": { rest: 60, muscle: "Deltoides lateral", type: "rehab", tips: "Eleva en plano escapular (30° hacia delante) solo hasta la altura del hombro, sin subir más." },
  "Crunch en polea": { rest: 60, muscle: "Recto abdominal", type: "core", tips: "Enrolla la columna llevando las costillas hacia la pelvis; no tires con los brazos." },
  "Plancha": { rest: 60, muscle: "Core profundo", type: "core", tips: "Aprieta glúteos y abdomen manteniendo la pelvis neutra 30-45 segundos." }
};

const EXERCISES = {
  Pecho: ["Press en máquina convergente", "Press inclinado multipower", "Press banca multipower", "Press inclinado con mancuernas", "Contractora / pec deck", "Aperturas en polea", "Cruce de poleas alto"],
  Espalda: ["Jalón al pecho neutro", "Remo sentado en polea", "Pullover en polea", "Jalón al pecho agarre ancho", "Remo máquina pecho apoyado", "Remo con mancuerna"],
  Pierna: ["Sentadilla hack", "Prensa inclinada", "Extensión de cuádriceps", "Curl femoral sentado", "Curl femoral tumbado", "Peso muerto rumano", "Abductores máquina", "Gemelo sentado"],
  Hombro: ["Rotación externa con goma/polea", "Face pull", "Elevaciones laterales en polea", "Pájaros en máquina", "Elevaciones laterales", "Press hombro máquina"],
  Bíceps: ["Curl martillo", "Curl en polea baja", "Curl alterno mancuernas", "Curl predicador máquina"],
  Tríceps: ["Extensión cuerda polea", "Extensión barra V", "Extensión por encima de cabeza"],
  Abdomen: ["Crunch en polea", "Plancha", "Dead bug", "Elevación de piernas", "Pallof press"]
};

// MEDICIÓN INICIAL DE FITDAYS (25/09)
const INITIAL_FITDAYS = [{
  date: "2026-09-25",
  time: "07:52",
  weight: 98.70,
  bmi: 27.9,
  bodyFatPct: 27.0,
  fatMass: 26.6,
  muscleRatePct: 69.6,
  muscleMass: 68.7,
  skeletalMusclePct: 39.1,
  boneMass: 3.4,
  proteinPct: 17.7,
  proteinMass: 17.5,
  bodyWaterPct: 51.9,
  waterWeight: 51.2,
  subcutaneousFatPct: 19.3,
  visceralFat: 10.0,
  bodyAge: 43,
  bmr: 2043,
  fatFreeMass: 72.1,
  idealWeight: 77.8
}];

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const shiftDate = (s, n) => { let d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const weekday = s => (new Date(s + "T12:00:00").getDay() + 6) % 7;
const fmt = n => Number(n || 0).toLocaleString("es-ES", { maximumFractionDigits: 0 });
const fmtDec = (n, d = 1) => Number(n || 0).toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d });

const fresh = () => ({
  version: 3,
  goals: { calories: 2000, protein: 185, carbs: 180, fat: 55, water: 4000 },
  routine: DEFAULT_ROUTINE,
  workouts: {},
  diets: {},
  customFoods: [],
  shoppingExtras: [],
  shoppingChecked: [],
  fitdays: INITIAL_FITDAYS
});

let data = load(), workoutDate = todayISO(), dietDate = todayISO(), pendingImport = null, shoppingRange = "today";
let timerInterval = null, timerSeconds = 0;

function load() {
  try {
    let raw = JSON.parse(localStorage.getItem("gabyfit-data") || "{}");
    let d = { ...fresh(), ...raw };
    d.goals = { ...fresh().goals, ...(raw.goals || {}) };
    if (!raw.routine || !Object.keys(raw.routine).length) d.routine = DEFAULT_ROUTINE;
    if (!d.fitdays || !d.fitdays.length) d.fitdays = INITIAL_FITDAYS;
    // Normalizar customFoods antiguos que usaban calories/protein/carbs/fat
    d.customFoods = (d.customFoods || []).map(f => ({
      name: f.name,
      kcal: Number(f.kcal ?? f.calories ?? 0),
      p: Number(f.p ?? f.protein ?? 0),
      c: Number(f.c ?? f.carbs ?? 0),
      f: Number(f.f ?? f.fat ?? 0),
      group: f.group || "Personalizados"
    }));
    // Migrar comidas antiguas de "Otros" a "Almuerzo"
    for (const dateKey of Object.keys(d.diets || {})) {
      let day = d.diets[dateKey];
      if (day?.meals?.Otros?.length && (!day.meals.Almuerzo || !day.meals.Almuerzo.length)) {
        day.meals.Almuerzo = day.meals.Otros;
        delete day.meals.Otros;
      }
    }
    return d;
  } catch (e) {
    return fresh();
  }
}

function persist() { localStorage.setItem("gabyfit-data", JSON.stringify(data)); }
function allFoods() { return [...FOOD, ...(data.customFoods || [])]; }
function foodByName(n) { return allFoods().find(f => f.name.toLowerCase() === String(n).toLowerCase()); }

function newDay() {
  return {
    meals: Object.fromEntries(MEALS.map(m => [m, []])),
    doneMeals: {},
    shift: "normal",
    water: 0,
    supps: {},
    generated: false
  };
}

function dietFor(date) {
  let d = data.diets[date] || newDay();
  if (!d.doneMeals) d.doneMeals = {};
  if (!d.shift) d.shift = "normal";
  if (typeof d.water !== "number") d.water = 0;
  if (!d.supps) d.supps = {};
  MEALS.forEach(m => { if (!d.meals[m]) d.meals[m] = []; });
  return d;
}

function workoutFor(date) {
  if (data.workouts[date]) {
    let w = data.workouts[date];
    if (!w.rehab) w.rehab = { shoulder: 0, elbow: 0, note: "" };
    return w;
  }
  const names = data.routine?.[weekday(date)] || [];
  return {
    exercises: names.map(n => {
      const last = lastExercise(n, date);
      return {
        name: n,
        sets: Array.from({ length: 3 }, (_, i) => ({
          weight: last?.sets?.[i]?.weight ?? last?.sets?.[0]?.weight ?? 0,
          reps: last?.sets?.[i]?.reps ?? last?.sets?.[0]?.reps ?? 10,
          done: false
        }))
      };
    }),
    rehab: { shoulder: 0, elbow: 0, note: "" }
  };
}

function lastExercise(name, before) {
  const dates = Object.keys(data.workouts).filter(d => d < before).sort().reverse();
  for (const d of dates) {
    const x = data.workouts[d]?.exercises?.find(e => e.name === name);
    if (x) return x;
  }
  return null;
}

function totals(d) {
  let t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const m of MEALS) {
    for (const x of (d.meals[m] || [])) {
      const f = foodByName(x.name);
      if (f) {
        let k = Number(x.grams || 0) / 100;
        t.kcal += f.kcal * k;
        t.p += f.p * k;
        t.c += f.c * k;
        t.f += f.f * k;
      }
    }
  }
  return t;
}

function showTab(tab) {
  $$(".tab").forEach(x => x.classList.toggle("active", x.id === "tab-" + tab));
  $$(".nav-item").forEach(x => x.classList.toggle("active", x.dataset.tab === tab));
  if (tab === "entreno") renderWorkout();
  if (tab === "dieta") renderDiet();
  if (tab === "evolucion") renderEvolution();
  if (tab === "compra") renderShopping();
  if (tab === "ajustes") renderSettings();
}
$$(".nav-item").forEach(b => b.onclick = () => showTab(b.dataset.tab));

// NOTIFICACIONES PARA APPLE WATCH ULTRA
$("#notifyBtn").onclick = async () => {
  if (!("Notification" in window)) {
    toast("Este navegador no soporta notificaciones");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === "granted") {
    toast("Avisos activados: vibrarán en tu Apple Watch");
    new Notification("GaByFiT", { body: "Avisos de descanso conectados al reloj." });
  } else {
    toast("Permiso de notificaciones denegado en Ajustes");
  }
};

function triggerWatchAlert(exName) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("⏱️ Descanso terminado", {
      body: `Siguiente serie: ${exName}`,
      silent: false
    });
  }
  toast(`⏱️ ¡Tiempo! Siguiente serie de ${exName}`);
}

// TEMPORIZADOR DE DESCANSO
function startRestTimer(seconds, exName) {
  clearInterval(timerInterval);
  timerSeconds = seconds;
  $("#restExerciseLabel").textContent = `DESCANSO · ${exName.toUpperCase()}`;
  $("#restTimerBar").classList.remove("hidden");
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timerSeconds--;
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      $("#restTimerBar").classList.add("hidden");
      triggerWatchAlert(exName);
    } else {
      updateTimerDisplay();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  $("#restCountdown").textContent = `${m}:${s}`;
}

$("#restMinus").onclick = () => { timerSeconds = Math.max(5, timerSeconds - 15); updateTimerDisplay(); };
$("#restPlus").onclick = () => { timerSeconds += 15; updateTimerDisplay(); };
$("#restStop").onclick = () => { clearInterval(timerInterval); $("#restTimerBar").classList.add("hidden"); };

// MUÑECOS ANATÓMICOS SVG ESTILO GYM DAY
function buildExerciseSVG(type) {
  const colors = { legs: "#b6f36b", push: "#b6f36b", pull: "#b6f36b", rehab: "#7aa2f7", core: "#b6f36b" };
  const hi = colors[type] || "#b6f36b";
  if (type === "legs") {
    return `<svg viewBox="0 0 180 140" width="160" height="125">
      <line x1="20" y1="125" x2="160" y2="125" stroke="#303a48" stroke-width="3"/>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,18; 0,0" dur="2.2s" repeatCount="indefinite"/>
        <circle cx="90" cy="28" r="10" fill="#9ba7b5"/>
        <rect x="82" y="40" width="16" height="34" rx="6" fill="#526071"/>
        <line x1="55" y1="43" x2="125" y2="43" stroke="#f4f6f8" stroke-width="4" stroke-linecap="round"/>
        <circle cx="52" cy="43" r="7" fill="${hi}"/>
        <circle cx="128" cy="43" r="7" fill="${hi}"/>
      </g>
      <path d="M84 74 L74 100 L78 123" stroke="${hi}" stroke-width="8" stroke-linecap="round" fill="none">
        <animate attributeName="d" values="M84 74 L78 98 L78 123; M84 92 L62 104 L78 123; M84 74 L78 98 L78 123" dur="2.2s" repeatCount="indefinite"/>
      </path>
      <path d="M96 74 L106 100 L102 123" stroke="${hi}" stroke-width="8" stroke-linecap="round" fill="none">
        <animate attributeName="d" values="M96 74 L102 98 L102 123; M96 92 L118 104 L102 123; M96 74 L102 98 L102 123" dur="2.2s" repeatCount="indefinite"/>
      </path>
    </svg>`;
  }
  if (type === "push") {
    return `<svg viewBox="0 0 180 140" width="160" height="125">
      <rect x="40" y="95" width="100" height="10" rx="4" fill="#303a48"/>
      <circle cx="52" cy="83" r="9" fill="#9ba7b5"/>
      <rect x="64" y="80" width="48" height="14" rx="6" fill="${hi}"/>
      <path d="M112 86 L138 86 L145 118" stroke="#526071" stroke-width="7" stroke-linecap="round" fill="none"/>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-26; 0,0" dur="2s" repeatCount="indefinite"/>
        <line x1="78" y1="80" x2="78" y2="62" stroke="${hi}" stroke-width="6" stroke-linecap="round"/>
        <line x1="56" y1="62" x2="100" y2="62" stroke="#f4f6f8" stroke-width="4" stroke-linecap="round"/>
        <circle cx="54" cy="62" r="6" fill="${hi}"/>
        <circle cx="102" cy="62" r="6" fill="${hi}"/>
      </g>
    </svg>`;
  }
  if (type === "pull") {
    return `<svg viewBox="0 0 180 140" width="160" height="125">
      <line x1="90" y1="10" x2="90" y2="55" stroke="#526071" stroke-width="2" stroke-dasharray="3"/>
      <rect x="65" y="102" width="50" height="8" rx="4" fill="#303a48"/>
      <circle cx="90" cy="48" r="9" fill="#9ba7b5"/>
      <path d="M77 60 L103 60 L98 98 L82 98 Z" fill="${hi}"/>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,-16; 0,14; 0,-16" dur="2.1s" repeatCount="indefinite"/>
        <line x1="62" y1="36" x2="118" y2="36" stroke="#f4f6f8" stroke-width="4" stroke-linecap="round"/>
        <path d="M77 62 L64 36 M103 62 L116 36" stroke="#9ba7b5" stroke-width="5" stroke-linecap="round"/>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 180 140" width="160" height="125">
    <circle cx="90" cy="30" r="10" fill="#9ba7b5"/>
    <rect x="80" y="42" width="20" height="42" rx="7" fill="#526071"/>
    <circle cx="77" cy="48" r="6" fill="${hi}"/>
    <circle cx="103" cy="48" r="6" fill="${hi}"/>
    <path d="M77 48 L74 72 L52 72" stroke="${hi}" stroke-width="5" stroke-linecap="round" fill="none">
      <animate attributeName="d" values="M77 48 L74 72 L88 72; M77 48 L74 72 L50 72; M77 48 L74 72 L88 72" dur="2.4s" repeatCount="indefinite"/>
    </path>
    <path d="M103 48 L106 72 L128 72" stroke="${hi}" stroke-width="5" stroke-linecap="round" fill="none">
      <animate attributeName="d" values="M103 48 L106 72 L92 72; M103 48 L106 72 L130 72; M103 48 L106 72 L92 72" dur="2.4s" repeatCount="indefinite"/>
    </path>
    <line x1="84" y1="84" x2="82" y2="124" stroke="#526071" stroke-width="7" stroke-linecap="round"/>
    <line x1="96" y1="84" x2="98" y2="124" stroke="#526071" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}

function showExerciseGuide(name) {
  const meta = EXERCISE_META[name] || { rest: 90, muscle: "Musculatura general", type: "rehab", tips: "Controla la fase excéntrica (bajada) en 2-3 segundos y evita dolor articular agudo." };
  openModal(name, `
    <div class="svg-stage">
      ${buildExerciseSVG(meta.type)}
      <div class="chip" style="display:inline-block;color:var(--accent)">Músculo: ${esc(meta.muscle)} · Descanso: ${meta.rest}s</div>
    </div>
    <div class="guide-tips"><b>Clave técnica y protección articular:</b><br>${esc(meta.tips)}</div>
  `, () => true, true);
}

// RENDER ENTRENO
function renderWorkout() {
  let w = workoutFor(workoutDate);
  $("#workoutDate").textContent = new Date(workoutDate + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  $("#workoutWeekday").textContent = DAYS[weekday(workoutDate)];
  $("#workoutPicker").value = workoutDate;
  $("#headerDate").textContent = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short" });

  $("#workoutList").innerHTML = w.exercises.length ? w.exercises.map((e, i) => {
    const meta = EXERCISE_META[e.name] || { rest: 90 };
    const last = lastExercise(e.name, workoutDate);
    const prevTxt = last?.sets?.[0]?.weight ? `Anterior: ${last.sets[0].weight} kg × ${last.sets[0].reps}` : "";
    return `<article class="exercise-card">
      <div class="row between">
        <div>
          <div class="row gap-sm">
            <h4>${esc(e.name)}</h4>
            <button class="info-btn" data-guide-ex="${esc(e.name)}" title="Ver técnica">i</button>
          </div>
          <span class="rest-pill">⏱️ Descanso: ${meta.rest}s ${prevTxt ? "· " + prevTxt : ""}</span>
        </div>
        <button class="remove" data-remove-ex="${i}">×</button>
      </div>
      <div class="exercise-row header"><label>Serie</label><label>Peso kg</label><label>Reps</label><label>Hecho</label><span></span></div>
      ${e.sets.map((s, j) => `
        <div class="exercise-row ${s.done ? "completed" : ""}">
          <span class="set-num">${j + 1}</span>
          <input type="number" min="0" step=".5" value="${s.weight}" data-ex="${i}" data-set="${j}" data-field="weight">
          <input type="number" min="0" value="${s.reps}" data-ex="${i}" data-set="${j}" data-field="reps">
          <button class="set-check ${s.done ? "done" : ""}" data-toggle-set="${i}:${j}">✓</button>
          <button class="remove" data-remove-set="${i}:${j}">×</button>
        </div>
      `).join("")}
      <button class="text-btn" data-add-set="${i}">＋ Añadir serie</button>
    </article>`;
  }).join("") : '<div class="empty">Día de descanso o cardio suave. Añade ejercicios si vas a entrenar.</div>';

  let doneSets = 0, vol = 0;
  w.exercises.forEach(e => e.sets.forEach(s => {
    if (s.done) doneSets++;
    vol += Number(s.weight || 0) * Number(s.reps || 0);
  }));
  $("#statExercises").textContent = w.exercises.length;
  $("#statSets").textContent = doneSets;
  $("#statVolume").textContent = fmt(vol);

  // Semáforo rehabilitación
  const sh = w.rehab?.shoulder ?? 0, el = w.rehab?.elbow ?? 0;
  $("#painShoulder").value = sh; $("#painShoulderVal").textContent = sh;
  $("#painElbow").value = el; $("#painElbowVal").textContent = el;
  $("#rehabNote").value = w.rehab?.note || "";
  const maxPain = Math.max(sh, el);
  const badge = $("#rehabStatusBadge");
  badge.className = "badge " + (maxPain === 0 ? "ok" : maxPain <= 3 ? "ok" : maxPain <= 6 ? "warn" : "bad");
  badge.textContent = maxPain === 0 ? "🟢 Sin dolor" : maxPain <= 3 ? "🟢 Molestia leve" : maxPain <= 6 ? "🟡 Precaución" : "🔴 Dolor alto";

  $("#routineSummary").innerHTML = DAYS.map((d, i) => `<div class="routine-day"><b>${d}</b>${(data.routine[i] || []).length ? data.routine[i].map(esc).join(", ") : "Descanso"}</div>`).join("");
}

function saveWorkout() {
  let w = workoutFor(workoutDate);
  w.rehab = {
    shoulder: Number($("#painShoulder").value || 0),
    elbow: Number($("#painElbow").value || 0),
    note: $("#rehabNote").value.trim()
  };
  data.workouts[workoutDate] = w;
  persist();
  renderWorkout();
  toast("Entrenamiento y control fisio guardados");
}

$("#painShoulder").oninput = e => { $("#painShoulderVal").textContent = e.target.value; };
$("#painElbow").oninput = e => { $("#painElbowVal").textContent = e.target.value; };

$("#workoutList").addEventListener("change", e => {
  let t = e.target;
  if (!t.dataset.ex) return;
  let w = workoutFor(workoutDate);
  w.exercises[+t.dataset.ex].sets[+t.dataset.set][t.dataset.field] = Number(t.value);
  data.workouts[workoutDate] = w;
  persist();
  renderWorkout();
});

$("#workoutList").addEventListener("click", e => {
  let t = e.target, w = workoutFor(workoutDate);
  if (t.dataset.guideEx) { showExerciseGuide(t.dataset.guideEx); return; }
  if (t.dataset.toggleSet) {
    let [i, j] = t.dataset.toggleSet.split(":").map(Number);
    let set = w.exercises[i].sets[j];
    set.done = !set.done;
    data.workouts[workoutDate] = w;
    persist();
    renderWorkout();
    if (set.done) {
      const exName = w.exercises[i].name;
      const rest = EXERCISE_META[exName]?.rest || 90;
      startRestTimer(rest, exName);
    }
    return;
  }
  if (t.dataset.removeEx !== undefined) w.exercises.splice(+t.dataset.removeEx, 1);
  if (t.dataset.addSet !== undefined) {
    let a = w.exercises[+t.dataset.addSet];
    a.sets.push({ ...(a.sets.at(-1) || { weight: 0, reps: 10 }), done: false });
  }
  if (t.dataset.removeSet) {
    let [i, j] = t.dataset.removeSet.split(":").map(Number);
    w.exercises[i].sets.splice(j, 1);
  }
  data.workouts[workoutDate] = w;
  persist();
  renderWorkout();
});

$("#prevWorkout").onclick = () => { workoutDate = shiftDate(workoutDate, -1); renderWorkout(); };
$("#nextWorkout").onclick = () => { workoutDate = shiftDate(workoutDate, 1); renderWorkout(); };
$("#todayWorkout").onclick = () => { workoutDate = todayISO(); renderWorkout(); };
$("#workoutPicker").onchange = e => { workoutDate = e.target.value; renderWorkout(); };
$("#saveWorkout").onclick = saveWorkout;

function openModal(title, html, fn, infoOnly = false) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = html;
  $("#modalActions").innerHTML = infoOnly
    ? `<button class="primary grow" value="cancel">Entendido</button>`
    : `<button class="secondary grow" value="cancel">Cancelar</button><button class="primary grow" id="modalConfirm" value="default">Guardar</button>`;
  let dlg = $("#modal");
  dlg.showModal();
  if (!infoOnly) {
    $("#modalConfirm").onclick = e => {
      e.preventDefault();
      if (fn() !== false) dlg.close();
    };
  }
}

function exerciseOptions() {
  return Object.entries(EXERCISES).map(([g, arr]) => `<optgroup label="${g}">${arr.map(n => `<option>${esc(n)}</option>`).join("")}</optgroup>`).join("");
}

$("#addExercise").onclick = () => openModal("Añadir ejercicio", `
  <label class="field-label">Catálogo por grupo muscular<select id="exerciseChoice">${exerciseOptions()}</select></label>
  <label class="field-label">O ejercicio propio<input id="exerciseCustom" placeholder="Nombre del ejercicio"></label>
  <label class="field-label">Series objetivo<input id="exerciseSets" type="number" value="3" min="1"></label>
`, () => {
  let n = $("#exerciseCustom").value.trim() || $("#exerciseChoice").value;
  if (!n) return false;
  let w = workoutFor(workoutDate), last = lastExercise(n, workoutDate);
  w.exercises.push({
    name: n,
    sets: Array.from({ length: Math.max(1, +$("#exerciseSets").value || 3) }, (_, i) => ({
      weight: last?.sets?.[i]?.weight ?? last?.sets?.[0]?.weight ?? 0,
      reps: last?.sets?.[i]?.reps ?? 10,
      done: false
    }))
  });
  data.workouts[workoutDate] = w;
  persist();
  renderWorkout();
});
$("#editRoutine").onclick = () => showTab("ajustes");

// RENDER DIETA + TURNO DE NOCHE + AGUA + SUPLEMENTOS
function renderDiet() {
  let d = dietFor(dietDate), t = totals(d), g = data.goals;
  const isNight = d.shift === "night";
  const sched = MEAL_SCHEDULES[d.shift || "normal"];

  const shiftBtn = $("#shiftToggle");
  shiftBtn.textContent = isNight ? "🌙 Turno de Noche" : "☀️ Turno Normal";
  shiftBtn.classList.toggle("night", isNight);

  $("#dietDate").textContent = new Date(dietDate + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  $("#calorieText").textContent = `${fmt(t.kcal)} / ${fmt(g.calories)} kcal`;
  $("#calorieBar").style.width = Math.min(100, t.kcal / (g.calories || 1) * 100) + "%";
  $("#macroTotals").innerHTML = [
    ["Proteína", t.p, g.protein],
    ["Hidratos", t.c, g.carbs],
    ["Grasas", t.f, g.fat]
  ].map(x => `<span class="chip">${x[0]} ${fmt(x[1])}/${x[2]} g</span>`).join("");

  // Agua
  const waterGoal = g.water || 4000;
  $("#waterText").textContent = `${fmt(d.water)} / ${fmt(waterGoal)} ml`;
  $("#waterBar").style.width = Math.min(100, d.water / waterGoal * 100) + "%";

  // Suplementos
  $("#suppList").innerHTML = SUPPLEMENTS.map(s => {
    const chk = !!d.supps[s.id];
    return `<label class="supp-item ${chk ? "checked" : ""}">
      <input type="checkbox" data-supp="${s.id}" ${chk ? "checked" : ""}>
      <div><b>${esc(s.name)}</b><small>${esc(s.note)}</small></div>
    </label>`;
  }).join("");

  // Comidas con horarios, check y ficha de receta
  $("#mealList").innerHTML = MEALS.map(m => {
    const info = sched[m];
    const isDone = !!d.doneMeals[m];
    const items = d.meals[m] || [];
    const mealKcal = items.reduce((acc, x) => {
      let f = foodByName(x.name);
      return acc + (f ? f.kcal * x.grams / 100 : 0);
    }, 0);

    return `<article class="meal-card ${isDone ? "meal-done" : ""}">
      <div class="row between">
        <div>
          <div class="row gap-sm">
            <h4>${esc(info.title)}</h4>
            <button class="info-btn" data-recipe-meal="${m}" title="Ver receta / preparación">i</button>
          </div>
          <div class="meal-time">🕒 ${esc(info.time)} ${mealKcal > 0 ? `· ${fmt(mealKcal)} kcal` : ""}</div>
        </div>
        <div class="row gap-sm">
          <button class="check-btn ${isDone ? "done" : ""}" data-done-meal="${m}">${isDone ? "✓ Hecho" : "Marcar"}</button>
          <button class="text-btn" data-add-meal="${m}">＋ Añadir</button>
        </div>
      </div>
      ${items.map((x, i) => {
        let f = foodByName(x.name), k = f ? f.kcal * x.grams / 100 : 0;
        return `<div class="meal-food"><span>${esc(x.name)} · ${x.grams} g <small>${fmt(k)} kcal</small></span><button data-remove-food="${m}:${i}">×</button></div>`;
      }).join("") || '<p class="muted small" style="margin:8px 0">Sin alimentos en esta toma.</p>'}
      <div class="meal-actions">
        <button data-change-meal="${m}">🔄 Cambiar plato</button>
      </div>
    </article>`;
  }).join("");
}

$("#shiftToggle").onclick = () => {
  let d = dietFor(dietDate);
  d.shift = d.shift === "night" ? "normal" : "night";
  data.diets[dietDate] = d;
  persist();
  renderDiet();
  toast(d.shift === "night" ? "Modo Turno de Noche activado" : "Modo Turno Normal activado");
};

$$("[data-water]").forEach(btn => {
  btn.onclick = () => {
    let d = dietFor(dietDate);
    d.water = (d.water || 0) + Number(btn.dataset.water);
    data.diets[dietDate] = d;
    persist();
    renderDiet();
  };
});

$("#resetWater").onclick = () => {
  let d = dietFor(dietDate);
  d.water = 0;
  data.diets[dietDate] = d;
  persist();
  renderDiet();
};

$("#suppList").onchange = e => {
  const id = e.target.dataset.supp;
  if (!id) return;
  let d = dietFor(dietDate);
  d.supps[id] = e.target.checked;
  data.diets[dietDate] = d;
  persist();
  renderDiet();
};

function showRecipeGuide(mealKey) {
  const guides = MEAL_GUIDES[mealKey] || [];
  const sched = MEAL_SCHEDULES[dietFor(dietDate).shift || "normal"][mealKey];
  openModal(`Preparación · ${sched.title}`, guides.map(g => `
    <div class="guide-tips">
      <b>${esc(g.name)}</b><br>${esc(g.tips)}
    </div>
  `).join(""), () => true, true);
}

$("#prevDiet").onclick = () => { dietDate = shiftDate(dietDate, -1); renderDiet(); };
$("#nextDiet").onclick = () => { dietDate = shiftDate(dietDate, 1); renderDiet(); };
$("#dietToday").onclick = () => { dietDate = todayISO(); renderDiet(); };
$("#saveDiet").onclick = () => { persist(); toast("Dieta guardada"); };

$("#mealList").addEventListener("click", e => {
  let t = e.target;
  if (t.dataset.recipeMeal) { showRecipeGuide(t.dataset.recipeMeal); return; }
  if (t.dataset.doneMeal) {
    let d = dietFor(dietDate);
    d.doneMeals[t.dataset.doneMeal] = !d.doneMeals[t.dataset.doneMeal];
    data.diets[dietDate] = d;
    persist();
    renderDiet();
    return;
  }
  if (t.dataset.addMeal) addFoodTo(t.dataset.addMeal);
  if (t.dataset.removeFood) {
    let [m, i] = t.dataset.removeFood.split(":");
    let d = dietFor(dietDate);
    d.meals[m].splice(+i, 1);
    data.diets[dietDate] = d;
    persist();
    renderDiet();
  }
  if (t.dataset.changeMeal) changeMeal(t.dataset.changeMeal);
});

$("#addFood").onclick = () => addFoodTo("Comida");

function addFoodTo(meal) {
  const sorted = [...allFoods()].sort((a, b) => a.name.localeCompare(b.name, "es"));
  openModal("Añadir alimento", `
    <label class="field-label">Alimento<select id="foodChoice">${sorted.map(f => `<option>${esc(f.name)}</option>`).join("")}</select></label>
    <label class="field-label">Cantidad en gramos<input id="foodGrams" type="number" value="100" min="1"></label>
    <div id="foodPreview" class="muted small"></div>
  `, () => {
    let n = $("#foodChoice").value, g = Number($("#foodGrams").value);
    if (!g) return false;
    let d = dietFor(dietDate);
    d.meals[meal].push({ name: n, grams: g });
    data.diets[dietDate] = d;
    persist();
    renderDiet();
  });
  $("#foodChoice").onchange = $("#foodGrams").oninput = () => {
    let f = foodByName($("#foodChoice").value), g = +$("#foodGrams").value || 0;
    if (f) $("#foodPreview").textContent = `${fmt(f.kcal * g / 100)} kcal · P ${fmt(f.p * g / 100)} g · HC ${fmt(f.c * g / 100)} g · G ${fmt(f.f * g / 100)} g`;
  };
  $("#foodChoice").dispatchEvent(new Event("change"));
}

// CAMBIAR PLATO INTELIGENTE POR TOMA
function changeMeal(meal) {
  let d = dietFor(dietDate), old = d.meals[meal] || [];
  let options = MEAL_ALTERNATIVES[meal] || MEAL_ALTERNATIVES.Comida;
  let currentNames = old.map(x => x.name);
  let alt = options.find(opt => !opt.some(([n]) => currentNames.includes(n))) || options[0];

  let oldKcal = old.reduce((a, x) => { let f = foodByName(x.name); return a + (f ? f.kcal * x.grams / 100 : 0); }, 0);
  let baseKcal = alt.reduce((a, [n, g]) => { let f = foodByName(n); return a + (f ? f.kcal * g / 100 : 0); }, 0);
  let factor = (oldKcal > 50 && baseKcal > 0) ? oldKcal / baseKcal : 1;

  let out = alt.map(([n, g]) => ({ name: n, grams: Math.max(5, Math.round(g * factor)) }));
  let newKcal = out.reduce((a, x) => { let f = foodByName(x.name); return a + (f ? f.kcal * x.grams / 100 : 0); }, 0);

  openModal("Cambiar plato", `
    <p class="muted small">Alternativa real para <b>${esc(MEAL_SCHEDULES[d.shift || "normal"][meal].title)}</b> ajustada a tus calorías:</p>
    <div>${out.map(x => `<p style="margin:5px 0"><b>${esc(x.name)}</b> · ${x.grams} g</p>`).join("")}</div>
    <p class="chip">Antes: ${fmt(oldKcal)} kcal · Después: ${fmt(newKcal)} kcal</p>
  `, () => {
    d.meals[meal] = out;
    data.diets[dietDate] = d;
    persist();
    renderDiet();
  });
}

$("#copyMenu").onclick = () => openModal("Copiar menú", `
  <label class="field-label">Copiar desde el día<input type="date" id="copyDate" value="${shiftDate(dietDate, -1)}"></label>
`, () => {
  let from = $("#copyDate").value;
  if (!data.diets[from]) { toast("No hay menú guardado en esa fecha"); return false; }
  let copy = JSON.parse(JSON.stringify(data.diets[from]));
  copy.doneMeals = {}; copy.water = 0; copy.supps = {};
  data.diets[dietDate] = copy;
  persist();
  renderDiet();
  toast("Menú copiado");
});

$("#cloneWeek").onclick = () => openModal("Clonar semana", `
  <p class="muted small">Copia los 7 días de la semana anterior a la semana de la fecha seleccionada (${dietDate}).</p>
`, () => {
  let startTarget = shiftDate(dietDate, -weekday(dietDate));
  let copied = 0;
  for (let i = 0; i < 7; i++) {
    let target = shiftDate(startTarget, i);
    let source = shiftDate(target, -7);
    if (data.diets[source]) {
      let c = JSON.parse(JSON.stringify(data.diets[source]));
      c.doneMeals = {}; c.water = 0; c.supps = {};
      data.diets[target] = c;
      copied++;
    }
  }
  if (!copied) { toast("No hay menús en la semana anterior para clonar"); return false; }
  persist();
  renderDiet();
  toast(`Semana clonada (${copied} días copiados)`);
});

function generateFor(date) {
  let g = data.goals;
  let meals = {
    Desayuno: [["Pan integral", 60], ["Jamón serrano", 45], ["Tomate", 60], ["Leche desnatada", 200]],
    Almuerzo: [["Pan integral", 55], ["Pechuga de pollo", 110], ["Pimiento", 80], ["Tomate", 70], ["AOVE", 5]],
    Comida:   [["Pechuga de pollo", 180], ["Arroz basmati seco", 70], ["Pimiento", 100], ["Tomate triturado", 100], ["AOVE", 7]],
    Merienda: [["Yogur griego natural 0%", 250], ["Manzana", 150], ["Nueces", 15]],
    Cena:     [["Filete de dorada", 165], ["Calabacín", 200], ["Patata", 140], ["AOVE", 7], ["Yogur griego natural 0%", 120]]
  };
  let baseKcal = Object.values(meals).flat().reduce((s, [n, gr]) => {
    let f = foodByName(n);
    return s + (f ? f.kcal * gr / 100 : 0);
  }, 0);
  let factor = g.calories > 0 ? g.calories / baseKcal : 1;
  let out = {};
  for (const m of MEALS) {
    out[m] = meals[m].map(([n, gr]) => ({ name: n, grams: Math.max(5, Math.round(gr * factor)) }));
  }
  data.diets[date] = { ...dietFor(date), meals: out, generated: true };
}

$("#generateMenu").onclick = () => { generateFor(dietDate); persist(); renderDiet(); toast("Menú diario generado"); };
$("#generateWeek").onclick = () => {
  let start = shiftDate(dietDate, -weekday(dietDate));
  for (let i = 0; i < 7; i++) generateFor(shiftDate(start, i));
  persist();
  renderDiet();
  toast("Menús generados para 7 días");
};

// PESTAÑA 3: EVOLUCIÓN (18 PARÁMETROS FITDAYS)
function renderEvolution() {
  const list = [...(data.fitdays || [])].sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) return;

  const sel = $("#fitdaysHistorySelect");
  const prevVal = sel.value;
  sel.innerHTML = [...list].reverse().map((m, idx) => `<option value="${list.length - 1 - idx}">${m.date} (${fmtDec(m.weight, 2)} kg)</option>`).join("");
  if (prevVal && list[prevVal]) sel.value = prevVal;

  const current = list[Number(sel.value || list.length - 1)];
  $("#evoWeight").textContent = `${fmtDec(current.weight, 2)} kg`;
  $("#evoVisceral").textContent = fmtDec(current.visceralFat, 1);
  $("#evoMuscle").textContent = `${fmtDec(current.muscleMass, 1)} kg`;
  $("#evoDateLabel").textContent = `Medición seleccionada: ${current.date} ${current.time || ""}`;

  // Mini gráfico SVG de evolución de peso y grasa visceral
  if (list.length === 1) {
    $("#evoChart").innerHTML = `<p class="muted small center" style="margin:6px 0">Añade tu próxima medición de Fitdays para ver la gráfica de tendencia.</p>`;
  } else {
    const wVals = list.map(x => x.weight);
    const minW = Math.min(...wVals) - 1, maxW = Math.max(...wVals) + 1;
    const pts = list.map((x, i) => {
      const px = 20 + (i / (list.length - 1)) * 260;
      const py = 70 - ((x.weight - minW) / (maxW - minW || 1)) * 50;
      return `${px},${py}`;
    }).join(" ");
    $("#evoChart").innerHTML = `<svg viewBox="0 0 300 85" width="100%" height="85">
      <polyline fill="none" stroke="#b6f36b" stroke-width="3" points="${pts}"/>
      ${list.map((x, i) => {
        const px = 20 + (i / (list.length - 1)) * 260;
        const py = 70 - ((x.weight - minW) / (maxW - minW || 1)) * 50;
        return `<circle cx="${px}" cy="${py}" r="4" fill="#b6f36b"/><text x="${px}" y="${py - 8}" fill="#f4f6f8" font-size="9" text-anchor="middle">${x.weight}</text>`;
      }).join("")}
    </svg>`;
  }

  const cards = [
    { label: "Peso", val: `${fmtDec(current.weight, 2)} kg`, tag: current.weight > 85 ? "Alto" : "OK", cls: current.weight > 85 ? "warn" : "ok" },
    { label: "IMC", val: fmtDec(current.bmi, 1), tag: current.bmi >= 25 ? "Alto" : "Estándar", cls: current.bmi >= 25 ? "bad" : "ok" },
    { label: "Grasa corporal", val: `${fmtDec(current.bodyFatPct, 1)}%`, tag: current.bodyFatPct > 20 ? "Alto" : "Estándar", cls: current.bodyFatPct > 20 ? "bad" : "ok" },
    { label: "Masa grasa", val: `${fmtDec(current.fatMass, 1)} kg`, tag: "Control", cls: "warn" },
    { label: "Ritmo muscular", val: `${fmtDec(current.muscleRatePct, 1)}%`, tag: "Excelente", cls: "ok" },
    { label: "Masa muscular", val: `${fmtDec(current.muscleMass, 1)} kg`, tag: "Excelente", cls: "ok" },
    { label: "Músculo esquelético", val: `${fmtDec(current.skeletalMusclePct, 1)}%`, tag: "Estándar", cls: "ok" },
    { label: "Masa ósea", val: `${fmtDec(current.boneMass, 1)} kg`, tag: "Registro", cls: "ok" },
    { label: "Proteína %", val: `${fmtDec(current.proteinPct, 1)}%`, tag: "Excelente", cls: "ok" },
    { label: "Masa proteica", val: `${fmtDec(current.proteinMass, 1)} kg`, tag: "Excelente", cls: "ok" },
    { label: "Agua corporal", val: `${fmtDec(current.bodyWaterPct, 1)}%`, tag: "Estándar", cls: "ok" },
    { label: "Peso del agua", val: `${fmtDec(current.waterWeight, 1)} kg`, tag: "Estándar", cls: "ok" },
    { label: "Grasa subcutánea", val: `${fmtDec(current.subcutaneousFatPct, 1)}%`, tag: "Control", cls: "warn" },
    { label: "Grasa visceral", val: fmtDec(current.visceralFat, 1), tag: current.visceralFat >= 10 ? "Alto" : "Estándar", cls: current.visceralFat >= 10 ? "bad" : "ok" },
    { label: "Edad del cuerpo", val: `${current.bodyAge} años`, tag: current.bodyAge > 41 ? "Alto" : "OK", cls: current.bodyAge > 41 ? "warn" : "ok" },
    { label: "TMB (Metabolismo)", val: `${fmt(current.bmr)} kcal`, tag: "Basal", cls: "ok" },
    { label: "Peso libre grasa", val: `${fmtDec(current.fatFreeMass, 1)} kg`, tag: "Magro", cls: "ok" },
    { label: "Peso ideal Fitdays", val: `${fmtDec(current.idealWeight, 1)} kg`, tag: "Meta", cls: "ok" }
  ];

  $("#fitdaysGrid").innerHTML = cards.map(c => `
    <div class="fd-card">
      <small>${c.label}</small>
      <b>${c.val}</b>
      <span class="fd-tag ${c.cls}">${c.tag}</span>
    </div>
  `).join("");
}

$("#fitdaysHistorySelect").onchange = renderEvolution;

$("#importFitdaysBtn").onclick = () => openModal("Nueva medición Fitdays", `
  <p class="muted small">Pega aquí el bloque JSON que te genere a partir de tu pantallazo de Fitdays:</p>
  <textarea id="fitdaysJsonInput" rows="7" placeholder='{"date":"2026-12-21","weight":101.2,...}'></textarea>
`, () => {
  try {
    const obj = JSON.parse($("#fitdaysJsonInput").value.trim());
    if (!obj.date || !obj.weight) throw Error();
    data.fitdays = (data.fitdays || []).filter(x => x.date !== obj.date);
    data.fitdays.push(obj);
    persist();
    renderEvolution();
    toast("Medición de Fitdays añadida");
  } catch (e) {
    toast("Formato JSON no válido");
    return false;
  }
});

// COMPRA Y AJUSTES
function renderShopping() {
  let dates = [];
  if (shoppingRange === "today") dates = [todayISO()];
  else if (shoppingRange === "7") dates = Array.from({ length: 7 }, (_, i) => shiftDate(todayISO(), i));
  else {
    let start = shiftDate(todayISO(), -weekday(todayISO()));
    dates = Array.from({ length: 7 }, (_, i) => shiftDate(start, i));
  }
  let map = {};
  dates.forEach(d => {
    let day = data.diets[d];
    if (day) Object.values(day.meals || {}).flat().forEach(x => map[x.name] = (map[x.name] || 0) + Number(x.grams || 0));
  });
  let items = Object.entries(map).sort((a, b) => a[0].localeCompare(b[0], "es"));
  let extras = data.shoppingExtras || [];
  $("#shoppingCount").textContent = `${items.length + extras.length} productos`;
  $("#shoppingList").innerHTML = [
    ...items.map(([n, g]) => ({ name: n, qty: quantity(g), id: "food:" + n })),
    ...extras.map((x, i) => ({ name: x.name, qty: x.qty || "", id: "extra:" + i }))
  ].map(x => `<label class="shopping-item ${data.shoppingChecked.includes(x.id) ? "checked" : ""}">
    <input type="checkbox" data-shop="${esc(x.id)}" ${data.shoppingChecked.includes(x.id) ? "checked" : ""}>
    <span>${esc(x.name)}</span>
    <small>${x.qty}</small>
  </label>`).join("") || '<div class="empty">No hay alimentos en los menús de este periodo.</div>';
}

function quantity(g) { return g >= 1000 ? (g / 1000).toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " kg" : fmt(g) + " g"; }
$("#shoppingRange").onclick = e => {
  if (e.target.dataset.range) {
    shoppingRange = e.target.dataset.range;
    $$('#shoppingRange button').forEach(b => b.classList.toggle("selected", b === e.target));
    renderShopping();
  }
};
$("#refreshShopping").onclick = renderShopping;
$("#shoppingList").onchange = e => {
  let id = e.target.dataset.shop;
  if (!id) return;
  data.shoppingChecked = data.shoppingChecked.filter(x => x !== id);
  if (e.target.checked) data.shoppingChecked.push(id);
  persist();
  renderShopping();
};
$("#addExtra").onclick = () => openModal("Añadir artículo", `
  <label class="field-label">Artículo<input id="extraName"></label>
  <label class="field-label">Cantidad (opcional)<input id="extraQty"></label>
`, () => {
  let n = $("#extraName").value.trim();
  if (!n) return false;
  data.shoppingExtras.push({ name: n, qty: $("#extraQty").value });
  persist();
  renderShopping();
});

function renderSettings() {
  let g = data.goals;
  $("#goalCalories").value = g.calories;
  $("#goalProtein").value = g.protein;
  $("#goalCarbs").value = g.carbs;
  $("#goalFat").value = g.fat;
  $("#goalWater").value = g.water || 4000;
  $("#routineEditor").innerHTML = DAYS.map((d, i) => `
    <div class="routine-edit-day">
      <b>${d}</b>
      <select multiple data-routine="${i}" size="4">
        ${Object.entries(EXERCISES).map(([group, arr]) => `<optgroup label="${group}">${arr.map(n => `<option ${((data.routine[i] || []).includes(n)) ? "selected" : ""}>${esc(n)}</option>`).join("")}</optgroup>`).join("")}
      </select>
    </div>
  `).join("");
  $("#customFoodsList").innerHTML = (data.customFoods || []).map(f => `<div class="meal-food">${esc(f.name)} <span class="tag">${f.kcal} kcal/100 g</span></div>`).join("") || '<p class="muted small">Aún no has creado alimentos propios.</p>';
}

$("#saveGoals").onclick = () => {
  data.goals = {
    calories: +$("#goalCalories").value || 0,
    protein: +$("#goalProtein").value || 0,
    carbs: +$("#goalCarbs").value || 0,
    fat: +$("#goalFat").value || 0,
    water: +$("#goalWater").value || 4000
  };
  persist();
  toast("Objetivos guardados");
};

$("#saveRoutine").onclick = () => {
  data.routine = {};
  $$("[data-routine]").forEach(s => data.routine[s.dataset.routine] = [...s.selectedOptions].map(o => o.value));
  persist();
  renderSettings();
  renderWorkout();
  toast("Rutina semanal guardada");
};

$("#customFood").onclick = () => openModal("Crear alimento", `
  <label class="field-label">Nombre<input id="cfName"></label>
  <div class="form-grid">
    ${[["cfK", "Calorías"], ["cfP", "Proteínas"], ["cfC", "Hidratos"], ["cfF", "Grasas"]].map(([id, l]) => `<label>${l} / 100 g<input id="${id}" type="number" min="0" step=".1"></label>`).join("")}
  </div>
`, () => {
  let name = $("#cfName").value.trim();
  if (!name) return false;
  data.customFoods.push({ name, kcal: +$("#cfK").value || 0, p: +$("#cfP").value || 0, c: +$("#cfC").value || 0, f: +$("#cfF").value || 0, group: "Personalizados" });
  persist();
  renderSettings();
});

$("#exportData").onclick = () => {
  let blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `GaByFiT-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  $("#backupStatus").textContent = "Copia exportada.";
};
$("#importData").onclick = () => $("#importFile").click();
$("#importFile").onchange = async e => {
  let f = e.target.files[0];
  if (!f) return;
  try {
    pendingImport = JSON.parse(await f.text());
    if (!pendingImport || typeof pendingImport !== "object") throw Error();
    $("#importOptions").classList.remove("hidden");
    $("#backupStatus").textContent = "Archivo listo para importar.";
  } catch (err) {
    toast("El archivo JSON no es válido");
  }
};
$("#replaceImport").onclick = () => {
  if (!pendingImport) return;
  data = { ...fresh(), ...pendingImport };
  persist();
  pendingImport = null;
  $("#importOptions").classList.add("hidden");
  renderSettings();
  toast("Datos reemplazados");
};
$("#mergeImport").onclick = () => {
  if (!pendingImport) return;
  let p = pendingImport;
  data = {
    ...data, ...p,
    goals: { ...data.goals, ...p.goals },
    routine: { ...data.routine, ...p.routine },
    workouts: { ...data.workouts, ...p.workouts },
    diets: { ...data.diets, ...p.diets },
    customFoods: [...data.customFoods, ...(p.customFoods || []).filter(f => !data.customFoods.some(x => x.name === f.name))],
    shoppingExtras: [...data.shoppingExtras, ...(p.shoppingExtras || [])],
    shoppingChecked: [...new Set([...data.shoppingChecked, ...(p.shoppingChecked || [])])]
  };
  persist();
  pendingImport = null;
  $("#importOptions").classList.add("hidden");
  renderSettings();
  toast("Datos combinados");
};

function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(msg) {
  let el = document.createElement("div");
  el.textContent = msg;
  Object.assign(el.style, { position: "fixed", bottom: "110px", left: "50%", transform: "translateX(-50%)", background: "#222b37", border: "1px solid #b6f36b", color: "#f4f6f8", padding: "10px 16px", borderRadius: "12px", zIndex: 40, fontSize: "13px", boxShadow: "0 5px 25px #000a" });
  document.body.append(el);
  setTimeout(() => el.remove(), 2400);
}

renderWorkout();
renderDiet();
renderEvolution();
renderSettings();
renderShopping();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
