export type CatalogCategory =
  | 'Todas'
  | 'Finanzas'
  | 'Inversiones'
  | 'Movimiento de Dinero'
  | 'Prevención de Lavado (PLA/FT)'
  | 'Educación y Estrategia'
  | 'Otras Consultas Financieras';

export interface CatalogItem {
  id: string;
  code: string;
  title: string;
  category: Exclude<CatalogCategory, 'Todas'>;
  summary: string;
  description: string;
  image: string;
  referenceFee: string;
  turnaround: string;
  modality: string;
  deliverables: string[];
  featuredMetric: string;
}

export const WHATSAPP_NUMBER = '5491155829477';
export const WHATSAPP_DISPLAY = '+54-91155829477';
export const INSTAGRAM_HANDLE = 'all_finance2026';
export const INSTAGRAM_URL = 'https://www.instagram.com/all_finance2026/';
export const ADDRESS_TEXT = 'Avenida del Libertador 7208, Núñez, CABA';
export const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Avenida+del+Libertador+7208+CABA+Argentina';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const CATEGORIES: CatalogCategory[] = [
  'Todas',
  'Finanzas',
  'Inversiones',
  'Movimiento de Dinero',
  'Prevención de Lavado (PLA/FT)',
  'Educación y Estrategia',
  'Otras Consultas Financieras',
];

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'fin-corp-01',
    code: 'AF-FIN-01',
    title: 'Estructuración de Finanzas Corporativas',
    category: 'Finanzas',
    summary:
      'Diagnóstico integral de flujo de caja, estructura de deuda y capital de trabajo para PyMEs y empresas en expansión.',
    description:
      'Ordenamos el tablero financiero de tu empresa con proyecciones a 12 y 24 meses, optimización impositiva legítima y renegociación de pasivos bancarios o bursátiles.',
    image: '/src/assets/images/catalog_corporate_finance_1795130489719.jpg',
    referenceFee: 'Desde USD 650 / proyecto',
    turnaround: '7 a 10 días hábiles',
    modality: 'Presencial CABA / Remoto',
    deliverables: [
      'Tablero de Cash Flow proyectado a 12 meses',
      'Análisis de ratios de liquidez y solvencia',
      'Plan de reestructuración de pasivos y líneas',
    ],
    featuredMetric: '-18% costo financiero promedio',
  },
  {
    id: 'inv-cartera-02',
    code: 'AF-INV-02',
    title: 'Gestión de Carteras de Inversión',
    category: 'Inversiones',
    summary:
      'Portafolios diversificados en renta fija, obligaciones negociables, CEDEARs y bonos soberanos según perfil de riesgo.',
    description:
      'Diseño y rebalanceo trimestral de carteras individuales y corporativas orientadas a preservación de capital en moneda dura y rendimiento real positivo.',
    image: '/src/assets/images/catalog_investments_1795130490347.jpg',
    referenceFee: 'Gestión 0,8% – 1,2% anual',
    turnaround: 'Apertura en 48 hs',
    modality: 'Mesa de Inversiones',
    deliverables: [
      'Perfilado de inversor y matriz de riesgo',
      'Asignación estratégica en USD y ARS ajustado',
      'Reporte mensual de rendimiento atribuido',
    ],
    featuredMetric: '+9,4% TNA objetivo en USD',
  },
  {
    id: 'mov-tesoreria-03',
    code: 'AF-MOV-03',
    title: 'Tesorería y Movimiento de Capitales',
    category: 'Movimiento de Dinero',
    summary:
      'Coordinación de liquidez diaria, pagos a proveedores del exterior, comercio exterior y operatoria cambiaria regulada.',
    description:
      'Optimizamos los circuitos de entrada y salida de fondos dentro del marco normativo vigente (BCRA / CNV), reduciendo costos de transferencia y tiempos de acreditación.',
    image: '/src/assets/images/catalog_treasury_transfers_1795130489767.jpg',
    referenceFee: 'Consultar arancel operativo',
    turnaround: 'Ejecución en el día',
    modality: 'Mesa Corporativa',
    deliverables: [
      'Circuito optimizado de pagos y cobranzas',
      'Operatoria MEP / CCL / Comercio Exterior',
      'Conciliación bancaria y trazabilidad de giros',
    ],
    featuredMetric: 'Acreditación T+0 / T+1',
  },
  {
    id: 'pla-compliance-04',
    code: 'AF-PLA-04',
    title: 'Prevención de Lavado de Activos (PLA/FT) y Compliance UIF',
    category: 'Prevención de Lavado (PLA/FT)',
    summary:
      'Auditoría preventiva, certificación de origen de fondos, matrices de riesgo KYC/KYB y manuales exigidos por UIF y BCRA.',
    description:
      'Acompañamos a sujetos obligados, inmobiliarias, fintechs, escribanías y empresas en el cumplimiento estricto de la normativa antilavado vigente, protegiendo la continuidad operativa.',
    image: '/src/assets/images/catalog_compliance_aml_1795130490361.jpg',
    referenceFee: 'Desde USD 850 / auditoría',
    turnaround: '5 a 12 días hábiles',
    modality: 'Auditoría Presencial / Remota',
    deliverables: [
      'Manual de Prevención de Lavado (PLA/FT) actualizado',
      'Matriz de riesgo de clientes y operaciones (KYC/KYB)',
      'Dossier de justificación y origen lícito de fondos',
    ],
    featuredMetric: '100% alineado Res. UIF vigentes',
  },
  {
    id: 'inv-realestate-05',
    code: 'AF-INV-05',
    title: 'Fideicomisos y Real Estate Financiero',
    category: 'Inversiones',
    summary:
      'Evaluación de proyectos inmobiliarios en CABA, estructuración de fideicomisos al costo y análisis de TIR proyectada.',
    description:
      'Analizamos la viabilidad financiera y legal de desarrollos en corredor norte (Núñez, Belgrano, Vicente López) comparando flujo de obra contra alternativas bursátiles.',
    image: '/src/assets/images/hero_allfinance_office_1795130490304.jpg',
    referenceFee: 'Honorario por estructuración',
    turnaround: '10 días hábiles',
    modality: 'Reunión en Av. Libertador 7208',
    deliverables: [
      'Modelo de TIR, VAN y sensibilidad de costos',
      'Revisión fiduciaria y garantías de cumplimiento',
      'Cronograma de desembolsos indexados',
    ],
    featuredMetric: 'TIR histórica 11,5% – 14,2% USD',
  },
  {
    id: 'fin-valuacion-06',
    code: 'AF-FIN-06',
    title: 'Valuación de Empresas y M&A',
    category: 'Finanzas',
    summary:
      'Informes técnicos de valor por flujos descontados (DCF) y múltiplos comparables para compra, venta o ingreso de socios.',
    description:
      'Determinamos el valor económico real de compañías en marcha con documentación respaldatoria para rondas de inversión, divisiones societarias o fusiones.',
    image: '/src/assets/images/catalog_corporate_finance_1795130489719.jpg',
    referenceFee: 'Desde USD 1.400',
    turnaround: '15 días hábiles',
    modality: 'Confidencial / NDA firmado',
    deliverables: [
      'Modelo financiero auditado (DCF y múltiplos)',
      'Memorándum ejecutivo de valuación',
      'Soporte en mesa de negociación',
    ],
    featuredMetric: '+35 transacciones asesoradas',
  },
  {
    id: 'mov-cobertura-07',
    code: 'AF-MOV-07',
    title: 'Cobertura Cambiaria y Derivados (ROFEX / Dólar Linked)',
    category: 'Movimiento de Dinero',
    summary:
      'Estrategias de cobertura ante volatilidad del tipo de cambio para importadores, exportadores y contratos en pesos.',
    description:
      'Diseñamos coberturas con futuros de dólar (Matba Rofex), letras y bonos dólar linked para fijar márgenes comerciales sin inmovilizar capital de trabajo.',
    image: '/src/assets/images/catalog_treasury_transfers_1795130489767.jpg',
    referenceFee: 'Comisión estándar de mercado',
    turnaround: 'Implementación en 24 hs',
    modality: 'Mesa de Dinero',
    deliverables: [
      'Cálculo de exposición cambiaria neta',
      'Estrategia de futuros y garantías integradas',
      'Seguimiento diario de márgenes',
    ],
    featuredMetric: 'Cobertura hasta 12 meses',
  },
  {
    id: 'pla-origen-08',
    code: 'AF-PLA-08',
    title: 'Certificación y Trazabilidad de Origen de Fondos',
    category: 'Prevención de Lavado (PLA/FT)',
    summary:
      'Armado integral de legajo patrimonial y documental para bancos, ALyCs, escribanías y operaciones registrables.',
    description:
      'Preparamos el expediente técnico contable y financiero que acredita la trazabilidad lícita de fondos ante requerimientos bancarios o de organismos de control.',
    image: '/src/assets/images/catalog_compliance_aml_1795130490361.jpg',
    referenceFee: 'Desde USD 420 / legajo',
    turnaround: '72 horas hábiles',
    modality: 'Presencial / Digital',
    deliverables: [
      'Legajo integral de respaldo patrimonial',
      'Cuadro de evolución patrimonial y flujo',
      'Coordinación directa con escribano / oficial de cumplimiento',
    ],
    featuredMetric: 'Aprobación bancaria ágil',
  },
  {
    id: 'edu-mentoria-09',
    code: 'AF-EDU-09',
    title: 'Programa Ejecutivo de Finanzas e Inversiones',
    category: 'Educación y Estrategia',
    summary:
      'Capacitación práctica 1 a 1 o in-company sobre lectura de balances, instrumentos bursátiles y control de riesgos.',
    description:
      'Sesiones personalizadas para directores, emprendedores e inversores particulares que desean tomar decisiones informadas sobre su patrimonio y flujo de dinero.',
    image: '/src/assets/images/catalog_investments_1795130490347.jpg',
    referenceFee: 'USD 290 / ciclo 4 sesiones',
    turnaround: 'Inicio semanal',
    modality: 'Av. Libertador 7208 / Zoom',
    deliverables: [
      '4 sesiones prácticas de 90 minutos',
      'Plantillas de control patrimonial y flujo',
      'Revisión real de cartera o balance propio',
    ],
    featuredMetric: '4 módulos intensivos',
  },
  {
    id: 'otr-medida-10',
    code: 'AF-OTR-10',
    title: 'Ayuda Financiera a Medida (Otras Consultas)',
    category: 'Otras Consultas Financieras',
    summary:
      '¿Necesitás asistencia con un tema financiero puntual fuera del catálogo estándar? Evaluamos casos especiales de forma confidencial.',
    description:
      'Atendemos inquietudes financieras diversas: planificación de sucesiones patrimoniales, acuerdos societarios, financiamiento de proyectos, gestión ante bancos o consultas sobre activos digitales regulados.',
    image: '/src/assets/images/hero_allfinance_office_1795130490304.jpg',
    referenceFee: 'Primera evaluación sin cargo',
    turnaround: 'Respuesta en 24 hs',
    modality: 'Presencial / WhatsApp / Chat IA',
    deliverables: [
      'Evaluación inicial del caso particular',
      'Hoja de ruta con alternativas legales y financieras',
      'Derivación con especialista senior de Allfinance',
    ],
    featuredMetric: 'Atención personalizada 1 a 1',
  },
  {
    id: 'otr-personales-11',
    code: 'AF-OTR-11',
    title: 'Ordenamiento de Finanzas Personales y Refinanciación',
    category: 'Otras Consultas Financieras',
    summary:
      'Estrategia práctica para reestructurar deudas, consolidar tarjetas o préstamos y armar un plan de ahorro familiar.',
    description:
      'Analizamos tus ingresos, pasivos y tasas vigentes para reducir la carga financiera mensual, negociar mejores condiciones y recuperar capacidad de ahorro en moneda dura.',
    image: '/src/assets/images/catalog_corporate_finance_1795130489719.jpg',
    referenceFee: 'Desde USD 180 / diagnóstico',
    turnaround: '3 a 5 días hábiles',
    modality: 'Presencial CABA / Online',
    deliverables: [
      'Mapa completo de deudas, tasas y vencimientos',
      'Plan de consolidación y prioridad de pagos',
      'Presupuesto mensual y fondo de reserva',
    ],
    featuredMetric: 'Plan ejecutable en 5 días',
  },
  {
    id: 'otr-freelancers-12',
    code: 'AF-OTR-12',
    title: 'Finanzas para Freelancers y Exportación de Servicios',
    category: 'Otras Consultas Financieras',
    summary:
      'Guía integral para profesionales independientes, desarrolladores y agencias que cobran honorarios del exterior.',
    description:
      'Ordenamos tu circuito de cobro internacional conforme al régimen vigente, optimización fiscal legítima y canalización de excedentes hacia instrumentos de inversión.',
    image: '/src/assets/images/catalog_treasury_transfers_1795130489767.jpg',
    referenceFee: 'Desde USD 240 / puesta en marcha',
    turnaround: '48 a 72 hs',
    modality: '100% Online o Av. Libertador 7208',
    deliverables: [
      'Circuito de cobro e ingreso formal de divisas',
      'Esquema coordinado de facturación y respaldo',
      'Estrategia de ahorro e inversión mensual',
    ],
    featuredMetric: 'Enfoque práctico y regulado',
  },
];

