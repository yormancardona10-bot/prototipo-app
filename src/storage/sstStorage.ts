// Capa de persistencia offline-first para SISGESST Mobile.
// Usa @react-native-async-storage/async-storage como backend local.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ESTADO_INICIAL } from '@/data/mockSisgesst';
import type { EstadoSisgesst, Accion, HallazgoCampo, PuntuacionJuego } from '@/types/sst';

const CLAVE_ESTADO = 'sisgesst:estado:v1';
const CLAVE_HALLAZGOS = 'sisgesst:hallazgos:v1';
const CLAVE_PUNTUACION_JUEGO = 'sisgesst:juego:v1';
const CLAVE_ROL = 'sisgesst:rol:v1';

/** Diagnóstico de disponibilidad del almacenamiento. */
export type Diagnostico = { modo: 'ok' | 'memoria'; mensaje: string | null };

/** Carga el estado completo desde AsyncStorage. */
export async function cargarEstado(): Promise<{ estado: EstadoSisgesst; diagnostico: Diagnostico }> {
  try {
    const guardado = await AsyncStorage.getItem(CLAVE_ESTADO);
    if (!guardado) {
      return { estado: ESTADO_INICIAL, diagnostico: { modo: 'ok', mensaje: 'Semilla inicial cargada' } };
    }
    const parseado = JSON.parse(guardado) as EstadoSisgesst;
    // Validar versión
    if (parseado.version !== 1) {
      return { estado: ESTADO_INICIAL, diagnostico: { modo: 'ok', mensaje: 'Versión incompatible, semilla restaurada' } };
    }
    return { estado: parseado, diagnostico: { modo: 'ok', mensaje: null } };
  } catch {
    return { estado: ESTADO_INICIAL, diagnostico: { modo: 'memoria', mensaje: 'Error leyendo almacenamiento, usando semilla' } };
  }
}

