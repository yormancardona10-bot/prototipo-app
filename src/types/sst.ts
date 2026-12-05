// Contrato de datos del repositorio local de SISGESST Mobile.
// Espejo exacto de ../prototipo/src/data/types.ts para garantizar el mismo idioma.

/** Roles de demostración. No existe autenticación ni sesión de servidor. */
export type Rol = 'coordinador' | 'gerente' | 'auditor';

/** Ciclo PHVA usado por la Resolución 0312 de 2019. */
export type FasePhva = 'planear' | 'hacer' | 'verificar' | 'actuar';

/** Estado de un requisito legal evaluado por la empresa. */
export type EstadoRequisito = 'cumple' | 'no-cumple' | 'no-aplica';

/** Estado de un estándar mínimo evaluado por la empresa. */
export type EstadoEstandar = 'cumple' | 'no-cumple' | 'no-aplica';

/** Estado de una celda del cronograma anual. */
export type EstadoCelda = 'vacio' | 'planeado' | 'ejecutado' | 'atrasado';

/** Meses del cronograma, en orden calendario. */
export type Mes =
  | 'ene' | 'feb' | 'mar' | 'abr' | 'may' | 'jun'
  | 'jul' | 'ago' | 'sep' | 'oct' | 'nov' | 'dic';

/** Jerarquía de controles de la GTC-45, de mayor a menor efectividad. */
export type TipoControl = 'eliminacion' | 'sustitucion' | 'ingenieria' | 'administrativo' | 'epp';

/** Categorías de peligro alineadas con la GTC-45. */
export type CategoriaPeligro =
  | 'fisico' | 'quimico' | 'biologico' | 'ergonomico' | 'psicosocial'
  | 'mecanico' | 'electrico' | 'locativo' | 'publico' | 'transito';

/** Tamaño de empresa según la clasificación colombiana de trabajo. */
export type TamanoEmpresa = 'micro' | 'pequena' | 'mediana' | 'grande';

/** Identificadores de los catálogos maestros. */
export type CatalogoId =
  | 'estandares' | 'subestandares' | 'items' | 'ciclos' | 'resoluciones'
  | 'requisitos-legales' | 'categorias-peligro' | 'unidades' | 'peligros'
  | 'medidas' | 'frecuencias' | 'tipos-indicador';

export interface Empresa {
  id: string;
  nombre: string;
  nit: string;
  ciudad: string;
  sector: string;
  tamano: TamanoEmpresa;
  trabajadores: number;
  actividadEconomica: string;
  responsableSst: string;
}

export interface Proceso {
  id: string;
  empresaId: string;
  nombre: string;
  responsable: string;
  tipo: 'estrategico' | 'misional' | 'apoyo';
}

export interface Actividad {
  id: string;
  procesoId: string;
  nombre: string;
}

export interface Tarea {
  id: string;
  actividadId: string;
  nombre: string;
  descripcion: string;
  frecuencia: string;
}

export interface Peligro {
  id: string;
  tareaId: string;
  categoria: CategoriaPeligro;
  descripcion: string;
  fuente: string;
  efectos: string;
  /** Nivel de deficiencia GTC-45. */
  nd: number;
  /** Nivel de exposición GTC-45. */
  ne: number;
  /** Nivel de consecuencia GTC-45. */
  nc: number;
}

export interface Control {
  id: string;
  peligroId: string;
  tipo: TipoControl;
  descripcion: string;
}

export interface Requisito {
  id: string;
  codigo: string;
  norma: string;
  articulo: string;
  descripcion: string;
  categoria: string;
}

/** Pivote empresa ↔ requisito legal. */
export interface RequisitoEmpresa {
  id: string;
  empresaId: string;
  requisitoId: string;
  estado: EstadoRequisito;
}

export interface Estandar {
  id: string;
  fase: FasePhva;
  codigo: string;
  nombre: string;
  descripcion: string;
  /** Peso en puntos sobre 100. La suma de los 21 estándares es 100. */
  peso: number;
  referencia: string;
}

/** Pivote empresa ↔ estándar mínimo. */
export interface EvaluacionEstandar {
  id: string;
  empresaId: string;
  estandarId: string;
  estado: EstadoEstandar;
}

export interface FilaCronograma {
  id: string;
  empresaId: string;
  procesoId: string;
  actividadId: string;
  nombre: string;
  meses: Record<Mes, EstadoCelda>;
}

export interface RegistroMensual {
  id: string;
  empresaId: string;
  anio: number;
  mes: Mes;
  accidentes: number;
  diasPerdidos: number;
  horasHombre: number;
  diasAusencia: number;
  diasProgramados: number;
}

export interface CatalogoItem {
  id: string;
  catalogo: CatalogoId;
  nombre: string;
  descripcion: string;
  activo: boolean;
}

