// Utilidades de cálculo puras (espejo de ../prototipo/src/lib/calculos.ts).
// Sin dependencias externas, 100% TypeScript.

import type {
  EstadoEstandar,
  EstadoCelda,
  EvaluacionEstandar,
  Estandar,
  Peligro,
  PeligroValorado,
  FilaCronograma,
  RegistroMensual,
  Mes,
  FasePhva,
  NivelRiesgoId,
  EstadoRequisito,
  EstadoSisgesst,
  Proceso,
  Actividad,
  Control,
  NivelRiesgo,
} from '@/types/sst';
import { NIVELES_RIESGO, NIVELES_DEFICIENCIA, NIVELES_EXPOSICION, NIVELES_CONSECUENCIA, ESCALA_PROBABILIDAD, FASES_PHVA, FACTOR_INDICADORES, UMBRAL_CRITICO, UMBRAL_ACEPTABLE, MESES } from '@/constants/normativa';

/** Redondeo a 2 decimales para consistencia. */
export function redondear(valor: number, decimales = 2): number {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

/** Calcula NP = ND × NE y NR = NP × NC según GTC-45. */
export function calcularRiesgo(nd: number, ne: number, nc: number): {
  np: number;
  nr: number;
  probabilidad: 'bajo' | 'medio' | 'alto' | 'muy-alto';
  nivel: NivelRiesgo;
} {
  const np = nd * ne;
  const nr = np * nc;
  const probabilidad = clasificarProbabilidad(np);
  const nivel = NIVELES_RIESGO.find((n) => nr >= n.desde && nr <= n.hasta) ?? NIVELES_RIESGO[3];
  return { np, nr, probabilidad, nivel };
}

/** Clasifica NP en escala de probabilidad GTC-45. */
export function clasificarProbabilidad(np: number): 'bajo' | 'medio' | 'alto' | 'muy-alto' {
  if (np >= 30) return 'muy-alto';
  if (np >= 15) return 'alto';
  if (np >= 6) return 'medio';
  return 'bajo';
}

/** Nota legible del nivel de riesgo. */
export function notaDeNivel(nivelId: NivelRiesgoId): string {
  const nivel = NIVELES_RIESGO.find((n) => n.id === nivelId);
  return nivel?.accion ?? '';
}

/** Plan de controles según nivel de riesgo (jerarquía GTC-45). */
export function planControles(nivelId: NivelRiesgoId): Array<{ tipo: 'eliminacion' | 'ingenieria' | 'epp'; nombre: string; prioridad: 'alta' | 'refuerzo' | 'seguimiento'; medida: string }> {
  const base = [
    { tipo: 'eliminacion' as const, nombre: 'Eliminación', prioridad: 'alta' as const, medida: 'Suprimir el peligro o la tarea que lo genera.' },
    { tipo: 'ingenieria' as const, nombre: 'Control de ingeniería', prioridad: 'alta' as const, medida: 'Aislar o confinar el riesgo mediante diseño, ventilación o guardas.' },
    { tipo: 'epp' as const, nombre: 'EPP certificado', prioridad: 'refuerzo' as const, medida: 'Barrera individual: última línea de defensa y la menos eficaz.' },
  ];
  if (nivelId === 'I') return base;
  if (nivelId === 'II') return base;
  if (nivelId === 'III') return base.slice(1);
  return base.slice(2);
}

/** Resumen de requisitos por empresa. */
export function resumirRequisitos(requisitos: Array<{ estado: EstadoRequisito }>) {
  const total = requisitos.length;
  const noAplica = requisitos.filter((r) => r.estado === 'no-aplica').length;
  const aplica = total - noAplica;
  const cumple = requisitos.filter((r) => r.estado === 'cumple').length;
  const noCumple = requisitos.filter((r) => r.estado === 'no-cumple').length;
  const porcentaje = aplica === 0 ? 0 : redondear((cumple / aplica) * 100);
  return { total, aplica, cumple, noCumple, noAplica, porcentaje, aplicables: aplica };
}

/** Puntaje PHVA ponderado según Resolución 0312. */
export function calcularPuntajePhva(
  evaluaciones: EvaluacionEstandar[],
  estandares: Estandar[],
  empresaId: string
): {
  puntaje: number | null;
  pesoAplicable: number;
  pesoCumple: number;
  cumple: number;
  noCumple: number;
  noAplica: number;
  evaluados: number;
  porFase: Array<{ fase: FasePhva; nombre: string; pesoReferencia: number; pesoAplicable: number; cumplidos: number; estandares: number; puntaje: number | null }>;
} {
  const evalsEmpresa = evaluaciones.filter((e) => e.empresaId === empresaId);
  const porFase = FASES_PHVA.map((faseDef) => {
    const estandaresFase = estandares.filter((e) => e.fase === faseDef.id);
    const pesoAplicable = estandaresFase
      .filter((e) => evalsEmpresa.some((ev) => ev.estandarId === e.id && ev.estado !== 'no-aplica'))
      .reduce((sum, e) => sum + e.peso, 0);
    const cumplidos = estandaresFase.filter((e) =>
      evalsEmpresa.some((ev) => ev.estandarId === e.id && ev.estado === 'cumple')
    ).length;
    const noAplica = estandaresFase.filter((e) =>
      evalsEmpresa.some((ev) => ev.estandarId === e.id && ev.estado === 'no-aplica')
    ).length;
    const pesoCumple = estandaresFase
      .filter((e) => evalsEmpresa.some((ev) => ev.estandarId === e.id && ev.estado === 'cumple'))
      .reduce((sum, e) => sum + e.peso, 0);
    const evaluados = estandaresFase.length - noAplica;
    const puntaje = pesoAplicable === 0 ? null : redondear((pesoCumple / pesoAplicable) * 100);
    return {
      fase: faseDef.id,
      nombre: faseDef.nombre,
      pesoReferencia: faseDef.peso,
      pesoAplicable,
      cumplidos,
      estandares: estandaresFase.length,
      puntaje,
    };
  });

  const pesoAplicableTotal = porFase.reduce((sum, f) => sum + f.pesoAplicable, 0);
  const pesoCumpleTotal = porFase.reduce((sum, f) => sum + (f.puntaje !== null ? (f.pesoAplicable * (f.puntaje / 100)) : 0), 0);
  const puntaje = pesoAplicableTotal === 0 ? null : redondear((pesoCumpleTotal / pesoAplicableTotal) * 100);
  const evalsAplicables = evalsEmpresa.filter((e) => e.estado !== 'no-aplica');
  const cumple = evalsAplicables.filter((e) => e.estado === 'cumple').length;
  const noCumple = evalsAplicables.filter((e) => e.estado === 'no-cumple').length;
  const noAplica = evalsEmpresa.filter((e) => e.estado === 'no-aplica').length;

  return {
    puntaje,
    pesoAplicable: pesoAplicableTotal,
    pesoCumple: redondear(pesoCumpleTotal),
    cumple,
    noCumple,
    noAplica,
    evaluados: evalsAplicables.length,
    porFase,
  };
}

/** Semáforo según puntaje PHVA. */
export function clasificarSemaforo(puntaje: number | null): { id: 'aceptable' | 'moderado' | 'critico' | 'no-evaluable'; etiqueta: string; descripcion: string; color: string } {
  if (puntaje === null) return { id: 'no-evaluable', etiqueta: 'No evaluable', descripcion: 'No hay estándares aplicables', color: 'info' };
  if (puntaje >= UMBRAL_ACEPTABLE) return { id: 'aceptable', etiqueta: 'Aceptable', descripcion: `Cumple estándares mínimos (${puntaje}%)`, color: 'seguro' };
  if (puntaje >= UMBRAL_CRITICO) return { id: 'moderado', etiqueta: 'Moderado', descripcion: `Requiere mejoras (${puntaje}%)`, color: 'aviso' };
  return { id: 'critico', etiqueta: 'Crítico', descripcion: `No cumple mínimos (${puntaje}%)`, color: 'critico' };
}

/** Cuenta riesgos por nivel (I, II, III, IV) a partir de peligros valorados. */
export function contarRiesgosPorNivel(valorados: PeligroValorado[]): Record<NivelRiesgoId, number> {
  const conteo: Record<NivelRiesgoId, number> = { I: 0, II: 0, III: 0, IV: 0 };
  for (const v of valorados) {
    conteo[v.nivelId] = (conteo[v.nivelId] ?? 0) + 1;
  }
  return conteo;
}

/** Valora peligros de una empresa calculando NP, NR y nivel. */
export function valorarPeligros(estado: EstadoSisgesst, peligros: Peligro[]): PeligroValorado[] {
  return peligros
    .filter((p) => estado.tareas.some((t) => t.id === p.tareaId))
    .map((peligro) => {
      const { np, nr, probabilidad, nivel } = calcularRiesgo(peligro.nd, peligro.ne, peligro.nc);
      const tarea = estado.tareas.find((t) => t.id === peligro.tareaId);
      const actividad = tarea ? estado.actividades.find((a) => a.id === tarea.actividadId) : undefined;
      return {
        peligro,
        tarea,
        np,
        nr,
        probabilidad,
        nivelId: nivel.id,
        nivelTexto: nivel.calificacion,
      };
    })
    .sort((a, b) => b.nr - a.nr);
}

/** Peligros de una empresa. */
export function peligrosDeEmpresa(estado: EstadoSisgesst, empresaId: string): Peligro[] {
  const tareasEmpresa = estado.tareas.filter((t) =>
    estado.actividades.some((a) => a.id === t.actividadId && estado.procesos.some((p) => p.id === a.procesoId && p.empresaId === empresaId))
  );
  return estado.peligros.filter((p) => tareasEmpresa.some((t) => t.id === p.tareaId));
}

/** Procesos de una empresa. */
export function procesosDeEmpresa(estado: EstadoSisgesst, empresaId: string): Proceso[] {
  return estado.procesos.filter((p) => p.empresaId === empresaId);
}

/** Actividades de un proceso. */
export function actividadesDeProceso(estado: EstadoSisgesst, procesoId: string): Actividad[] {
  return estado.actividades.filter((a) => a.procesoId === procesoId);
}

/** Tareas de una actividad. */
export function tareasDeActividad(estado: EstadoSisgesst, actividadId: string) {
  return estado.tareas.filter((t) => t.actividadId === actividadId);
}

/** Peligros de una tarea. */
export function peligrosDeTarea(estado: EstadoSisgesst, tareaId: string): Peligro[] {
  return estado.peligros.filter((p) => p.tareaId === tareaId);
}

/** Controles de un peligro. */
export function controlesDePeligro(estado: EstadoSisgesst, peligroId: string): Control[] {
  return estado.controles.filter((c) => c.peligroId === peligroId);
}

/** Requisitos de una empresa con pivote. */
export function requisitosDeEmpresaDetalle(estado: EstadoSisgesst, empresaId: string) {
  return estado.requisitosEmpresa
    .filter((r) => r.empresaId === empresaId)
    .map((pivote) => ({
      pivote,
      requisito: estado.requisitos.find((req) => req.id === pivote.requisitoId)!,
    }))
    .filter((r) => !!r.requisito);
}

/** Filas de cronograma de una empresa. */
export function filasCronogramaDeEmpresa(estado: EstadoSisgesst, empresaId: string): FilaCronograma[] {
  return estado.cronograma.filter((f) => f.empresaId === empresaId);
}

/** Resumen de cronograma. */
export function resumirCronograma(filas: FilaCronograma[]) {
  let total = 0;
  const porEstado: Record<EstadoCelda, number> = { vacio: 0, planeado: 0, ejecutado: 0, atrasado: 0 };
  for (const fila of filas) {
    for (const mes of MESES) {
      const est = fila.meses[mes.id];
      total++;
      porEstado[est]++;
    }
  }
  const programadas = total - porEstado.vacio;
  const porcentajeEjecucion = programadas === 0 ? 0 : redondear((porEstado.ejecutado / programadas) * 100);
  const porcentajeAtraso = programadas === 0 ? 0 : redondear((porEstado.atrasado / programadas) * 100);
  return { total, programadas, porcentajeEjecucion, porcentajeAtraso, porEstado };
}

/** Siguiente estado en el ciclo de una celda del cronograma. */
export function siguienteEstadoCelda(actual: EstadoCelda): EstadoCelda {
  const ciclo: EstadoCelda[] = ['vacio', 'planeado', 'ejecutado', 'atrasado'];
  const idx = ciclo.indexOf(actual);
  return ciclo[(idx + 1) % ciclo.length];
}

/** Calcula indicadores de accidentalidad y ausentismo. */
export function calcularIndicadores(registros: RegistroMensual[]) {
  const actual = calcularPeriodo(registros);
  const anterior = calcularPeriodo(registros.slice(0, -1));
  return {
    actual,
    variacion: {
      frecuencia: actual.frecuencia !== null && anterior.frecuencia !== null ? redondear(actual.frecuencia - anterior.frecuencia) : null,
      severidad: actual.severidad !== null && anterior.severidad !== null ? redondear(actual.severidad - anterior.severidad) : null,
      ausentismo: actual.ausentismo !== null && anterior.ausentismo !== null ? redondear(actual.ausentismo - anterior.ausentismo) : null,
    },
    acumulado: calcularAcumulado(registros),
    serie: registros.map((r) => ({
      mes: r.mes,
      etiqueta: MESES.find((m) => m.id === r.mes)?.corto ?? r.mes,
      frecuencia: r.horasHombre > 0 ? redondear((r.accidentes * FACTOR_INDICADORES) / r.horasHombre) : null,
      severidad: r.horasHombre > 0 ? redondear((r.diasPerdidos * FACTOR_INDICADORES) / r.horasHombre) : null,
      ausentismo: r.diasProgramados > 0 ? redondear((r.diasAusencia / r.diasProgramados) * 100) : 0,
      accidentes: r.accidentes,
      diasPerdidos: r.diasPerdidos,
      horasHombre: r.horasHombre,
      diasAusencia: r.diasAusencia,
      diasProgramados: r.diasProgramados,
    })),
  };
}

function calcularPeriodo(registros: RegistroMensual[]) {
  const totalAccidentes = registros.reduce((s, r) => s + r.accidentes, 0);
  const totalDiasPerdidos = registros.reduce((s, r) => s + r.diasPerdidos, 0);
  const totalHorasHombre = registros.reduce((s, r) => s + r.horasHombre, 0);
  const totalDiasAusencia = registros.reduce((s, r) => s + r.diasAusencia, 0);
  const totalDiasProgramados = registros.reduce((s, r) => s + r.diasProgramados, 0);
  return {
    frecuencia: totalHorasHombre > 0 ? redondear((totalAccidentes * FACTOR_INDICADORES) / totalHorasHombre) : null,
    severidad: totalHorasHombre > 0 ? redondear((totalDiasPerdidos * FACTOR_INDICADORES) / totalHorasHombre) : null,
    ausentismo: totalDiasProgramados > 0 ? redondear((totalDiasAusencia / totalDiasProgramados) * 100) : 0,
    accidentes: totalAccidentes,
    diasPerdidos: totalDiasPerdidos,
    horasHombre: totalHorasHombre,
    diasAusencia: totalDiasAusencia,
    diasProgramados: totalDiasProgramados,
  };
}

function calcularAcumulado(registros: RegistroMensual[]) {
  const totalAccidentes = registros.reduce((s, r) => s + r.accidentes, 0);
  const totalDiasPerdidos = registros.reduce((s, r) => s + r.diasPerdidos, 0);
  const totalHorasHombre = registros.reduce((s, r) => s + r.horasHombre, 0);
  const totalDiasAusencia = registros.reduce((s, r) => s + r.diasAusencia, 0);
  const totalDiasProgramados = registros.reduce((s, r) => s + r.diasProgramados, 0);
  return {
    frecuencia: totalHorasHombre > 0 ? redondear((totalAccidentes * FACTOR_INDICADORES) / totalHorasHombre) : null,
    severidad: totalHorasHombre > 0 ? redondear((totalDiasPerdidos * FACTOR_INDICADORES) / totalHorasHombre) : null,
    ausentismo: totalDiasProgramados > 0 ? redondear((totalDiasAusencia / totalDiasProgramados) * 100) : 0,
  };
}

/** Registros mensuales de una empresa. */
export function registrosDeEmpresa(estado: EstadoSisgesst, empresaId: string): RegistroMensual[] {
  return estado.registrosMensuales.filter((r) => r.empresaId === empresaId).sort((a, b) => a.anio - b.anio || MESES.findIndex((m) => m.id === a.mes) - MESES.findIndex((m) => m.id === b.mes));
}