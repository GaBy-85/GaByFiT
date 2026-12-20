// GaByFiT v5 - Core App State & Modules
const STORAGE_KEY = 'gabyfit_v5_data';

const DEFAULT_STATE = {
  profile: {
    name: 'Gabriel Gómez Serna',
    badge: '03120-A24',
    height: 189,
    weight: 101.4,
    kcalTarget: 1950,
    proteinTarget: 190,
    carbsTarget: 170,
    fatTarget: 55
  },
  shiftConfig: {
    // Ciclo 7/7: fecha de inicio de bloque de 7 días de trabajo
    cycleStart: '2026-12-14',
    defaultShift: 'Mañana (06:00-14:00)',
    overrides: {}
  },
  foods: [
    { id: 'f1', name: 'Claras de huevo Mercadona (100g)', kcal: 50, p: 11, c: 0.7, g: 0.2, unit: '100g' },
    { id: 'f2', name: 'Copos de avena (50g)', kcal: 186, p: 6.5, c: 30, g: 3.5, unit: '50g' },
    { id: 'f3', name: 'Aros de avena con chocolate Mercadona (40g)', kcal: 158, p: 3.6, c: 28, g: 3.2, unit: '40g' },
    { id: 'f4', name: 'Pan 100% integral Mercadona (2 rebanadas / 58g)', kcal: 142, p: 6.2, c: 24, g: 1.8, unit: '58g' },
    { id: 'f5', name: 'Pechuga de pollo plancha (200g)', kcal: 220, p: 46, c: 0, g: 3.6, unit: '200g' },
    { id: 'f6', name: 'Dorada al horno / plancha (200g)', kcal: 192, p: 39.6, c: 0, g: 3.8, unit: '200g' },
    { id: 'f7', name: 'Lubina al horno / plancha (200g)', kcal: 196, p: 38.4, c: 0, g: 4.4, unit: '200g' },
    { id: 'f8', name: 'Ternera magra guisada (200g)', kcal: 264, p: 42, c: 2, g: 9, unit: '200g' },
    { id: 'f9', name: 'Pasta 100% integral cocida (150g)', kcal: 185, p: 7.5, c: 36, g: 1.2, unit: '150g' },
    { id: 'f10', name: 'Whey Protein Prozis (1 cazo / 30g)', kcal: 118, p: 24, c: 1.8, g: 1.5, unit: '30g' },
    { id: 'f11', name: 'Café con leche semidesnatada (200ml)', kcal: 92, p: 6.4, c: 9.6, g: 3.1, unit: '200ml' }
  ],
  dailyLog: {
    date: new Date().toISOString().slice(0, 10),
    items: [
      { foodId: 'f2', qty: 1 },
      { foodId: 'f1', qty: 2 },
      { foodId: 'f11', qty: 1 }
    ]
  },
  workouts: [
    {
      id: 'w1',
      day: 'Día 1 · Pierna (Fuerza/Hipertrofia)',
      exercises: [
        { name: 'Hack Squat / V-Squat', sets: '4x8-10', weight: '110 kg', rest: 120 },
        { name: 'Belt Squat', sets: '3x10-12', weight: '90 kg', rest: 90 },
        { name: 'Curl femoral tumbado', sets: '3x12', weight: '45 kg', rest: 75 },
        { name: 'Extensión de cuádriceps', sets: '3x12-15', weight: '55 kg', rest: 75 },
        { name: 'Gemelo de pie en máquina', sets: '4x15', weight: '70 kg', rest: 60 }
      ]
    },
    {
      id: 'w2',
      day: 'Día 2 · Pecho y Tríceps',
      exercises: [
        { name: 'Press inclinado en máquina de placas', sets: '4x8-10', weight: '80 kg', rest: 90 },
        { name: 'Press banca plano con mancuernas', sets: '3x10', weight: '32 kg', rest: 90 },
        { name: 'Aperturas en polea / Contractora', sets: '3x12-15', weight: '35 kg', rest: 60 },
        { name: 'Extensión tríceps polea alta cuerda', sets: '3x12', weight: '25 kg', rest: 60 },
        { name: 'Press francés barra Z', sets: '3x10-12', weight: '30 kg', rest: 75 }
      ]
    },
    {
      id: 'w3',
      day: 'Día 3 · Espalda y Bíceps',
      exercises: [
        { name: 'Jalón al pecho agarre neutro', sets: '4x10', weight: '65 kg', rest: 90 },
        { name: 'Remo sentado en polea baja', sets: '4x10-12', weight: '60 kg', rest: 90 },
        { name: 'Remo unilateral en máquina', sets: '3x10', weight: '40 kg', rest: 75 },
        { name: 'Curl bíceps barra Z', sets: '3x10-12', weight: '30 kg', rest: 60 },
        { name: 'Curl martillo con mancuernas', sets: '3x12', weight: '16 kg', rest: 60 }
      ]
    },
    {
      id: 'w4',
      day: 'Día 4 · Hombro y Core',
      exercises: [
        { name: 'Press militar en multipower / máquina', sets: '4x8-10', weight: '55 kg', rest: 90 },
        { name: 'Elevaciones laterales con mancuernas', sets: '4x12-15', weight: '12 kg', rest: 60 },
        { name: 'Pájaros en máquina (deltoide posterior)', sets: '3x15', weight: '35 kg', rest: 60 },
        { name: 'Encogimientos abdominales polea alta', sets: '4x15', weight: '40 kg', rest: 60 }
      ]
    }
  ],
  shopping: [
    { id: 's1', name: 'Claras de huevo pasteurizadas (botella 1L)', cat: 'Mercadona', done: false },
    { id: 's2', name: 'Pan de molde 100% integral', cat: 'Mercadona', done: false },
    { id: 's3', name: 'Aros de avena con chocolate', cat: 'Mercadona', done: false },
    { id: 's4', name: 'Lomos de dorada / lubina limpios', cat: 'Pescadería', done: false },
    { id: 's5', name: 'Pechuga de pollo entera', cat: 'Carnicería', done: true }
  ],
  economy: {
    accounts: [
      { id: 'a1', name: 'Openbank Cuenta Remunerada (...3097)', balance: 13000.00, type: 'Ahorro' },
      { id: 'a2', name: 'BBVA Cuenta Principal', balance: 519.42, type: 'Corriente' },
      { id: 'a3', name: 'Openbank Cuenta Corriente (...2459)', balance: 6.41, type: 'Corriente' },
      { id: 'a4', name: 'BBVA Cuenta Conjunta (400€/mes comunes)', balance: 20.04, type: 'Conjunta' },
      { id: 'a5', name: 'BBVA Plan de Previsión / Pensiones', balance: 983.26, type: 'Inversión' }
    ],
    loans: [
      { id: 'l1', name: 'Préstamo Tesla Model 3 (-0902)', pending: 23192.39, quota: 499.95, tin: 4.45, end: '2031-02' },
      { id: 'l2', name: 'Préstamo Personal BBVA (-1787)', pending: 2264.52, quota: 257.10, tin: 5.20, end: '2027-08' }
    ],
    installments: [
      { id: 'i1', entity: 'Cofidis (...0501)', item: 'Televisión', quota: 37.46, pending: 112.34, remaining: 3, end: '2027-03-02', tin: '18,00%' },
      { id: 'i2', entity: 'Sabadell Consumer (...3422)', item: 'Abono Elche C.F.', quota: 97.22, pending: 486.12, remaining: 5, end: '2027-05-01', tin: '0,00%' },
      { id: 'i3', entity: 'Oney (12x)', item: 'Lavavajillas', quota: 31.09, pending: 279.81, remaining: 9, end: '2027-08-24', tin: '0,00%' },
      { id: 'i4', entity: 'CaixaBank (VISA FNAC)', item: 'Apple Watch Ultra (899€ / 30m)', quota: 29.96, pending: 809.00, remaining: 27, end: '2029-03-31', tin: '0,00%' }
    ],
    income2026: {
      brutoAyto: 33561.68,
      netoAyto: 23845.27,
      netoINSS: 19698.31,
      horasExtras: 4854.77,
      irpfMedio: 20.54,
      irpfBase: 20.37,
      aportacionConjunta: 400.00
    },
    applePayExpenses: [
      { id: 'ap1', date: '2026-12-19', merchant: 'Mercadona Albatera', amount: 42.30, cat: 'Supermercado' }
    ]
  },
  garage: [
    {
      id: 'g1',
      name: 'Tesla Model 3 (Batería LFP CATL)',
      plate: 'Eléctrico · Uso diario',
      notes: 'Recordatorio: Cargar al 100% al menos 1 vez por semana para calibración BMS de batería LFP.',
      nextCheck: 'Revisión filtros / neumáticos'
    },
    {
      id: 'g2',
      name: 'Peugeot 3008 GT Line (2018)',
      plate: 'Familiar · Préstamo amortizado',
      notes: 'Vehículo familiar sin carga financiera pendiente.',
      nextCheck: 'ITV y mantenimiento anual'
    },
    {
      id: 'g3',
      name: 'Orbea Oiz 29" (2023)',
      plate: 'MTB · Boost / Micro Spline',
      notes: 'Revisar presión suspensiones y desgaste cadena 12v.',
      nextCheck: 'Tubeless líquido cada 4 meses'
    }
  ],
  weightHistory: [
    { date: '2026-10-01', kg: 103.8 },
    { date: '2026-11-01', kg: 102.5 },
    { date: '2026-12-01', kg: 101.8 },
    { date: '2026-12-20', kg: 101.4 }
  ]
};