export type SeveridadPin = 'alta' | 'media' | 'baja';
export type ZonaPlantaId =
  | 'maquinaria'
  | 'quimico'
  | 'ensamble'
  | 'subestacion'
  | 'ergonomica'
  | 'corte'
  | 'bodega';

/** Orígenes disponibles para la simulación volumétrica de peligro físico. */
export type OrigenRadioPeligroId = 'caldera' | 'subestacion';

export interface ConfiguracionRadioPeligro3D {
  origen: OrigenRadioPeligroId;
  radio: number;
}

export interface PinInspeccion3D {
  id: string;
  empresaId: string;
  zonaId: ZonaPlantaId;
  titulo: string;
  observacion: string;
  severidad: SeveridadPin;
  posicion: [number, number, number];
  autorRol: Rol;
  fecha: string;
}

/** Estado raíz persistido. La versión permite migrar o descartar datos. */
export interface EstadoSisgesst {
  version: 1;
  rol: Rol;
  empresaActivaId: string;
  empresas: Empresa[];
  procesos: Proceso[];
  actividades: Actividad[];
  tareas: Tarea[];
  peligros: Peligro[];
  controles: Control[];
  requisitos: Requisito[];
  requisitosEmpresa: RequisitoEmpresa[];
  estandares: Estandar[];
  evaluaciones: EvaluacionEstandar[];
  cronograma: FilaCronograma[];
  registrosMensuales: RegistroMensual[];
  catalogos: CatalogoItem[];
  pines3d?: PinInspeccion3D[];
  simulaciones3d?: Record<string, TipoControl>;
  simuladorRadio3d?: Record<string, ConfiguracionRadioPeligro3D>;
}

/** Acciones admitidas por el store. */
export type Accion =
  | { tipo: 'cambiarRol'; rol: Rol }
  | { tipo: 'cambiarEmpresa'; empresaId: string }
  | { tipo: 'marcarRequisito'; requisitoEmpresaId: string; estado: EstadoRequisito }
  | { tipo: 'marcarEstandar'; evaluacionId: string; estado: EstadoEstandar }
  | { tipo: 'guardarCronograma'; filas: FilaCronograma[] }
  | { tipo: 'crearCatalogo'; item: CatalogoItem }
  | { tipo: 'editarCatalogo'; id: string; nombre: string; descripcion: string }
  | { tipo: 'eliminarCatalogo'; id: string }
  | { tipo: 'simularControl3d'; peligroId: string; control: TipoControl | null }
  | {
      tipo: 'configurarRadioPeligro3d';
      empresaId: string;
      origen: OrigenRadioPeligroId;
      radio: number;
    }
  | { tipo: 'agregarPin3d'; pin: PinInspeccion3D }
  | { tipo: 'eliminarPin3d'; pinId: string }
  | { tipo: 'actualizarPeligroGtc45'; peligroId: string; nd: number; ne: number; nc: number }
  | { tipo: 'restaurarDemo' }
  | { tipo: 'registrarHallazgo'; hallazgo: HallazgoCampo }
  | { tipo: 'actualizarPuntuacionJuego'; puntos: number };

/** Hallazgo de campo para inspección móvil (offline-first con metadatos GTC-45 y cola sync). */
export interface HallazgoCampo {
  id: string;
  empresaId: string;
  nodoId: string;          // N-01 a N-08
  categoria: CategoriaPeligro;
  descripcion: string;
  ubicacion: string;
  severidad: 'critica' | 'alta' | 'media' | 'baja';
  fecha: string;
  actualizadoEn?: string;
  evidencia?: string;      // URI local de foto
  resuelto: boolean;
  nd?: number;
  ne?: number;
  nc?: number;
  np?: number;
  nr?: number;
  nivelRiesgo?: NivelRiesgoId;
  controlSugerido?: TipoControl;
  estadoSync?: 'pendiente' | 'exportado';
}

/** Peligro valorado con cálculos GTC-45. */
export interface PeligroValorado {
  peligro: Peligro;
  tarea?: Tarea;
  np: number;
  nr: number;
  probabilidad: 'bajo' | 'medio' | 'alto' | 'muy-alto';
  nivelId: 'I' | 'II' | 'III' | 'IV';
  nivelTexto: string;
}

/** Identificador de nivel de riesgo GTC-45. */
export type NivelRiesgoId = 'I' | 'II' | 'III' | 'IV';

/** Nivel de riesgo GTC-45 con rangos y acciones. */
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

/** Meses del cronograma. */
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

/** Puntuación del juego gamificado. */
export interface PuntuacionJuego {
  total: number;
  porNodo: Record<string, number>;
  historial: Array<{ fecha: string; puntos: number; detalle: string }>;
}