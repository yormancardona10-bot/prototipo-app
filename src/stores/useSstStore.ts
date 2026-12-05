// Store global de SISGESST con Zustand y persistencia localStorage.

import { useMemo } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ESTADO_INICIAL } from '@/data/mockSisgesst';
import { ROLES } from '@/constants/normativa';
import {
  almacenamientoWeb,
  reducirEstado,
  guardarHallazgos,
  guardarPuntuacionJuego,
  limpiarTodo,
} from '@/storage/sstStorage';
import { calcularPuntajePhva, clasificarSemaforo } from '@/utils/calculos';
import type { EstadoSisgesst, Accion, HallazgoCampo, PuntuacionJuego } from '@/types/sst';

export interface PaqueteSincronizacionWeb {
  esquema: 'sisgesst-sync-v1';
  generadoEn: string;
  empresaActiva: {
    id: string;
    nombre: string;
    nit: string;
  };
  resumenPhva: {
    puntajeGlobal: number | null;
    semaforo: string;
    porFase: Array<{ fase: string; nombre: string; puntaje: number | null; pesoReferencia: number }>;
  };
  colaHallazgosCampo: HallazgoCampo[];
  pinesInspeccion3d: NonNullable<EstadoSisgesst['pines3d']>;
  gamificacionSst: {
    puntosTotales: number;
    porNodo: Record<string, number>;
  };
}

export interface SstStore {
  estado: EstadoSisgesst;
  hallazgos: HallazgoCampo[];
  puntuacionJuego: PuntuacionJuego;
  ultimaExportacionSync: string | null;
  diagnostico: { modo: 'ok' | 'memoria'; mensaje: string | null };
  _hydrated: boolean;

  despachar: (accion: Accion) => void;
  sincronizar: () => Promise<void>;
  restaurarDemo: () => Promise<void>;
  setHydrated: (v: boolean) => void;

  agregarHallazgo: (hallazgo: HallazgoCampo) => Promise<void>;
  resolverHallazgo: (id: string) => Promise<void>;
  eliminarHallazgo: (id: string) => Promise<void>;
  marcarColaExportada: () => Promise<void>;
  generarPaqueteSync: () => PaqueteSincronizacionWeb;

  agregarPuntosJuego: (puntos: number, nodoId: string, detalle: string) => Promise<void>;
}