let state = loadState();
let currentTab = 'inicio';
let currentMoreSubtab = 'economia';
let calendarOffsetMonths = 0;
let restTimerInterval = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch (e) {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// URL Query Hook for iOS Shortcuts (Apple Pay logger)
// Ejemplo URL: index.html?applepay=1&importe=14.50&comercio=Gasolinera&cat=Coche
function checkApplePayShortcut() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('applepay') === '1' && params.get('importe')) {
    const amount = parseFloat(params.get('importe').replace(',', '.'));
    const merchant = params.get('comercio') || 'Pago Apple Pay';
    const cat = params.get('cat') || 'General';
    if (!isNaN(amount) && amount > 0) {
      state.economy.applePayExpenses.unshift({
        id: 'ap_' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        merchant,
        amount,
        cat
      });
      // Restar de cuenta principal BBVA automáticamente
      const bbva = state.economy.accounts.find(a => a.id === 'a2');
      if (bbva) bbva.balance = Math.max(0, +(bbva.balance - amount).toFixed(2));
      saveState();
      window.history.replaceState({}, document.title, window.location.pathname);
      alert(`✅ Pago Apple Pay registrado: ${amount.toFixed(2)} € en ${merchant}`);
    }
  }
}

// Shift 7/7 Calculator
function getShiftStatus(dateStr) {
  if (state.shiftConfig.overrides[dateStr]) {
    return state.shiftConfig.overrides[dateStr];
  }
  const start = new Date(state.shiftConfig.cycleStart + 'T00:00:00');
  const target = new Date(dateStr + 'T00:00:00');
  const diffDays = Math.floor((target - start) / 86400000);
  const mod = ((diffDays % 14) + 14) % 14;
  return mod < 7 ? 'work' : 'off';
}

