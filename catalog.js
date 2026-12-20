// ============================================================================
// GaByFiT v3 - Catálogo Clínico de Ejercicios + Productos Mercadona & Hiperber
// ============================================================================

const EXERCISE_LIBRARY = {
  // --- DÍA 1 (LUNES): PIERNA DOMINANTE CUÁDRICEPS + CORE ---
  prensa_piernas: {
    id: 'prensa_piernas',
    name: 'Prensa de piernas inclinada',
    group: 'Pierna',
    restSec: 90,
    safeNote: 'Seguro para hombro y bíceps: apoya la espalda completa y sujeta las asas inferiores sin tirar con los brazos.',
    cues: [
      'Coloca los pies a la anchura de hombros en el centro de la plataforma.',
      'Baja controlado en 3 segundos hasta 90° de flexión de rodilla sin despegar el lumbar.',
      'Empuja con talones y mediopié sin bloquear del todo las rodillas arriba.'
    ],
    animType: 'squat'
  },
  hack_squat: {
    id: 'hack_squat',
    name: 'Sentadilla Hack / V-Squat guiada',
    group: 'Pierna',
    restSec: 120,
    safeNote: 'Al ir apoyado en respaldo, elimina la carga axial y la rotación externa forzada del hombro de la barra libre.',
    cues: [
      'Pega bien espalda y cabeza al respaldo acolchado.',
      'Desciende profundo manteniendo rodillas alineadas con la punta del pie.',
      'Sube explosivo exhalando arriba.'
    ],
    animType: 'squat'
  },
  ext_cuadriceps: {
    id: 'ext_cuadriceps',
    name: 'Extensión de cuádriceps en máquina',
    group: 'Pierna',
    restSec: 60,
    safeNote: 'Aislamiento puro de cuádriceps sin compromiso de tren superior.',
    cues: [
      'Alinea el eje de la máquina con tu rodilla.',
      'Sube hasta extensión completa y aguanta 1 segundo apretando el muslo.',
      'Baja controlado sin que choquen las placas.'
    ],
    animType: 'hinge'
  },
  gemelo_prensa: {
    id: 'gemelo_prensa',
    name: 'Elevación de gemelos en prensa / sentado',
    group: 'Pierna',
    restSec: 60,
    safeNote: 'Evita la máquina de gemelo de pie si las hombreras presionan sobre el supraespinoso izquierdo.',
    cues: [
      'Apoya solo la puntera del pie y deja bajar el talón 2 segundos para estirar.',
      'Sube al máximo recorrido y mantén 1 segundo arriba.'
    ],
    animType: 'calf'
  },
  crunch_polea: {
    id: 'crunch_polea',
    name: 'Encogimiento abdominal en polea alta',
    group: 'Core',
    restSec: 60,
    safeNote: 'Mantén la cuerda pegada a la frente/sienes con los codos cerrados; no tires con los bíceps.',
    cues: [
      'De rodillas frente a la polea, fija la cadera sin llevar el glúteo atrás.',
      'Enrolla la columna llevando las costillas hacia el pubis y suelta el aire.'
    ],
    animType: 'core'
  },

  // --- DÍA 2 (MARTES): EMPUJE SEGURO (PECHO + DELTOIDES + TRÍCEPS SIN ESTRÉS HOMBRO/BÍCEPS) ---
  press_convergente: {
    id: 'press_convergente',
    name: 'Press pecho en máquina convergente (agarre neutro)',
    group: 'Pecho',
    restSec: 90,
    safeNote: 'El agarre neutro (palmas enfrentadas) y los codos a 45° protegen el tendón del supraespinoso.',
    cues: [
      'Ajusta el asiento para que las asas queden a la altura media-baja del pecho.',
      'Retrae escápulas y mantén los codos por debajo de la línea de los hombros.',
      'Empuja convergiendo sin perder el apoyo escapular.'
    ],
    animType: 'press'
  },
  press_inclinado_maquina: {
    id: 'press_inclinado_maquina',
    name: 'Press inclinado guiado (recorrido controlado)',
    group: 'Pecho',
    restSec: 90,
    safeNote: 'Detén la bajada cuando el codo quede paralelo al torso; no bajes en exceso para no estirar la cápsula anterior.',
    cues: [
      'Usa inclinación moderada (30°).',
      'Controla la fase excéntrica en 2-3 segundos y empuja firme.'
    ],
    animType: 'press'
  },
  contractora_corta: {
    id: 'contractora_corta',
    name: 'Contractora pec-deck (rango medio protegido)',
    group: 'Pecho',
    restSec: 60,
    safeNote: 'Ajusta los brazos de la máquina un punto hacia delante para no abrir más allá de la línea del torso.',
    cues: [
      'Mantén una ligera flexión de codo fija durante todo el movimiento.',
      'Junta los brazos delante del esternón apretando 1 segundo.'
    ],
    animType: 'fly'
  },
  elev_lateral_polea: {
    id: 'elev_lateral_polea',
    name: 'Elevación lateral en polea baja (plano escapular)',
    group: 'Hombro',
    restSec: 60,
    safeNote: 'Eleva 30° por delante del plano frontal y llega solo hasta 80° (ligeramente bajo la horizontal) para evitar pinzamiento subacromial.',
    cues: [
      'Polea a la altura de la muñeca, pasa el cable por delante o detrás del cuerpo.',
      'Sube liderando con el codo ligeramente flexionado sin encoger el trapecio.'
    ],
    animType: 'raise'
  },
  ext_triceps_polea: {
    id: 'ext_triceps_polea',
    name: 'Extensión de tríceps en polea con cuerda',
    group: 'Tríceps',
    restSec: 60,
    safeNote: 'Excelente ejercicio para descargar el bíceps por inhibición recíproca sin estresar el hombro.',
    cues: [
      'Codos pegados a los costados sin adelantarse.',
      'Extiende abajo abriendo ligeramente las puntas de la cuerda.'
    ],
    animType: 'pushdown'
  },

  // --- DÍA 3 (JUEVES): CADENA POSTERIOR (FEMORAL + GLÚTEO + CORE) ---
  femoral_sentado: {
    id: 'femoral_sentado',
    name: 'Curl femoral sentado en máquina',
    group: 'Pierna',
    restSec: 90,
    safeNote: 'Permite máximo estímulo en isquiosurales sin tener que sujetar barras pesadas con los brazos.',
    cues: [
      'Ajusta el rodillo tibial justo por encima del talón y bloquea el soporte de muslos.',
      'Flexiona con potencia y frena la vuelta en 3 segundos.'
    ],
    animType: 'hinge'
  },
  peso_muerto_rumano_maq: {
    id: 'peso_muerto_rumano_maq',
    name: 'Peso muerto rumano con mancuernas (straps)',
    group: 'Pierna',
    restSec: 120,
    safeNote: 'Usa correas (straps) para eliminar la tensión en el tendón distal del bíceps izquierdo.',
    cues: [
      'Rodillas semibloqueadas y espalda neutra.',
      'Lleva la cadera atrás hasta sentir estiramiento en femorales y sube empujando cadera.'
    ],
    animType: 'hinge'
  },
  hip_thrust_maq: {
    id: 'hip_thrust_maq',
    name: 'Hip Thrust en máquina / multipower',
    group: 'Glúteo',
    restSec: 90,
    safeNote: 'Cero carga sobre hombro o codo; ideal para fuerza metabólica y gasto calórico.',
    cues: [
      'Apoya la zona inferior de las escápulas en el banco y pies a anchura de cadera.',
      'Sube hasta alinear rodilla-cadera-hombro apretando glúteo 1 segundo.'
    ],
    animType: 'hinge'
  },
  aductores_maq: {
    id: 'aductores_maq',
    name: 'Aductores en máquina sentado',
    group: 'Pierna',
    restSec: 60,
    safeNote: 'Ejercicio seguro de alto retorno para estabilidad pélvica en carrera y fútbol.',
    cues: [
      'Espalda apoyada y movimiento fluido sin rebotes en apertura.'
    ],
    animType: 'fly'
  },
  plancha_pallof: {
    id: 'plancha_pallof',
    name: 'Press Pallof antirrotación en polea',
    group: 'Core',
    restSec: 60,
    safeNote: 'Trabaja el core profundo y estabiliza la cintura escapular con carga muy baja.',
    cues: [
      'De lado a la polea a altura del esternón, extiende los brazos al frente sin girar el tronco.',
      'Aguanta 2 segundos extendido y vuelve al pecho.'
    ],
    animType: 'core'
  },

  // --- DÍA 4 (VIERNES): TRACCIÓN SEGURA (ESPALDA + HOMBRO POSTERIOR + READAPTACIÓN) ---
  jalon_neutro: {
    id: 'jalon_neutro',
    name: 'Jalón al pecho agarre neutro (triángulo / mag)',
    group: 'Espalda',
    restSec: 90,
    safeNote: 'El agarre neutro reduce drásticamente la tensión en la inserción distal del bíceps frente al agarre supino.',
    cues: [
      'Inicia bajando los hombros (depresión escapular) antes de doblar los codos.',
      'Lleva el agarre hacia la parte alta del pecho sin balancear el tronco.'
    ],
    animType: 'pull'
  },
  remo_gironda_neutro: {
    id: 'remo_gironda_neutro',
    name: 'Remo sentado en polea baja (agarre neutro)',
    group: 'Espalda',
    restSec: 90,
    safeNote: 'Mantén muñecas neutras y tira desde los codos hacia la cadera para activar dorsal sin irritar el codo.',
    cues: [
      'Pecho alto y columna neutra.',
      'Junta escápulas atrás 1 segundo y controla el retorno.'
    ],
    animType: 'pull'
  },
  remo_maquina_apoyo: {
    id: 'remo_maquina_apoyo',
    name: 'Remo en máquina con apoyo al pecho',
    group: 'Espalda',
    restSec: 90,
    safeNote: 'El apoyo pectoral evita fatiga lumbar y permite controlar el recorrido exacto del brazo izquierdo.',
    cues: [
      'Usa agarre paralelo/neutro y evita que el hombro se vaya hacia delante al estirar.'
    ],
    animType: 'pull'
  },
  face_pull: {
    id: 'face_pull',
    name: 'Face Pull en polea alta con cuerda (rotación externa)',
    group: 'Hombro',
    restSec: 60,
    safeNote: 'Ejercicio terapéutico clave para fortalecer infraespinoso y deltoides posterior en tu hombro operado.',
    cues: [
      'Tira de la cuerda hacia la frente separando las manos y rotando pulgares hacia atrás.',
      'Usa peso moderado y técnica estricta.'
    ],
    animType: 'pull'
  },
  curl_martillo_suave: {
    id: 'curl_martillo_suave',
    name: 'Curl martillo en polea con cuerda (readaptación)',
    group: 'Bíceps',
    restSec: 60,
    safeNote: 'Carga ligera (12-15 repes sin dolor > 2/10) en posición neutra para estimular la recuperación del tendón distal.',
    cues: [
      'Codos fijos al costado, sube en 2 segundos y baja muy lento en 3-4 segundos.'
    ],
    animType: 'curl'
  },

  // --- BIBLIOTECA EXTRA PARA AÑADIR / SUSTITUIR ---
  belt_squat: {
    id: 'belt_squat',
    name: 'Belt Squat (Sentadilla con cinturón)',
    group: 'Pierna',
    restSec: 120,
    safeNote: 'El mejor sustituto de sentadilla libre cuando hay lesión de hombro/codo: cero carga en tren superior.',
    cues: ['Engancha el cinturón a la cadera, mantén torso erguido y baja profundo.'],
    animType: 'squat'
  },
  femoral_tumbado: {
    id: 'femoral_tumbado',
    name: 'Curl femoral tumbado en máquina',
    group: 'Pierna',
    restSec: 75,
    safeNote: 'Mantén la pelvis pegada al banco para no arquear lumbar.',
    cues: ['Flexiona talones hacia el glúteo y frena el descenso.'],
    animType: 'hinge'
  },
  pull_over_polea: {
    id: 'pull_over_polea',
    name: 'Pull-over en polea alta con cuerda (codos semiflexionados)',
    group: 'Espalda',
    restSec: 60,
    safeNote: 'Aísla el dorsal ancho sin doblar el codo, protegiendo al 100 % el tendón del bíceps.',
    cues: ['Inicia con los brazos a la altura de la frente (no más arriba) y lleva la cuerda a los muslos.'],
    animType: 'pull'
  },
  press_piso_mancuernas: {
    id: 'press_piso_mancuernas',
    name: 'Floor Press neutro con mancuernas (en suelo)',
    group: 'Pecho',
    restSec: 90,
    safeNote: 'El suelo frena el codo automáticamente evitando hiperextensión del hombro.',
    cues: ['Tumbado en esterilla, baja hasta que los tríceps toquen el suelo y empuja.'],
    animType: 'press'
  },
  fondos_maquina_triceps: {
    id: 'fondos_maquina_triceps',
    name: 'Press de tríceps en máquina sentado',
    group: 'Tríceps',
    restSec: 60,
    safeNote: 'Sustituto seguro de los fondos en paralelas sin estrés en la cápsula anterior del hombro.',
    cues: ['Empuja hacia abajo manteniendo hombros lejos de las orejas.'],
    animType: 'pushdown'
  },
  rotacion_externa_polea: {
    id: 'rotacion_externa_polea',
    name: 'Rotación externa de hombro en polea (manguito)',
    group: 'Hombro',
    restSec: 45,
    safeNote: 'Rehabilitación directa del supraespinoso e infraespinoso izquierdo.',
    cues: ['Coloca una toalla enrollada entre el codo y el costado; rota el antebrazo hacia fuera.'],
    animType: 'raise'
  },
  abdomen_rueda_corta: {
    id: 'abdomen_rueda_corta',
    name: 'Dead Bug / Bicho muerto controlado',
    group: 'Core',
    restSec: 45,
    safeNote: 'Mucho más seguro para tus hombros que la rueda abdominal.',
    cues: ['Zona lumbar pegada al suelo en todo momento mientras extiendes pierna y brazo contrarios.'],
    animType: 'core'
  }
};