export type RiskProfile = 'Conservador' | 'Balanceado' | 'Crecimiento';

export interface PerformancePoint {
  quarter: string;
  conservador: number;
  balanceado: number;
  crecimiento: number;
  inflacionUsd: number;
}

export const PERFORMANCE_DATA: PerformancePoint[] = [
  { quarter: 'T1 2024', conservador: 100.0, balanceado: 100.0, crecimiento: 100.0, inflacionUsd: 100.0 },
  { quarter: 'T2 2024', conservador: 101.6, balanceado: 102.8, crecimiento: 104.5, inflacionUsd: 100.8 },
  { quarter: 'T3 2024', conservador: 103.3, balanceado: 105.7, crecimiento: 108.9, inflacionUsd: 101.5 },
  { quarter: 'T4 2024', conservador: 105.1, balanceado: 108.9, crecimiento: 113.8, inflacionUsd: 102.2 },
  { quarter: 'T1 2025', conservador: 107.0, balanceado: 112.1, crecimiento: 117.2, inflacionUsd: 102.9 },
  { quarter: 'T2 2025', conservador: 108.8, balanceado: 115.6, crecimiento: 122.6, inflacionUsd: 103.6 },
  { quarter: 'T3 2025', conservador: 110.7, balanceado: 119.2, crecimiento: 127.4, inflacionUsd: 104.2 },
  { quarter: 'T4 2025', conservador: 112.8, balanceado: 123.1, crecimiento: 133.5, inflacionUsd: 104.9 },
  { quarter: 'T1 2026', conservador: 114.9, balanceado: 127.0, crecimiento: 139.2, inflacionUsd: 105.6 },
  { quarter: 'T2 2026', conservador: 117.1, balanceado: 131.2, crecimiento: 145.8, inflacionUsd: 106.2 },
];