function fmtEur(n) {
  return Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function getTodayMacros() {
  let kcal = 0, p = 0, c = 0, g = 0;
  state.dailyLog.items.forEach(item => {
    const f = state.foods.find(x => x.id === item.foodId);
    if (f) {
      kcal += f.kcal * item.qty;
      p += f.p * item.qty;
      c += f.c * item.qty;
      g += f.g * item.qty;
    }
  });
  return { kcal: Math.round(kcal), p: Math.round(p), c: Math.round(c), g: Math.round(g) };
}

function renderHeader() {
  const today = new Date().toISOString().slice(0, 10);
  const status = getShiftStatus(today);
  const pill = document.getElementById('shift-pill');
  if (status === 'work') {
    pill.textContent = '🚓 Servicio (Ciclo 7/7)';
    pill.style.borderColor = 'var(--gold)';
  } else {
    pill.textContent = '🟢 Libre (Ciclo 7/7)';
    pill.style.borderColor = 'var(--green)';
    pill.style.color = '#86efac';
  }
}

function render() {
  renderHeader();
  const main = document.getElementById('main-view');
  if (currentTab === 'inicio') main.innerHTML = viewInicio();
  else if (currentTab === 'dieta') main.innerHTML = viewDieta();
  else if (currentTab === 'entreno') main.innerHTML = viewEntreno();
  else if (currentTab === 'agenda') main.innerHTML = viewAgenda();
  else if (currentTab === 'mas') main.innerHTML = viewMas();
}

function viewInicio() {
  const m = getTodayMacros();
  const pct = Math.min(100, Math.round((m.kcal / state.profile.kcalTarget) * 100));
  const totalLiquidity = state.economy.accounts
    .filter(a => a.type !== 'Inversión' && a.type !== 'Conjunta')
    .reduce((s, a) => s + a.balance, 0);
  const totalDebt = state.economy.loans.reduce((s, l) => s + l.pending, 0);
  const totalInstallments = state.economy.installments.reduce((s, i) => s + i.quota, 0);

  return `
    <div class="card card-gold">
      <div class="card-header">
        <span class="card-title">🔥 Resumen Nutricional Hoy</span>
        <span class="badge badge-gold">${m.kcal} / ${state.profile.kcalTarget} kcal</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="kpi-grid" style="grid-template-columns:repeat(3,1fr);margin-top:10px;">
        <div class="kpi-box"><div class="kpi-label">Proteína</div><div class="kpi-val text-gold">${m.p}g</div><small class="text-muted">Obj: ${state.profile.proteinTarget}g</small></div>
        <div class="kpi-box"><div class="kpi-label">Carbos</div><div class="kpi-val">${m.c}g</div><small class="text-muted">Obj: ${state.profile.carbsTarget}g</small></div>
        <div class="kpi-box"><div class="kpi-label">Grasas</div><div class="kpi-val">${m.g}g</div><small class="text-muted">Obj: ${state.profile.fatTarget}g</small></div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">💰 Pulso Financiero</span>
        <button class="btn btn-sm" onclick="goMore('economia')">Abrir Economía →</button>
      </div>
      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-label">Liquidez Propia</div>
          <div class="kpi-val text-green">${fmtEur(totalLiquidity)}</div>
          <small class="text-muted">Openbank + BBVA</small>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Deuda Préstamos</div>
          <div class="kpi-val text-red">${fmtEur(totalDebt)}</div>
          <small class="text-muted">Cuota: 757,05 €/mes</small>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Compras Aplazadas</div>
          <div class="kpi-val text-gold">${fmtEur(totalInstallments)}/m</div>
          <small class="text-muted">4 activas (0% mayoría)</small>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Peso Actual</div>
          <div class="kpi-val">${state.profile.weight} kg</div>
          <small class="text-green">-2,4 kg desde oct.</small>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">⚡ Accesos Rápidos</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-gold" onclick="openAddFoodModal()">+ Añadir Comida</button>
        <button class="btn" onclick="openApplePayModal()">💳 Registrar Gasto</button>
        <button class="btn" onclick="switchTab('agenda')">📅 Ver Cuadrante 7/7</button>
        <button class="btn" onclick="goMore('garaje')">🚗 Garaje / Tesla LFP</button>
      </div>
    </div>
  `;
}

function viewDieta() {
  const m = getTodayMacros();
  const rows = state.dailyLog.items.map((item, idx) => {
    const f = state.foods.find(x => x.id === item.foodId);
    if (!f) return '';
    return `
      <div class="list-row">
        <div>
          <strong>${f.name}</strong>
          <div class="text-muted" style="font-size:0.78rem;">x${item.qty} · ${Math.round(f.kcal * item.qty)} kcal · P:${Math.round(f.p * item.qty)}g C:${Math.round(f.c * item.qty)}g G:${Math.round(f.g * item.qty)}g</div>
        </div>
        <button class="btn btn-sm" onclick="removeLogItem(${idx})">✕</button>
      </div>
    `;
  }).join('');

  return `
    <div class="card card-gold">
      <div class="card-header">
        <span class="card-title">🥗 Registro Diario de Macros</span>
        <button class="btn btn-gold btn-sm" onclick="openAddFoodModal()">+ Alimento</button>
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);text-align:center;">
        <div class="kpi-box"><div class="kpi-label">Kcal</div><div class="kpi-val text-gold">${m.kcal}</div></div>
        <div class="kpi-box"><div class="kpi-label">Prot</div><div class="kpi-val">${m.p}g</div></div>
        <div class="kpi-box"><div class="kpi-label">Carb</div><div class="kpi-val">${m.c}g</div></div>
        <div class="kpi-box"><div class="kpi-label">Gras</div><div class="kpi-val">${m.g}g</div></div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">🍽️ Comidas de Hoy</span>
        <button class="btn btn-sm" onclick="openNewCatalogFoodModal()">+ Crear Alimento</button>
      </div>
      ${rows || '<p class="text-muted">No hay alimentos registrados hoy.</p>'}
    </div>
  `;
}

function viewEntreno() {
  const cards = state.workouts.map(w => `
    <div class="card">
      <div class="card-header">
        <span class="card-title">💪 ${w.day}</span>
      </div>
      ${w.exercises.map(ex => `
        <div class="list-row">
          <div>
            <strong>${ex.name}</strong>
            <div class="text-muted" style="font-size:0.78rem;">${ex.sets} · Carga: <span class="text-gold">${ex.weight}</span></div>
          </div>
          <button class="btn btn-sm" onclick="startRestTimer(${ex.rest})">⏱ ${ex.rest}s</button>
        </div>
      `).join('')}
    </div>
  `).join('');

  return `
    <div class="card card-gold" id="timer-banner">
      <div class="card-header" style="margin-bottom:0;">
        <span class="card-title">⏱ Temporizador de Descanso</span>
        <strong id="timer-display" class="text-gold" style="font-size:1.2rem;">Listo</strong>
      </div>
    </div>
    ${cards}
  `;
}

function viewAgenda() {
  const now = new Date();
  const targetDate = new Date(now.getFullYear(), now.getMonth() + calendarOffsetMonths, 1);
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const monthName = targetDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase();

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Lunes = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  let cells = ['L','M','X','J','V','S','D'].map(d => `<div class="cal-head">${d}</div>`).join('');
  for (let i = 0; i < firstWeekday; i++) cells += `<div></div>`;

  let workCount = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const st = getShiftStatus(ds);
    if (st === 'work') workCount++;
    const isToday = ds === todayStr ? 'today' : '';
    cells += `
      <div class="cal-day ${st} ${isToday}" onclick="toggleShiftDay('${ds}')">
        <span>${d}</span>
        <small>${st === 'work' ? 'TRAB' : 'LIB'}</small>
      </div>
    `;
  }

  return `
    <div class="card card-gold">
      <div class="card-header">
        <button class="btn btn-sm" onclick="changeMonth(-1)">◀</button>
        <span class="card-title">🚓 Cuadrante 7/7 · ${monthName}</span>
        <button class="btn btn-sm" onclick="changeMonth(1)">▶</button>
      </div>
      <div class="cal-grid">${cells}</div>
      <div style="display:flex;justify-content:space-between;margin-top:12px;font-size:0.78rem;">
        <span class="text-gold">■ Servicio: ${workCount} días</span>
        <span class="text-green">■ Libre: ${daysInMonth - workCount} días</span>
        <span class="text-muted">Toca un día para alternar</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">⚙️ Configurar Inicio Ciclo 7/7</span>
      </div>
      <div class="form-group">
        <label>Primer día de tu bloque de 7 días trabajados:</label>
        <input type="date" class="form-control" value="${state.shiftConfig.cycleStart}" onchange="updateCycleStart(this.value)" />
      </div>
    </div>
  `;
}

