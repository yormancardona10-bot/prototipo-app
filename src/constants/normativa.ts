// Constantes normativas del SG-SST colombiano (espejo de ../prototipo/src/lib/normativa.ts).
// Fuentes: Resolución 0312 de 2019 y Guía Técnica Colombiana GTC-45.

import type {
  CategoriaPeligro,
  EstadoCelda,
  EstadoEstandar,
  EstadoRequisito,
  FasePhva,
  Mes,
  Rol,
  TipoControl,
} from '@/types/sst';

export interface OpcionNivel {
  valor: number;
  etiqueta: string;
  descripcion: string;
}

/** Niveles de deficiencia de la GTC-45. */
export const NIVELES_DEFICIENCIA: readonly OpcionNivel[] = [
  {
    valor: 10,
    etiqueta: 'Muy alta',
    descripcion: 'Se detectan peligros que pueden generar consecuencias muy significativas y las medidas preventivas existentes son nulas o ineficaces.',
  },
  {
    valor: 6,
    etiqueta: 'Alta',
    descripcion: 'Se detecta algún factor de riesgo significativo y la eficacia del conjunto de medidas preventivas existentes es reducida.',
  },
  {
    valor: 2,
    etiqueta: 'Media',
    descripcion: 'Se detectan factores de riesgo significativos que no comprometen la seguridad global y las medidas preventivas son parciales.',
  },
  {
    valor: 0,
    etiqueta: 'Baja',
    descripcion: 'No se detecta peligro significativo o las medidas preventivas existentes controlan el riesgo de forma eficaz.',
  },
];

/** Niveles de exposición de la GTC-45. */
export const NIVELES_EXPOSICION: readonly OpcionNivel[] = [
  { valor: 4, etiqueta: 'Continua', descripcion: 'La exposición se presenta durante toda la jornada laboral.' },
  { valor: 3, etiqueta: 'Frecuente', descripcion: 'La exposición se presenta varias veces en la jornada laboral.' },
  { valor: 2, etiqueta: 'Ocasional', descripcion: 'La exposición se presenta alguna vez en la jornada laboral.' },
  { valor: 1, etiqueta: 'Esporádica', descripcion: 'La exposición se presenta de forma irregular o eventual.' },
];

/** Niveles de consecuencia de la GTC-45. */
export const NIVELES_CONSECUENCIA: readonly OpcionNivel[] = [
  { valor: 100, etiqueta: 'Mortal o catastrófico', descripcion: 'Muerte o consecuencias graves irreparables.' },
  { valor: 60, etiqueta: 'Grave', descripcion: 'Lesión o enfermedad grave con incapacidad permanente.' },
  { valor: 25, etiqueta: 'Moderada', descripcion: 'Lesión o enfermedad con incapacidad temporal.' },
  { valor: 10, etiqueta: 'Leve', descripcion: 'Lesión o enfermedad leve sin incapacidad.' },
];

export type NivelRiesgoId = 'I' | 'II' | 'III' | 'IV';

export interface NivelRiesgo {
  id: NivelRiesgoId;
  desde: number;
  hasta: number;
  aceptabilidad: 'No aceptable' | 'Aceptable';
  calificacion: string;
  accion: string;
  plazo: string;
  color: 'critico' | 'alto' | 'medio' | 'seguro';
}

/** Rangos de aceptabilidad de la GTC-45. */
export const NIVELES_RIESGO: readonly NivelRiesgo[] = [
  {
    id: 'I',
    desde: 600,
    hasta: 4000,
    aceptabilidad: 'No aceptable',
    calificacion: 'Situación crítica',
    accion: 'No iniciar la actividad hasta controlar el riesgo. Intervenir de inmediato.',
    plazo: 'Inmediato (0–24 horas)',
    color: 'critico',
  },
  {
    id: 'II',
    desde: 150,
    hasta: 599,
    aceptabilidad: 'No aceptable',
    calificacion: 'Corrección urgente',
    accion: 'Corregir el riesgo y adoptar medidas de control específicas antes de continuar.',
    plazo: 'Corto plazo (≤ 30 días)',
    color: 'alto',
  },
  {
    id: 'III',
    desde: 40,
    hasta: 149,
    aceptabilidad: 'Aceptable',
    calificacion: 'Aceptable con control específico',
    accion: 'Mejorar el control existente y verificar periódicamente su eficacia.',
    plazo: 'Mediano plazo (≤ 90 días)',
    color: 'medio',
  },
  {
    id: 'IV',
    desde: 0,
    hasta: 39,
    aceptabilidad: 'Aceptable',
    calificacion: 'Aceptable',
    accion: 'Mantener los controles existentes y verificar su eficacia.',
    plazo: 'Seguimiento periódico',
    color: 'seguro',
  },
];