export const ALLOCATION_BY_PROFILE: Record<
  RiskProfile,
  {
    annualRate: number;
    volatility: string;
    description: string;
    segments: { label: string; pct: number; color: string }[];
  }
> = {
  Conservador: {
    annualRate: 6.4,
    volatility: 'Baja (2,8% anual)',
    description: 'Prioridad en liquidez inmediata, preservación en USD y renta fija corporativa de grado de inversión.',
    segments: [
      { label: 'Letras del Tesoro / Money Market USD', pct: 45, color: '#0F172A' },
      { label: 'Obligaciones Negociables AAA', pct: 35, color: '#047857' },
      { label: 'Liquidez Operativa T+0', pct: 20, color: '#64748B' },
    ],
  },
  Balanceado: {
    annualRate: 9.8,
    volatility: 'Moderada (6,4% anual)',
    description: 'Equilibrio entre cupones periódicos en dólares, renta variable global (CEDEARs) y fideicomisos.',
    segments: [
      { label: 'Renta Fija Corporativa y Soberana', pct: 40, color: '#0F172A' },
      { label: 'Renta Variable Global (Indices / CEDEARs)', pct: 35, color: '#047857' },
      { label: 'Real Estate / Fideicomisos', pct: 15, color: '#B45309' },
      { label: 'Liquidez Estratégica', pct: 10, color: '#64748B' },
    ],
  },
  Crecimiento: {
    annualRate: 13.6,
    volatility: 'Media-Alta (11,2% anual)',
    description: 'Horizonte de mediano y largo plazo enfocado en apreciación de capital y activos productivos.',
    segments: [
      { label: 'Equities Globales & Tecnología', pct: 50, color: '#047857' },
      { label: 'Bonos High Yield / Corporativos', pct: 25, color: '#0F172A' },
      { label: 'Proyectos Privados y Real Estate', pct: 20, color: '#B45309' },
      { label: 'Reserva Táctica', pct: 5, color: '#64748B' },
    ],
  },
};