/** Guarda el estado completo en AsyncStorage. */
export async function guardarEstado(estado: EstadoSisgesst): Promise<boolean> {
  try {
    await AsyncStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

/** Carga el rol activo. */
export async function cargarRol(): Promise<EstadoSisgesst['rol'] | null> {
  try {
    return await AsyncStorage.getItem(CLAVE_ROL) as EstadoSisgesst['rol'] | null;
  } catch {
    return null;
  }
}

/** Guarda el rol activo. */
export async function guardarRol(rol: EstadoSisgesst['rol']): Promise<boolean> {
  try {
    await AsyncStorage.setItem(CLAVE_ROL, rol);
    return true;
  } catch {
    return false;
  }
}

/** Carga hallazgos de campo. */
export async function cargarHallazgos(): Promise<HallazgoCampo[]> {
  try {
    const guardado = await AsyncStorage.getItem(CLAVE_HALLAZGOS);
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
}

/** Guarda hallazgos de campo. */
export async function guardarHallazgos(hallazgos: HallazgoCampo[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(CLAVE_HALLAZGOS, JSON.stringify(hallazgos));
    return true;
  } catch {
    return false;
  }
}

/** Carga puntuación del juego. */
export async function cargarPuntuacionJuego(): Promise<PuntuacionJuego> {
  try {
    const guardado = await AsyncStorage.getItem(CLAVE_PUNTUACION_JUEGO);
    return guardado ? JSON.parse(guardado) : { total: 0, porNodo: {}, historial: [] };
  } catch {
    return { total: 0, porNodo: {}, historial: [] };
  }
}

/** Guarda puntuación del juego. */
export async function guardarPuntuacionJuego(puntuacion: PuntuacionJuego): Promise<boolean> {
  try {
    await AsyncStorage.setItem(CLAVE_PUNTUACION_JUEGO, JSON.stringify(puntuacion));
    return true;
  } catch {
    return false;
  }
}

/** Fuerza limpieza total (restaurar demo). */
export async function limpiarTodo(): Promise<void> {
  await Promise.all([
    CLAVE_ESTADO,
    CLAVE_HALLAZGOS,
    CLAVE_PUNTUACION_JUEGO,
    CLAVE_ROL,
  ].map((k) => AsyncStorage.removeItem(k)));
}

/** Reductor puro: aplica una acción al estado y devuelve el nuevo estado. */
export function reducirEstado(estado: EstadoSisgesst, accion: Accion): EstadoSisgesst {
  switch (accion.tipo) {
    case 'cambiarRol': {
      return { ...estado, rol: accion.rol };
    }
    case 'cambiarEmpresa': {
      return { ...estado, empresaActivaId: accion.empresaId };
    }
    case 'marcarRequisito': {
      const idx = estado.requisitosEmpresa.findIndex((r) => r.id === accion.requisitoEmpresaId);
      if (idx === -1) return estado;
      const nuevo = [...estado.requisitosEmpresa];
      nuevo[idx] = { ...nuevo[idx], estado: accion.estado };
      return { ...estado, requisitosEmpresa: nuevo };
    }
    case 'marcarEstandar': {
      const idx = estado.evaluaciones.findIndex((e) => e.id === accion.evaluacionId);
      if (idx === -1) return estado;
      const nuevo = [...estado.evaluaciones];
      nuevo[idx] = { ...nuevo[idx], estado: accion.estado };
      return { ...estado, evaluaciones: nuevo };
    }
    case 'guardarCronograma': {
      return { ...estado, cronograma: accion.filas };
    }
    case 'crearCatalogo': {
      return { ...estado, catalogos: [...estado.catalogos, accion.item] };
    }
    case 'editarCatalogo': {
      const idx = estado.catalogos.findIndex((c) => c.id === accion.id);
      if (idx === -1) return estado;
      const nuevo = [...estado.catalogos];
      nuevo[idx] = { ...nuevo[idx], nombre: accion.nombre, descripcion: accion.descripcion };
      return { ...estado, catalogos: nuevo };
    }
    case 'eliminarCatalogo': {
      return { ...estado, catalogos: estado.catalogos.filter((c) => c.id !== accion.id) };
    }
    case 'simularControl3d': {
      const simulaciones = { ...estado.simulaciones3d };
      if (accion.control === null) {
        delete simulaciones[accion.peligroId];
      } else {
        simulaciones[accion.peligroId] = accion.control;
      }
      return { ...estado, simulaciones3d: simulaciones };
    }
    case 'configurarRadioPeligro3d': {
      const radios = { ...estado.simuladorRadio3d };
      radios[accion.empresaId] = { origen: accion.origen, radio: accion.radio };
      return { ...estado, simuladorRadio3d: radios };
    }
    case 'agregarPin3d': {
      return { ...estado, pines3d: [...(estado.pines3d ?? []), accion.pin] };
    }
    case 'eliminarPin3d': {
      return { ...estado, pines3d: (estado.pines3d ?? []).filter((p) => p.id !== accion.pinId) };
    }
    case 'actualizarPeligroGtc45': {
      const idx = estado.peligros.findIndex((p) => p.id === accion.peligroId);
      if (idx === -1) return estado;
      const nuevos = [...estado.peligros];
      nuevos[idx] = { ...nuevos[idx], nd: accion.nd, ne: accion.ne, nc: accion.nc };
      return { ...estado, peligros: nuevos };
    }
    case 'restaurarDemo': {
      return ESTADO_INICIAL;
    }
    case 'registrarHallazgo': {
      // Esta acción se maneja por separado en hallazgos, pero mantenemos compatibilidad
      return estado;
    }
    case 'actualizarPuntuacionJuego': {
      return estado;
    }
    default:
      return estado;
  }
}

/** Debounce simple para escrituras frecuentes (ej. sliders, formularios). */
export function crearDebounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delayMs: number = 300
): T & { flush: () => void; cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const debouncedFn = ((...args: unknown[]) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delayMs);
  }) as T & { flush: () => void; cancel: () => void };

  debouncedFn.flush = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
  debouncedFn.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debouncedFn;
}