// ============================================================================
// CATÁLOGO UNIFICADO MERCADONA & HIPERBER (Valores por 100g / 100ml o Unidad)
// ============================================================================
const PRODUCT_CATALOG = {
  // LÁCTEOS, HUEVOS Y PROTEÍNAS REFRIGERADAS (MERCADONA)
  claras_huevo: {
    id: 'claras_huevo',
    name: 'Claras de huevo pasteurizadas (Mercadona)',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'g',
    packLabel: 'Botella 1 kg (30 claras)',
    price: 2.65,
    per100: { kcal: 50, p: 11.1, c: 0.7, g: 0.2 }
  },
  huevo_campero: {
    id: 'huevo_campero',
    name: 'Huevo fresco tamaño L (Mercadona)',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'ud',
    gramsPerUnit: 60,
    packLabel: 'Docena huevos L',
    price: 2.85,
    per100: { kcal: 143, p: 12.6, c: 0.7, g: 9.5 }
  },
  yogur_proteina_nat: {
    id: 'yogur_proteina_nat',
    name: '+Proteínas Yogur natural / sabores (Mercadona)',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'ud',
    gramsPerUnit: 120,
    packLabel: 'Pack 4x120g',
    price: 1.65,
    per100: { kcal: 53, p: 10.0, c: 3.1, g: 0.2 }
  },
  queso_fresco_batido: {
    id: 'queso_fresco_batido',
    name: 'Queso fresco batido 0% Hacendado',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'g',
    packLabel: 'Tarrina 500 g',
    price: 1.35,
    per100: { kcal: 46, p: 8.0, c: 3.5, g: 0.1 }
  },
  mousse_proteinas: {
    id: 'mousse_proteinas',
    name: '+Proteínas Mousse chocolate/vainilla (Mercadona)',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'ud',
    gramsPerUnit: 200,
    packLabel: 'Vaso 200 g',
    price: 1.45,
    per100: { kcal: 76, p: 10.0, c: 5.5, g: 1.5 }
  },
  queso_cottage: {
    id: 'queso_cottage',
    name: 'Queso Cottage light Hacendado',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'g',
    packLabel: 'Tarrina 200 g',
    price: 1.40,
    per100: { kcal: 99, p: 13.0, c: 2.5, g: 4.0 }
  },
  bebida_soja_0: {
    id: 'bebida_soja_0',
    name: 'Bebida de soja 0% azúcares Hacendado',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'ml',
    packLabel: 'Brik 1 L',
    price: 0.95,
    per100: { kcal: 33, p: 3.1, c: 0.5, g: 1.8 }
  },
  bebida_almendra_0: {
    id: 'bebida_almendra_0',
    name: 'Bebida de almendras sin azúcares Hacendado',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'ml',
    packLabel: 'Brik 1 L',
    price: 1.25,
    per100: { kcal: 15, p: 0.5, c: 0.1, g: 1.3 }
  },
  leche_desnatada: {
    id: 'leche_desnatada',
    name: 'Leche desnatada calcio Hacendado',
    store: 'Mercadona',
    cat: 'Huevos y Lácteos',
    unitType: 'ml',
    packLabel: 'Brik 1 L',
    price: 0.92,
    per100: { kcal: 35, p: 3.4, c: 4.8, g: 0.2 }
  },

  // CARNES Y EMBUTIDOS MAGROS
  pechuga_pollo: {
    id: 'pechuga_pollo',
    name: 'Pechuga de pollo fileteada (Mercadona)',
    store: 'Mercadona',
    cat: 'Carnicería',
    unitType: 'g',
    packLabel: 'Bandeja ~600 g',
    price: 4.50,
    per100: { kcal: 112, p: 22.8, c: 0.0, g: 2.1 }
  },
  solomillo_pavo: {
    id: 'solomillo_pavo',
    name: 'Solomillo / Pechuga de pavo fresca (Mercadona)',
    store: 'Mercadona',
    cat: 'Carnicería',
    unitType: 'g',
    packLabel: 'Bandeja ~500 g',
    price: 4.20,
    per100: { kcal: 107, p: 23.5, c: 0.0, g: 1.2 }
  },
  ternera_magra: {
    id: 'ternera_magra',
    name: 'Filete de ternera magra / Babilla (Hiperber)',
    store: 'Hiperber',
    cat: 'Carnicería',
    unitType: 'g',
    packLabel: 'Bandeja ~400 g',
    price: 5.80,
    per100: { kcal: 135, p: 21.5, c: 0.0, g: 5.2 }
  },
  pechuga_pavo_92: {
    id: 'pechuga_pavo_92',
    name: 'Pechuga de pavo lonchas 92% carne Hacendado',
    store: 'Mercadona',
    cat: 'Charcutería',
    unitType: 'g',
    packLabel: 'Pack 200 g',
    price: 2.35,
    per100: { kcal: 96, p: 19.0, c: 1.5, g: 1.5 }
  },
  lomo_embuchado: {
    id: 'lomo_embuchado',
    name: 'Lomo embuchado lonchas Hacendado',
    store: 'Mercadona',
    cat: 'Charcutería',
    unitType: 'g',
    packLabel: 'Sobre 125 g',
    price: 2.40,
    per100: { kcal: 196, p: 38.0, c: 1.0, g: 4.3 }
  },
  jamon_serrano: {
    id: 'jamon_serrano',
    name: 'Jamón serrano reserva sin corteza Hacendado',
    store: 'Mercadona',
    cat: 'Charcutería',
    unitType: 'g',
    packLabel: 'Sobre 150 g',
    price: 2.95,
    per100: { kcal: 241, p: 31.0, c: 0.5, g: 13.0 }
  },

  // PESCADOS Y CONSERVAS (CLAVE PARA HÍGADO GRASO Y COLESTEROL)
  salmon_fresco: {
    id: 'salmon_fresco',
    name: 'Lomos de salmón sin piel ni espinas (Mercadona)',
    store: 'Mercadona',
    cat: 'Pescadería',
    unitType: 'g',
    packLabel: 'Bandeja 2 lomos (~300g)',
    price: 6.40,
    per100: { kcal: 208, p: 20.4, c: 0.0, g: 13.4 }
  },
  merluza_lomos: {
    id: 'merluza_lomos',
    name: 'Lomos de merluza sin piel congelados Hacendado',
    store: 'Mercadona',
    cat: 'Pescadería',
    unitType: 'g',
    packLabel: 'Bolsa 500 g',
    price: 4.65,
    per100: { kcal: 78, p: 17.2, c: 0.0, g: 0.9 }
  },
  atun_natural: {
    id: 'atun_natural',
    name: 'Atún claro al natural Hacendado (escurrido)',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'ud',
    gramsPerUnit: 56,
    packLabel: 'Pack 6 latas',
    price: 4.55,
    per100: { kcal: 99, p: 23.5, c: 0.0, g: 0.6 }
  },
  salmon_ahumado: {
    id: 'salmon_ahumado',
    name: 'Salmón ahumado en lonchas Hacendado',
    store: 'Mercadona',
    cat: 'Pescadería',
    unitType: 'g',
    packLabel: 'Sobre 100 g',
    price: 3.60,
    per100: { kcal: 185, p: 21.0, c: 0.5, g: 11.0 }
  },
  caballa_aceite_oliva: {
    id: 'caballa_aceite_oliva',
    name: 'Filetes de caballa en aceite de oliva Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'g',
    packLabel: 'Pack 2 latas',
    price: 2.30,
    per100: { kcal: 215, p: 22.0, c: 0.0, g: 14.0 }
  },

  // CEREALES, PANES Y CARBOHIDRATOS COMPLEJOS (BAJO ÍNDICE GLUCÉMICO PARA HbA1c 5.8%)
  copos_avena: {
    id: 'copos_avena',
    name: 'Copos de avena suaves Hacendado',
    store: 'Mercadona',
    cat: 'Desayuno y Pan',
    unitType: 'g',
    packLabel: 'Bolsa 500 g',
    price: 1.05,
    per100: { kcal: 365, p: 13.5, c: 58.7, g: 7.0 }
  },
  pan_100_integral: {
    id: 'pan_100_integral',
    name: 'Pan de molde 100% integral sin azúcares Hacendado',
    store: 'Mercadona',
    cat: 'Desayuno y Pan',
    unitType: 'ud',
    gramsPerUnit: 33,
    packLabel: 'Bolsa 460 g',
    price: 1.25,
    per100: { kcal: 242, p: 10.5, c: 41.0, g: 2.8 }
  },
  crackers_espelta: {
    id: 'crackers_espelta',
    name: 'Crackers de espelta y semillas (Mercadona)',
    store: 'Mercadona',
    cat: 'Desayuno y Pan',
    unitType: 'ud',
    gramsPerUnit: 25,
    packLabel: 'Paquete 200 g',
    price: 1.45,
    per100: { kcal: 412, p: 12.5, c: 56.0, g: 13.5 }
  },
  tostadas_recondo: {
    id: 'tostadas_recondo',
    name: 'Tostadas integrales Recondo / Ortiz (Hiperber)',
    store: 'Hiperber',
    cat: 'Desayuno y Pan',
    unitType: 'ud',
    gramsPerUnit: 11,
    packLabel: 'Paquete 250 g',
    price: 1.75,
    per100: { kcal: 375, p: 11.5, c: 68.0, g: 4.5 }
  },
  thins_integral: {
    id: 'thins_integral',
    name: 'Pan Thins Sottile 100% Integral Dulcesol (Hiperber)',
    store: 'Hiperber',
    cat: 'Desayuno y Pan',
    unitType: 'ud',
    gramsPerUnit: 39,
    packLabel: 'Bolsa 8 uds',
    price: 1.65,
    per100: { kcal: 248, p: 10.2, c: 43.5, g: 2.4 }
  },
  corn_flakes_0: {
    id: 'corn_flakes_0',
    name: 'Corn Flakes 0% azúcares añadidos Hacendado',
    store: 'Mercadona',
    cat: 'Desayuno y Pan',
    unitType: 'g',
    packLabel: 'Caja 500 g',
    price: 1.55,
    per100: { kcal: 368, p: 7.5, c: 81.0, g: 0.9 }
  },
  arroz_basmati_vasito: {
    id: 'arroz_basmati_vasito',
    name: 'Vasito arroz basmati / integral Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'g',
    packLabel: 'Pack 2x125g',
    price: 1.40,
    per100: { kcal: 158, p: 3.4, c: 31.5, g: 1.8 }
  },
  pasta_100_integral: {
    id: 'pasta_100_integral',
    name: 'Pasta 100% integral (hélices/macarrones) Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'g',
    packLabel: 'Paquete 500 g',
    price: 1.15,
    per100: { kcal: 348, p: 13.0, c: 65.0, g: 2.5 }
  },
  patata_asada: {
    id: 'patata_asada',
    name: 'Patata especial horno / microondas (Mercadona)',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Malla 2 kg',
    price: 2.75,
    per100: { kcal: 77, p: 2.0, c: 17.0, g: 0.1 }
  },
  boniato: {
    id: 'boniato',
    name: 'Boniato / Batata fresca (Mercadona)',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Granel 1 kg',
    price: 1.95,
    per100: { kcal: 86, p: 1.6, c: 20.1, g: 0.1 }
  },
  quinoa_vasito: {
    id: 'quinoa_vasito',
    name: 'Vasito quinoa blanca y roja Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'g',
    packLabel: 'Pack 2x125g',
    price: 1.85,
    per100: { kcal: 162, p: 5.2, c: 24.5, g: 4.2 }
  },

  // VERDURAS, FRUTAS Y GRASAS SALUDABLES
  brocoli: {
    id: 'brocoli',
    name: 'Brócoli fresco / floretes Hacendado',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Pieza ~450 g',
    price: 1.35,
    per100: { kcal: 34, p: 2.8, c: 4.0, g: 0.4 }
  },
  esparragos_verdes: {
    id: 'esparragos_verdes',
    name: 'Espárragos verdes manojo (Mercadona)',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Manojo 300 g',
    price: 2.45,
    per100: { kcal: 20, p: 2.2, c: 1.9, g: 0.2 }
  },
  ensalada_mezclum: {
    id: 'ensalada_mezclum',
    name: 'Bolsa ensalada brotes tiernos / mezclum Hacendado',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Bolsa 175 g',
    price: 1.15,
    per100: { kcal: 18, p: 1.4, c: 2.1, g: 0.3 }
  },
  gazpacho_tradicional: {
    id: 'gazpacho_tradicional',
    name: 'Gazpacho tradicional refrigerado Hacendado',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'ml',
    packLabel: 'Botella 1 L',
    price: 1.85,
    per100: { kcal: 44, p: 0.8, c: 4.1, g: 2.6 }
  },
  crema_verduras: {
    id: 'crema_verduras',
    name: 'Crema de verduras / calabacín Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'ml',
    packLabel: 'Brik 500 ml',
    price: 1.40,
    per100: { kcal: 36, p: 0.9, c: 4.2, g: 1.6 }
  },
  arandanos_frescos: {
    id: 'arandanos_frescos',
    name: 'Arándanos frescos tarrina (Mercadona)',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Tarrina 250 g',
    price: 2.50,
    per100: { kcal: 57, p: 0.7, c: 12.0, g: 0.3 }
  },
  kiwi_verde: {
    id: 'kiwi_verde',
    name: 'Kiwi verde / amarillo (Mercadona)',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'ud',
    gramsPerUnit: 85,
    packLabel: 'Bandeja 1 kg',
    price: 2.80,
    per100: { kcal: 61, p: 1.1, c: 11.5, g: 0.5 }
  },
  pina_natural: {
    id: 'pina_natural',
    name: 'Piña natural cortada en su jugo Hacendado',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Tarrina 350 g',
    price: 2.25,
    per100: { kcal: 50, p: 0.5, c: 12.0, g: 0.1 }
  },
  aove: {
    id: 'aove',
    name: 'Aceite de Oliva Virgen Extra Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'ml',
    packLabel: 'Botella 1 L',
    price: 7.90,
    per100: { kcal: 884, p: 0.0, c: 0.0, g: 100.0 }
  },
  nueces_naturales: {
    id: 'nueces_naturales',
    name: 'Nueces naturales peladas Hacendado',
    store: 'Mercadona',
    cat: 'Despensa',
    unitType: 'g',
    packLabel: 'Bolsa 200 g',
    price: 2.45,
    per100: { kcal: 654, p: 15.2, c: 7.0, g: 65.2 }
  },
  aguacate: {
    id: 'aguacate',
    name: 'Aguacate Hass maduro (Mercadona)',
    store: 'Mercadona',
    cat: 'Fruta y Verdura',
    unitType: 'g',
    packLabel: 'Malla 500 g',
    price: 2.35,
    per100: { kcal: 160, p: 2.0, c: 1.8, g: 14.7 }
  },
  whey_prozis: {
    id: 'whey_prozis',
    name: '100% Real Whey Protein (Prozis)',
    store: 'Prozis',
    cat: 'Suplementación',
    unitType: 'g',
    packLabel: 'Bolsa 1 kg',
    price: 24.99,
    per100: { kcal: 382, p: 76.0, c: 6.5, g: 5.2 }
  }
};