export interface TimelineStage {
  step: string;
  title: string;
  duration: string;
  summary: string;
  details: string[];
}

export const TIMELINE_STAGES: TimelineStage[] = [
  {
    step: '01',
    title: 'Diagnóstico y Relevamiento',
    duration: 'Día 1',
    summary: 'Reunión inicial presencial en Av. del Libertador 7208 o videollamada para definir objetivos y horizonte.',
    details: [
      'Análisis de situación patrimonial o flujo corporativo actual',
      'Definición de moneda objetivo, liquidez y restricciones',
      'Asignación de asesor financiero titular',
    ],
  },
  {
    step: '02',
    title: 'Compliance y Debida Diligencia (PLA/FT)',
    duration: 'Días 2 – 3',
    summary: 'Validación KYC/KYB y documentación de origen lícito de fondos conforme normativa UIF y BCRA.',
    details: [
      'Verificación documental ágil y confidencial',
      'Matriz de riesgo normativo y perfil de inversor',
      'Habilitación de cuentas comitentes o circuitos bancarios',
    ],
  },
  {
    step: '03',
    title: 'Estructuración de Estrategia',
    duration: 'Días 4 – 5',
    summary: 'Presentación de propuesta técnica con proyección de flujos, cobertura cambiaria y costos transparentes.',
    details: [
      'Comparativa de escenarios conservador, base y optimista',
      'Detalle de comisiones y tributación aplicable',
      'Aprobación formal por parte del cliente o directorio',
    ],
  },
  {
    step: '04',
    title: 'Ejecución y Movimiento de Capital',
    duration: 'Días 6 – 7',
    summary: 'Implementación operativa en mercados regulados, transferencias y suscripción de instrumentos.',
    details: [
      'Ejecución en mesa operativa con precios institucionales',
      'Confirmación de boletos y comprobantes de transferencia',
      'Custodia segregada a nombre del titular',
    ],
  },
  {
    step: '05',
    title: 'Monitoreo y Reporte Continuo',
    duration: 'Mensual / Trimestral',
    summary: 'Seguimiento permanente de rendimientos, vencimientos de cupones y actualización normativa.',
    details: [
      'Informe ejecutivo mensual con métricas en tiempo real',
      'Rebalanceo automático ante desvíos de mercado',
      'Atención directa por WhatsApp con mesa de asesores',
    ],
  },
];

