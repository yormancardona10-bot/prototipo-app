// Puente de sincronización offline-first App Móvil ↔ Prototipo Web.
// Funciones puras: resumen compacto para QR, firma con checksum FNV-1a y validación/importación.

import type { PaqueteSincronizacionWeb } from '@/stores/useSstStore';
import type { EstadoEstandar, EstadoSisgesst, HallazgoCampo } from '@/types/sst';

export interface EvaluacionCompacta {
  estandarId: string;
  estado: EstadoEstandar;
}

export interface CuerpoSync extends PaqueteSincronizacionWeb {
  evaluacionesEstandar: EvaluacionCompacta[];
}

export interface PaqueteFirmado {
  cuerpo: CuerpoSync;
  firma: { algoritmo: 'fnv1a-32'; checksum: string; firmadoEn: string };
}

export type ResultadoValidacion =
  | { ok: true; paquete: PaqueteFirmado }
  | { ok: false; error: string };

const ESTADOS_VALIDOS: readonly EstadoEstandar[] = ['cumple', 'no-cumple', 'no-aplica'];

/** Hash FNV-1a de 32 bits en hexadecimal (suficiente para detectar alteraciones accidentales). */
export function checksumFnv1a(texto: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function firmarPaquete(base: PaqueteSincronizacionWeb, estado: EstadoSisgesst): PaqueteFirmado {
  const cuerpo: CuerpoSync = {
    ...base,
    evaluacionesEstandar: estado.evaluaciones
      .filter((e) => e.empresaId === estado.empresaActivaId)
      .map((e) => ({ estandarId: e.estandarId, estado: e.estado })),
  };
  return {
    cuerpo,
    firma: {
      algoritmo: 'fnv1a-32',
      checksum: checksumFnv1a(JSON.stringify(cuerpo)),
      firmadoEn: new Date().toISOString(),
    },
  };
}

export function hallazgosCriticos(hallazgos: HallazgoCampo[]): HallazgoCampo[] {
  return hallazgos.filter((h) => !h.resuelto && (h.severidad === 'critica' || h.severidad === 'alta'));
}

/** Resumen compacto (< ~450 caracteres) apto para un código QR de lectura rápida. */
export function crearResumenQr(paquete: PaqueteFirmado): string {
  const { cuerpo, firma } = paquete;
  const criticos = hallazgosCriticos(cuerpo.colaHallazgosCampo)
    .slice(0, 3)
    .map((h) => h.descripcion.slice(0, 32));
  return JSON.stringify({
    s: 'sisgesst-qr-v1',
    e: cuerpo.empresaActiva.nit,
    n: cuerpo.empresaActiva.nombre.slice(0, 28),
    p: cuerpo.resumenPhva.puntajeGlobal,
    z: cuerpo.resumenPhva.semaforo,
    f: cuerpo.resumenPhva.porFase.map((f) => (f.puntaje === null ? null : Math.round(f.puntaje))),
    c: criticos,
    t: firma.firmadoEn,
    k: firma.checksum,
  });
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function validarPaqueteImportado(texto: string): ResultadoValidacion {
  let crudo: unknown;
  try {
    crudo = JSON.parse(texto);
  } catch {
    return { ok: false, error: 'El texto no es un JSON válido.' };
  }
  if (!esObjeto(crudo) || !esObjeto(crudo.cuerpo) || !esObjeto(crudo.firma)) {
    return { ok: false, error: 'Estructura inválida: se espera { cuerpo, firma }.' };
  }
  if (crudo.cuerpo.esquema !== 'sisgesst-sync-v1') {
    return { ok: false, error: 'Esquema no soportado (se requiere sisgesst-sync-v1).' };
  }
  const checksum = checksumFnv1a(JSON.stringify(crudo.cuerpo));
  if (crudo.firma.checksum !== checksum) {
    return { ok: false, error: 'Checksum inválido: el paquete fue alterado o está incompleto.' };
  }
  if (!Array.isArray(crudo.cuerpo.evaluacionesEstandar)) {
    return { ok: false, error: 'El paquete no incluye evaluaciones de estándares.' };
  }
  for (const item of crudo.cuerpo.evaluacionesEstandar) {
    if (!esObjeto(item) || typeof item.estandarId !== 'string' || !ESTADOS_VALIDOS.includes(item.estado as EstadoEstandar)) {
      return { ok: false, error: 'Evaluaciones de estándares con formato inválido.' };
    }
  }
  return { ok: true, paquete: crudo as unknown as PaqueteFirmado };
}