function viewMas() {
  const tabs = [
    { id: 'economia', label: '💰 Economía' },
    { id: 'compras', label: '🛒 Compras' },
    { id: 'evolucion', label: '📈 Evolución' },
    { id: 'garaje', label: '🚗 Garaje' },
    { id: 'ajustes', label: '⚙️ Ajustes' }
  ];

  const pills = tabs.map(t => `
    <button class="pill-tab ${currentMoreSubtab === t.id ? 'active' : ''}" onclick="setMoreSubtab('${t.id}')">${t.label}</button>
  `).join('');

  let body = '';
  if (currentMoreSubtab === 'economia') body = subviewEconomia();
  else if (currentMoreSubtab === 'compras') body = subviewCompras();
  else if (currentMoreSubtab === 'evolucion') body = subviewEvolucion();
  else if (currentMoreSubtab === 'garaje') body = subviewGaraje();
  else if (currentMoreSubtab === 'ajustes') body = subviewAjustes();

  return `<div class="subnav-pills">${pills}</div>${body}`;
}

function subviewEconomia() {
  const eco = state.economy;
  const totalCash = eco.accounts.filter(a => a.type !== 'Inversión' && a.type !== 'Conjunta').reduce((s, a) => s + a.balance, 0);
  const totalLoans = eco.loans.reduce((s, l) => s + l.pending, 0);
  const totalLoansQuota = eco.loans.reduce((s, l) => s + l.quota, 0);
  const totalInstQuota = eco.installments.reduce((s, i) => s + i.quota, 0);
  const totalInstPending = eco.installments.reduce((s, i) => s + i.pending, 0);

  return `
    <div class="card card-gold">
      <div class="card-header">
        <span class="card-title">🏦 Patrimonio y Liquidez Real</span>
        <button class="btn btn-gold btn-sm" onclick="openApplePayModal()">+ Gasto / Apple Pay</button>
      </div>
      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Liquidez Propia</div><div class="kpi-val text-green">${fmtEur(totalCash)}</div></div>
        <div class="kpi-box"><div class="kpi-label">Deuda Préstamos</div><div class="kpi-val text-red">${fmtEur(totalLoans)}</div></div>
      </div>
      <div style="margin-top:10px;">
        ${eco.accounts.map(a => `
          <div class="list-row">
            <div><strong>${a.name}</strong><div class="text-muted" style="font-size:0.75rem;">${a.type}</div></div>
            <strong class="${a.balance >= 500 ? 'text-green' : ''}">${fmtEur(a.balance)}</strong>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">📉 Préstamos Activos BBVA</span>
        <span class="badge badge-red">${fmtEur(totalLoansQuota)}/mes</span>
      </div>
      ${eco.loans.map(l => `
        <div class="list-row">
          <div>
            <strong>${l.name}</strong>
            <div class="text-muted" style="font-size:0.76rem;">TIN ${l.tin}% · Fin: ${l.end} · Pendiente: ${fmtEur(l.pending)}</div>
          </div>
          <strong>${fmtEur(l.quota)}</strong>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">🧾 Compras Aplazadas (${fmtEur(totalInstQuota)}/mes)</span>
        <span class="badge badge-amber">Pend: ${fmtEur(totalInstPending)}</span>
      </div>
      ${eco.installments.map(i => `
        <div class="list-row">
          <div>
            <strong>${i.item}</strong> <span class="text-muted" style="font-size:0.75rem;">(${i.entity})</span>
            <div class="text-muted" style="font-size:0.75rem;">Quedan ${i.remaining} cuotas · Fin: <span class="text-gold">${i.end}</span> · ${i.tin}</div>
          </div>
          <div style="text-align:right;">
            <strong>${fmtEur(i.quota)}</strong>
            <div class="text-muted" style="font-size:0.72rem;">${fmtEur(i.pending)}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">🧮 Renta 2026 & Calculadora Bruto/Neto</span>
        <span class="badge badge-green">IRPF Base ${eco.income2026.irpfBase}%</span>
      </div>
      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-label">Bruto Ayto. 2026</div><div class="kpi-val">${fmtEur(eco.income2026.brutoAyto)}</div><small class="text-muted">Incl. ${fmtEur(eco.income2026.horasExtras)} H.Ext</small></div>
        <div class="kpi-box"><div class="kpi-label">Neto Total (Ayto+INSS)</div><div class="kpi-val text-green">${fmtEur(eco.income2026.netoAyto + eco.income2026.netoINSS)}</div><small class="text-muted">INSS exento IRPF</small></div>
      </div>
      <div class="form-group" style="margin-top:12px;">
        <label>Simular Nómina Bruta (€) → Neto estimado (20,37% IRPF + 6,45% SS):</label>
        <input type="number" class="form-control" placeholder="Ej: 3200" oninput="calcBrutoNeto(this.value)" />
        <div id="bn-result" class="text-gold" style="margin-top:6px;font-weight:700;font-size:0.88rem;"></div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">📲 Últimos Gastos / Atajo Apple Pay</span>
      </div>
      <p class="text-muted" style="font-size:0.75rem;margin-bottom:8px;">URL Atajo iOS: <code>?applepay=1&importe=X&comercio=Y</code></p>
      ${eco.applePayExpenses.slice(0, 6).map(e => `
        <div class="list-row">
          <div><strong>${e.merchant}</strong> <span class="text-muted" style="font-size:0.75rem;">(${e.date})</span></div>
          <strong class="text-red">-${fmtEur(e.amount)}</strong>
        </div>
      `).join('')}
    </div>
  `;
}

function subviewCompras() {
  return `
    <div class="card card-gold">
      <div class="card-header">
        <span class="card-title">🛒 Lista de Compra Mercadona / Casa</span>
        <button class="btn btn-gold btn-sm" onclick="addShoppingItem()">+ Añadir</button>
      </div>
      ${state.shopping.map((s, idx) => `
        <div class="list-row" onclick="toggleShopping(${idx})" style="cursor:pointer;">
          <div style="${s.done ? 'text-decoration:line-through;opacity:0.5;' : ''}">
            <strong>${s.done ? '✅' : '⬜'} ${s.name}</strong>
            <div class="text-muted" style="font-size:0.75rem;">${s.cat}</div>
          </div>
          <button class="btn btn-sm" onclick="event.stopPropagation();deleteShopping(${idx})">🗑</button>
        </div>
      `).join('')}
    </div>
  `;
}

function subviewEvolucion() {
  return `
    <div class="card card-gold">
      <div class="card-header">
        <span class="card-title">⚖️ Evolución Corporal (1,89 m)</span>
        <button class="btn btn-gold btn-sm" onclick="logNewWeight()">+ Registrar Peso</button>
      </div>
      ${state.weightHistory.slice().reverse().map(w => `
        <div class="list-row">
          <span>${w.date}</span>
          <strong class="text-gold">${w.kg} kg</strong>
        </div>
      `).join('')}
    </div>
  `;
}

function subviewGaraje() {
  return state.garage.map(g => `
    <div class="card card-gold">
      <div class="card-header">
        <span class="card-title">🚘 ${g.name}</span>
        <span class="badge badge-gold">${g.plate}</span>
      </div>
      <p style="font-size:0.85rem;margin-bottom:8px;">${g.notes}</p>
      <div class="text-muted" style="font-size:0.78rem;">Próximo control: <strong>${g.nextCheck}</strong></div>
    </div>
  `).join('');
}

function subviewAjustes() {
  return `
    <div class="card">
      <div class="card-header"><span class="card-title">⚙️ Objetivos Nutricionales</span></div>
      <div class="form-group"><label>Calorías diarias (kcal)</label><input type="number" class="form-control" value="${state.profile.kcalTarget}" onchange="updateProfile('kcalTarget', this.value)" /></div>
      <div class="form-group"><label>Proteína diaria (g)</label><input type="number" class="form-control" value="${state.profile.proteinTarget}" onchange="updateProfile('proteinTarget', this.value)" /></div>
      <button class="btn btn-block" style="margin-top:10px;border-color:var(--red);color:var(--red);" onclick="resetAllData()">Restaurar valores de fábrica v5</button>
    </div>
  `;
}

// Actions
function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  render();
}

function goMore(subtab) {
  currentMoreSubtab = subtab;
  switchTab('mas');
}

function setMoreSubtab(subtab) {
  currentMoreSubtab = subtab;
  render();
}

function changeMonth(delta) {
  calendarOffsetMonths += delta;
  render();
}

function toggleShiftDay(ds) {
  const cur = getShiftStatus(ds);
  state.shiftConfig.overrides[ds] = cur === 'work' ? 'off' : 'work';
  saveState();
  render();
}

function updateCycleStart(val) {
  if (val) {
    state.shiftConfig.cycleStart = val;
    state.shiftConfig.overrides = {};
    saveState();
    render();
  }
}

function openModal(html) {
  const bd = document.getElementById('modal-backdrop');
  const box = document.getElementById('modal-box');
  box.innerHTML = html;
  bd.classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') closeModal();
});

function openAddFoodModal() {
  const opts = state.foods.map(f => `<option value="${f.id}">${f.name} (${f.kcal} kcal)</option>`).join('');
  openModal(`
    <div class="card-header"><span class="card-title">➕ Añadir Alimento a Hoy</span><button class="btn btn-sm" onclick="closeModal()">✕</button></div>
    <div class="form-group"><label>Alimento</label><select id="sel-food" class="form-control">${opts}</select></div>
    <div class="form-group"><label>Raciones / Multiplicador</label><input id="sel-qty" type="number" step="0.5" value="1" class="form-control" /></div>
    <button class="btn btn-gold btn-block" onclick="confirmAddFood()">Guardar en Dieta</button>
  `);
}

function confirmAddFood() {
  const foodId = document.getElementById('sel-food').value;
  const qty = parseFloat(document.getElementById('sel-qty').value) || 1;
  state.dailyLog.items.push({ foodId, qty });
  saveState();
  closeModal();
  render();
}

function removeLogItem(idx) {
  state.dailyLog.items.splice(idx, 1);
  saveState();
  render();
}

function openNewCatalogFoodModal() {
  openModal(`
    <div class="card-header"><span class="card-title">🆕 Nuevo Alimento en Catálogo</span><button class="btn btn-sm" onclick="closeModal()">✕</button></div>
    <div class="form-group"><label>Nombre y ración</label><input id="nf-name" class="form-control" placeholder="Ej: Yogur proteico Mercadona (120g)" /></div>
    <div class="kpi-grid">
      <div class="form-group"><label>Kcal</label><input id="nf-kcal" type="number" class="form-control" /></div>
      <div class="form-group"><label>Proteína (g)</label><input id="nf-p" type="number" step="0.1" class="form-control" /></div>
      <div class="form-group"><label>Carbos (g)</label><input id="nf-c" type="number" step="0.1" class="form-control" /></div>
      <div class="form-group"><label>Grasas (g)</label><input id="nf-g" type="number" step="0.1" class="form-control" /></div>
    </div>
    <button class="btn btn-gold btn-block" onclick="saveNewCatalogFood()">Crear Alimento</button>
  `);
}

function saveNewCatalogFood() {
  const name = document.getElementById('nf-name').value.trim();
  if (!name) return;
  state.foods.push({
    id: 'f_' + Date.now(),
    name,
    kcal: Number(document.getElementById('nf-kcal').value) || 0,
    p: Number(document.getElementById('nf-p').value) || 0,
    c: Number(document.getElementById('nf-c').value) || 0,
    g: Number(document.getElementById('nf-g').value) || 0
  });
  saveState();
  closeModal();
  render();
}

function openApplePayModal() {
  openModal(`
    <div class="card-header"><span class="card-title">💳 Registrar Gasto Rápido</span><button class="btn btn-sm" onclick="closeModal()">✕</button></div>
    <div class="form-group"><label>Comercio / Concepto</label><input id="ap-merch" class="form-control" placeholder="Ej: Mercadona / Gasolinera" /></div>
    <div class="form-group"><label>Importe (€)</label><input id="ap-amt" type="number" step="0.01" class="form-control" placeholder="25.50" /></div>
    <button class="btn btn-gold btn-block" onclick="confirmExpense()">Descontar de BBVA</button>
  `);
}

function confirmExpense() {
  const merchant = document.getElementById('ap-merch').value.trim() || 'Gasto tarjeta';
  const amount = parseFloat(document.getElementById('ap-amt').value);
  if (!amount || amount <= 0) return;
  state.economy.applePayExpenses.unshift({
    id: 'ap_' + Date.now(),
    date: new Date().toISOString().slice(0, 10),
    merchant,
    amount,
    cat: 'General'
  });
  const bbva = state.economy.accounts.find(a => a.id === 'a2');
  if (bbva) bbva.balance = Math.max(0, +(bbva.balance - amount).toFixed(2));
  saveState();
  closeModal();
  render();
}

function calcBrutoNeto(val) {
  const bruto = parseFloat(val);
  const res = document.getElementById('bn-result');
  if (!bruto || bruto <= 0) { res.textContent = ''; return; }
  const irpf = bruto * (state.economy.income2026.irpfBase / 100);
  const ss = bruto * 0.0645;
  const neto = bruto - irpf - ss;
  res.textContent = `Neto estimado: ${fmtEur(neto)} (IRPF: -${fmtEur(irpf)} | SS: -${fmtEur(ss)})`;
}

function startRestTimer(sec) {
  clearInterval(restTimerInterval);
  let left = sec;
  const disp = document.getElementById('timer-display');
  if (disp) disp.textContent = left + 's';
  restTimerInterval = setInterval(() => {
    left--;
    if (disp) disp.textContent = left > 0 ? left + 's' : '¡A darle!';
    if (left <= 0) clearInterval(restTimerInterval);
  }, 1000);
}

function addShoppingItem() {
  const name = prompt('Producto a añadir:');
  if (name && name.trim()) {
    state.shopping.unshift({ id: 's_' + Date.now(), name: name.trim(), cat: 'Mercadona', done: false });
    saveState();
    render();
  }
}

function toggleShopping(idx) {
  state.shopping[idx].done = !state.shopping[idx].done;
  saveState();
  render();
}

function deleteShopping(idx) {
  state.shopping.splice(idx, 1);
  saveState();
  render();
}

function logNewWeight() {
  const val = prompt('Nuevo peso (kg):', state.profile.weight);
  const kg = parseFloat(val);
  if (kg && kg > 40) {
    state.profile.weight = kg;
    state.weightHistory.push({ date: new Date().toISOString().slice(0, 10), kg });
    saveState();
    render();
  }
}

function updateProfile(key, val) {
  state.profile[key] = Number(val);
  saveState();
}

function resetAllData() {
  if (confirm('¿Seguro que quieres restaurar todos los datos por defecto de GaByFiT v5?')) {
    localStorage.removeItem(STORAGE_KEY);
    state = structuredClone(DEFAULT_STATE);
    render();
  }
}

// Init
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

checkApplePayShortcut();
render();