export interface VideoChapter {
  id: string;
  title: string;
  durationLabel: string;
  durationSec: number;
  category: string;
  summary: string;
  keyPoints: string[];
  accentColor: string;
}

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'vid-01',
    title: '01. Panorama de Inversiones y Tasas 2026',
    durationLabel: '01:20',
    durationSec: 24,
    category: 'Inversiones',
    summary:
      'Cómo estructurar liquidez corporativa y ahorro personal combinando obligaciones negociables, letras y cobertura global.',
    keyPoints: [
      'Curva de rendimiento corporativo vs. inflación en USD',
      'Criterios de diversificación por emisor y sector',
      'Rebalanceo disciplinado cada 90 días',
    ],
    accentColor: '#047857',
  },
  {
    id: 'vid-02',
    title: '02. Circuitos Ágiles de Tesorería y Movimiento de Dinero',
    durationLabel: '01:05',
    durationSec: 20,
    category: 'Movimiento de Dinero',
    summary:
      'Optimización de pagos internacionales, operatoria cambiaria MEP/CCL y reducción de costos de inmovilización.',
    keyPoints: [
      'Liquidación T+0 y planificación de vencimientos',
      'Cobertura cambiaria con futuros Matba Rofex',
      'Trazabilidad completa para auditoría contable',
    ],
    accentColor: '#0F172A',
  },
  {
    id: 'vid-03',
    title: '03. Prevención de Lavado (PLA/FT) y Origen de Fondos',
    durationLabel: '01:15',
    durationSec: 22,
    category: 'Prevención de Lavado (PLA/FT)',
    summary:
      'Buenas prácticas para acreditar origen lícito de fondos, matrices de riesgo UIF y blindaje operativo ante bancos.',
    keyPoints: [
      'Armado preventivo de legajos patrimoniales KYC/KYB',
      'Respaldo documental en operaciones inmobiliarias y societarias',
      'Cumplimiento normativo UIF y BCRA sin fricciones',
    ],
    accentColor: '#B45309',
  },
];