/** Escala de color de la matriz de probabilidad. */
export type NivelProbabilidad = 'bajo' | 'medio' | 'alto' | 'muy-alto';

export const ESCALA_PROBABILIDAD: Record<
  NivelProbabilidad,
  { etiqueta: string; descripcion: string; clase: string }
> = {
  bajo: { etiqueta: 'Bajo', descripcion: 'Probabilidad baja', clase: 'bajo' },
  medio: { etiqueta: 'Medio', descripcion: 'Probabilidad media', clase: 'medio' },
  alto: { etiqueta: 'Alto', descripcion: 'Probabilidad alta', clase: 'alto' },
  'muy-alto': { etiqueta: 'Muy alto', descripcion: 'Probabilidad muy alta', clase: 'muy-alto' },
};

/** Pesos de referencia del ciclo PHVA (25 / 60 / 5 / 10). */
export const FASES_PHVA: readonly {
  id: FasePhva;
  nombre: string;
  peso: number;
  descripcion: string;
  color: string;
}[] = [
  {
    id: 'planear',
    nombre: 'Planear',
    peso: 25,
    descripcion: 'Diagnóstico, planificación y recursos del SG-SST.',
    color: 'info',
  },
  {
    id: 'hacer',
    nombre: 'Hacer',
    peso: 60,
    descripcion: 'Implementación de las medidas y actividades planificadas.',
    color: 'acento',
  },
  {
    id: 'verificar',
    nombre: 'Verificar',
    peso: 5,
    descripcion: 'Medición, auditoría y revisión de resultados.',
    color: 'aviso',
  },
  {
    id: 'actuar',
    nombre: 'Actuar',
    peso: 10,
    descripcion: 'Acciones de mejora y corrección.',
    color: 'seguro',
  },
];

/** Jerarquía de controles, de mayor a menor efectividad. */
export const JERARQUIA_CONTROLES: readonly {
  tipo: TipoControl;
  nombre: string;
  descripcion: string;
}[] = [
  { tipo: 'eliminacion', nombre: 'Eliminación', descripcion: 'Suprimir el peligro o la tarea que lo genera.' },
  { tipo: 'sustitucion', nombre: 'Sustitución', descripcion: 'Reemplazar el agente o el proceso por uno de menor riesgo.' },
  { tipo: 'ingenieria', nombre: 'Controles de ingeniería', descripcion: 'Aislar o confinar el riesgo mediante diseño, ventilación o guardas.' },
  { tipo: 'administrativo', nombre: 'Controles administrativos', descripcion: 'Procedimientos, señalización, capacitación y rotación.' },
  { tipo: 'epp', nombre: 'Elementos de protección personal', descripcion: 'Barrera individual; última línea de defensa y la menos eficaz.' },
];

export const NOMBRE_CATEGORIA_PELIGRO: Record<CategoriaPeligro, string> = {
  fisico: 'Físico',
  quimico: 'Químico',
  biologico: 'Biológico',
  ergonomico: 'Ergonómico',
  psicosocial: 'Psicosocial',
  mecanico: 'Mecánico',
  electrico: 'Eléctrico',
  locativo: 'Locativo',
  publico: 'Público',
  transito: 'Tránsito',
};

export const NOMBRE_TIPO_CONTROL: Record<TipoControl, string> = {
  eliminacion: 'Eliminación',
  sustitucion: 'Sustitución',
  ingenieria: 'Control de ingeniería',
  administrativo: 'Control administrativo',
  epp: 'EPP',
};

export const MESES: readonly { id: Mes; nombre: string; corto: string }[] = [
  { id: 'ene', nombre: 'Enero', corto: 'Ene' },
  { id: 'feb', nombre: 'Febrero', corto: 'Feb' },
  { id: 'mar', nombre: 'Marzo', corto: 'Mar' },
  { id: 'abr', nombre: 'Abril', corto: 'Abr' },
  { id: 'may', nombre: 'Mayo', corto: 'May' },
  { id: 'jun', nombre: 'Junio', corto: 'Jun' },
  { id: 'jul', nombre: 'Julio', corto: 'Jul' },
  { id: 'ago', nombre: 'Agosto', corto: 'Ago' },
  { id: 'sep', nombre: 'Septiembre', corto: 'Sep' },
  { id: 'oct', nombre: 'Octubre', corto: 'Oct' },
  { id: 'nov', nombre: 'Noviembre', corto: 'Nov' },
  { id: 'dic', nombre: 'Diciembre', corto: 'Dic' },
];