export const useSstStore = create<SstStore>()(
  persist(
    (set, get) => ({
      estado: ESTADO_INICIAL,
      hallazgos: [],
      puntuacionJuego: { total: 0, porNodo: {}, historial: [] },
      ultimaExportacionSync: null,
      diagnostico: { modo: 'ok', mensaje: null },
      _hydrated: true,

      despachar: (accion: Accion) => {
        const anterior = get().estado;
        const siguiente = reducirEstado(anterior, accion);
        if (siguiente === anterior) return;
        set({ estado: siguiente });
      },

      sincronizar: async () => {
        await get().marcarColaExportada();
      },

      restaurarDemo: async () => {
        await limpiarTodo();
        almacenamientoWeb.removeItem('sisgesst-storage');
        set({
          estado: ESTADO_INICIAL,
          hallazgos: [],
          puntuacionJuego: { total: 0, porNodo: {}, historial: [] },
          ultimaExportacionSync: null,
        });
      },

      setHydrated: (v: boolean) => set({ _hydrated: v }),

      agregarHallazgo: async (hallazgo: HallazgoCampo) => {
        const ahora = new Date().toISOString();
        const normalizado: HallazgoCampo = {
          ...hallazgo,
          fecha: hallazgo.fecha || ahora,
          actualizadoEn: ahora,
          estadoSync: 'pendiente',
        };
        const nuevos = [normalizado, ...get().hallazgos];
        set({ hallazgos: nuevos });
        await guardarHallazgos(nuevos);
      },

      resolverHallazgo: async (id: string) => {
        const ahora = new Date().toISOString();
        const nuevos = get().hallazgos.map((h) =>
          h.id === id
            ? { ...h, resuelto: !h.resuelto, actualizadoEn: ahora, estadoSync: 'pendiente' as const }
            : h
        );
        set({ hallazgos: nuevos });
        await guardarHallazgos(nuevos);
      },

      eliminarHallazgo: async (id: string) => {
        const nuevos = get().hallazgos.filter((h) => h.id !== id);
        set({ hallazgos: nuevos });
        await guardarHallazgos(nuevos);
      },

      marcarColaExportada: async () => {
        const ahora = new Date().toISOString();
        const nuevos = get().hallazgos.map((h) => ({
          ...h,
          estadoSync: 'exportado' as const,
          actualizadoEn: ahora,
        }));
        set({ hallazgos: nuevos, ultimaExportacionSync: ahora });
        await guardarHallazgos(nuevos);
      },

      generarPaqueteSync: () => {
        const { estado, hallazgos, puntuacionJuego } = get();
        const emp =
          estado.empresas.find((e) => e.id === estado.empresaActivaId) ?? estado.empresas[0];
        const phva = calcularPuntajePhva(
          estado.evaluaciones,
          estado.estandares,
          estado.empresaActivaId
        );
        const semaforo = clasificarSemaforo(phva.puntaje);

        return {
          esquema: 'sisgesst-sync-v1',
          generadoEn: new Date().toISOString(),
          empresaActiva: {
            id: emp?.id ?? estado.empresaActivaId,
            nombre: emp?.nombre ?? 'Empresa Activa',
            nit: emp?.nit ?? '—',
          },
          resumenPhva: {
            puntajeGlobal: phva.puntaje,
            semaforo: semaforo.etiqueta,
            porFase: phva.porFase.map((f) => ({
              fase: f.fase,
              nombre: f.nombre,
              puntaje: f.puntaje,
              pesoReferencia: f.pesoReferencia,
            })),
          },
          colaHallazgosCampo: hallazgos.filter((h) => h.empresaId === estado.empresaActivaId),
          pinesInspeccion3d: (estado.pines3d ?? []).filter(
            (p) => p.empresaId === estado.empresaActivaId
          ),
          gamificacionSst: {
            puntosTotales: puntuacionJuego.total,
            porNodo: puntuacionJuego.porNodo,
          },
        };
      },

      agregarPuntosJuego: async (puntos: number, nodoId: string, detalle: string) => {
        const actual = get().puntuacionJuego;
        const porNodo = { ...actual.porNodo, [nodoId]: (actual.porNodo[nodoId] ?? 0) + puntos };
        const historial = [
          ...actual.historial,
          { fecha: new Date().toISOString(), puntos, detalle },
        ].slice(-50);
        const siguiente = {
          total: actual.total + puntos,
          porNodo,
          historial,
        };
        set({ puntuacionJuego: siguiente });
        await guardarPuntuacionJuego(siguiente);
      },
    }),
    {
      name: 'sisgesst-storage',
      storage: createJSONStorage(() => almacenamientoWeb),
      partialize: (state) => ({
        estado: state.estado,
        hallazgos: state.hallazgos,
        puntuacionJuego: state.puntuacionJuego,
        ultimaExportacionSync: state.ultimaExportacionSync,
      }),
    }
  )
);

const PERMISOS_POR_ROL = {
  coordinador: {
    editarRequisitos: true,
    editarEstandares: true,
    editarCronograma: true,
    editarCatalogos: true,
    secciones: ['panel', 'gemelo', 'procesos', 'gtc45', 'phva', 'cronograma', 'indicadores', 'catalogos'] as const,
  },
  gerente: {
    editarRequisitos: false,
    editarEstandares: false,
    editarCronograma: true,
    editarCatalogos: false,
    secciones: ['panel', 'gemelo', 'procesos', 'gtc45', 'phva', 'cronograma', 'indicadores'] as const,
  },
  auditor: {
    editarRequisitos: false,
    editarEstandares: false,
    editarCronograma: false,
    editarCatalogos: false,
    secciones: ['panel', 'gemelo', 'procesos', 'gtc45', 'phva', 'cronograma', 'indicadores', 'catalogos'] as const,
  },
} as const;

export function useEmpresaActiva() {
  const empresaActivaId = useSstStore((s) => s.estado.empresaActivaId);
  const empresas = useSstStore((s) => s.estado.empresas);
  return empresas.find((e) => e.id === empresaActivaId);
}

export function usePermisos() {
  const rol = useSstStore((s) => s.estado.rol);
  return PERMISOS_POR_ROL[rol];
}

export function useRolInfo() {
  const rol = useSstStore((s) => s.estado.rol);
  return ROLES.find((r) => r.id === rol);
}

export function useCumplimientoPhva() {
  const evaluaciones = useSstStore((s) => s.estado.evaluaciones);
  const estandares = useSstStore((s) => s.estado.estandares);
  const empresaActivaId = useSstStore((s) => s.estado.empresaActivaId);

  return useMemo(() => {
    const phva = calcularPuntajePhva(evaluaciones, estandares, empresaActivaId);
    const semaforo = clasificarSemaforo(phva.puntaje);
    return { ...phva, semaforo };
  }, [evaluaciones, estandares, empresaActivaId]);
}