export const TRANSIT_POINTS = [
  {
    id: 'sede',
    name: 'Allfinance — Sede Central',
    detail: 'Av. del Libertador 7208, Piso Ejecutivo · Núñez, CABA',
    distance: 'Punto de encuentro',
    x: 280,
    y: 165,
  },
  {
    id: 'nunez',
    name: 'Estación Núñez (FF.CC. Mitre)',
    detail: 'Ramal Tigre — 4 cuadras por Av. Congreso / Manuela Pedraza',
    distance: '4 min a pie',
    x: 135,
    y: 195,
  },
  {
    id: 'udaondo',
    name: 'Corredor Av. Udaondo & Lugones',
    detail: 'Acceso directo desde Zona Norte y Autopista Illia',
    distance: '3 min en auto',
    x: 410,
    y: 90,
  },
  {
    id: 'cabildo',
    name: 'Metrobus Av. Cabildo & Congreso',
    detail: 'Líneas 29, 59, 60, 130, 152 y Subte D (Congreso de Tucumán)',
    distance: '8 min a pie',
    x: 85,
    y: 255,
  },
];

export const GALLERY_PHOTOS = [
  {
    src: '/src/assets/images/hero_allfinance_office_1795130490304.jpg',
    title: 'Directorio y Sala de Asesoría',
    caption: 'Atención personalizada en Av. del Libertador 7208, CABA',
  },
  {
    src: '/src/assets/images/catalog_investments_1795130490347.jpg',
    title: 'Estrategia de Inversiones',
    caption: 'Reportes trimestrales y asignación global de activos',
  },
  {
    src: '/src/assets/images/catalog_treasury_transfers_1795130489767.jpg',
    title: 'Tesorería Corporativa',
    caption: 'Gestión de liquidez y operatoria cambiaria regulada',
  },
  {
    src: '/src/assets/images/catalog_compliance_aml_1795130490361.jpg',
    title: 'Compliance y PLA/FT',
    caption: 'Auditoría preventiva UIF y certificación de origen de fondos',
  },
];