export const ETIQUETA_ESTADO_REQUISITO: Record<EstadoRequisito, string> = {
  cumple: 'Cumple',
  'no-cumple': 'No cumple',
  'no-aplica': 'No aplica',
};

export const ETIQUETA_ESTADO_ESTANDAR: Record<EstadoEstandar, string> = {
  cumple: 'Cumple',
  'no-cumple': 'No cumple',
  'no-aplica': 'No aplica',
};

export const ETIQUETA_ESTADO_CELDA: Record<EstadoCelda, string> = {
  vacio: 'Vacío',
  planeado: 'Planeado',
  ejecutado: 'Ejecutado',
  atrasado: 'Atrasado',
};

/** Orden del ciclo de estados de una celda del cronograma. */
export const CICLO_ESTADO_CELDA: readonly EstadoCelda[] = ['vacio', 'planeado', 'ejecutado', 'atrasado'];

export interface RolInfo {
  id: Rol;
  nombre: string;
  corto: string;
  descripcion: string;
}

export const ROLES: readonly RolInfo[] = [
  {
    id: 'coordinador',
    nombre: 'Coordinador SST',
    corto: 'Coordinador',
    descripcion: 'Edición completa de requisitos, estándares, cronograma y catálogos.',
  },
  {
    id: 'gerente',
    nombre: 'Gerente de Planta',
    corto: 'Gerente',
    descripcion: 'Enfoque estratégico; edita únicamente el cronograma anual.',
  },
  {
    id: 'auditor',
    nombre: 'Auditor ARL',
    corto: 'Auditor',
    descripcion: 'Consulta de evidencias y cumplimiento en modo solo lectura.',
  },
];

/** Umbrales del semáforo de la Resolución 0312. */
export const UMBRAL_CRITICO = 60;
export const UMBRAL_ACEPTABLE = 85;

/** Factor de conversión de los índices de accidentalidad. */
export const FACTOR_INDICADORES = 240000;

/** Nodos operativos críticos N-01 a N-08 (espejo de la navegación web). */
export const NODOS_OPERATIVOS: readonly {
  id: string;
  codigo: string;       // N-01, N-02, etc.
  nombre: string;
  icono: string;        // Nombre del icono Lucide
  descripcion: string;
  rutaWeb: string;      // Ruta en la app web para referencia
  color: string;        // Color de acento
}[] = [
  {
    id: 'panel',
    codigo: 'N-01',
    nombre: 'Panel de mando',
    icono: 'LayoutDashboard',
    descripcion: 'Indicadores, alertas y estado del SG-SST.',
    rutaWeb: '/app',
    color: '#22C55E',
  },
  {
    id: 'gemelo',
    codigo: 'N-02',
    nombre: 'Gemelo Digital 3D',
    icono: 'Box',
    descripcion: 'Planta 3D, modo térmico, What-If y pines ARL.',
    rutaWeb: '/app/gemelo',
    color: '#2DD4BF',
  },
  {
    id: 'procesos',
    codigo: 'N-03',
    nombre: 'Procesos y matriz legal',
    icono: 'Network',
    descripcion: 'Cascada proceso, actividad y tarea con requisitos legales.',
    rutaWeb: '/app/procesos',
    color: '#F59E0B',
  },
  {
    id: 'gtc45',
    codigo: 'N-04',
    nombre: 'Laboratorio GTC-45',
    icono: 'FlaskConical',
    descripcion: 'Simulación de probabilidad, riesgo y controles.',
    rutaWeb: '/app/gtc45',
    color: '#EF4444',
  },
  {
    id: 'phva',
    codigo: 'N-05',
    nombre: 'Autoevaluación 0312',
    icono: 'Radar',
    descripcion: 'Estándares mínimos por ciclo PHVA e informe ejecutivo.',
    rutaWeb: '/app/autoevaluacion',
    color: '#38BDF8',
  },
  {
    id: 'cronograma',
    codigo: 'N-06',
    nombre: 'Cronograma anual',
    icono: 'CalendarRange',
    descripcion: 'Matriz de doce meses con borrador y guardado.',
    rutaWeb: '/app/cronograma',
    color: '#A3E635',
  },
  {
    id: 'indicadores',
    codigo: 'N-07',
    nombre: 'Indicadores SST',
    icono: 'ChartLine',
    descripcion: 'Frecuencia, severidad, ausentismo y cumplimiento.',
    rutaWeb: '/app/indicadores',
    color: '#60A5FA',
  },
  {
    id: 'catalogos',
    codigo: 'N-08',
    nombre: 'Catálogos maestros',
    icono: 'Database',
    descripcion: 'Datos maestros con integridad referencial.',
    rutaWeb: '/app/catalogos',
    color: '#F472B6',
  },
];