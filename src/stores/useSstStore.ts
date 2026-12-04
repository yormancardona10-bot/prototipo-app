// Store global de SISGESST Mobile con Zustand.
// Persistencia offline-first con debounce y reductor puro.

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { ESTADO_INICIAL } from '@/data/mockSisgesst'
import { ROLES } from '@/constants/normativa'
import { reducirEstado } from '@/storage/sstStorage'
import { guardarHallazgos, guardarPuntuacionJuego } from '@/storage/sstStorage'
import type { EstadoSisgesst, Accion, HallazgoCampo, PuntuacionJuego } from '@/types/sst'

export interface SstStore {
  estado: EstadoSisgesst
  hallazgos: HallazgoCampo[]
  puntuacionJuego: PuntuacionJuego
  diagnostico: { modo: 'ok' | 'memoria'; mensaje: string | null }
  _hydrated: boolean

  // Acciones
  despachar: (accion: Accion) => void
  sincronizar: () => Promise<void>
  restaurarDemo: () => Promise<void>
  setHydrated: (v: boolean) => void

  // Hallazgos
  agregarHallazgo: (hallazgo: HallazgoCampo) => Promise<void>
  resolverHallazgo: (id: string) => Promise<void>

  // Juego
  agregarPuntosJuego: (puntos: number, nodoId: string, detalle: string) => Promise<void>
}

export const useSstStore = create<SstStore>()(
  persist(
    (set, get) => ({
      estado: ESTADO_INICIAL,
      hallazgos: [],
      puntuacionJuego: { total: 0, porNodo: {}, historial: [] },
      diagnostico: { modo: 'ok', mensaje: null },
      _hydrated: false,

      despachar: (accion: Accion) => {
        const anterior = get().estado
        const siguiente = reducirEstado(anterior, accion)
        if (siguiente === anterior) return
        set({ estado: siguiente })
      },

      sincronizar: async () => {},

      restaurarDemo: async () => {
        await Promise.all([
          'sisgesst:estado:v1',
          'sisgesst:hallazgos:v1',
          'sisgesst:juego:v1',
          'sisgesst:rol:v1',
        ].map((k) => AsyncStorage.removeItem(k)))
        set({ estado: ESTADO_INICIAL, hallazgos: [], puntuacionJuego: { total: 0, porNodo: {}, historial: [] } })
      },

      setHydrated: (v: boolean) => set({ _hydrated: v }),

      agregarHallazgo: async (hallazgo: HallazgoCampo) => {
        const nuevos = [...get().hallazgos, hallazgo]
        set({ hallazgos: nuevos })
        await guardarHallazgos(nuevos)
      },

      resolverHallazgo: async (id: string) => {
        const nuevos = get().hallazgos.map((h) => (h.id === id ? { ...h, resuelto: true } : h))
        set({ hallazgos: nuevos })
        await guardarHallazgos(nuevos)
      },

      agregarPuntosJuego: async (puntos: number, nodoId: string, detalle: string) => {
        const actual = get().puntuacionJuego
        const porNodo = { ...actual.porNodo, [nodoId]: (actual.porNodo[nodoId] ?? 0) + puntos }
        const historial = [
          ...actual.historial,
          { fecha: new Date().toISOString(), puntos, detalle },
        ].slice(-50)
        const siguiente = {
          total: actual.total + puntos,
          porNodo,
          historial,
        }
        set({ puntuacionJuego: siguiente })
        await guardarPuntuacionJuego(siguiente)
      },
    }),
    {
      name: 'sisgesst-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        estado: state.estado,
        hallazgos: state.hallazgos,
        puntuacionJuego: state.puntuacionJuego,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          Promise.all([
            import('@/storage/sstStorage').then(({ cargarHallazgos }) => cargarHallazgos()).then((h) => useSstStore.setState({ hallazgos: h })),
            import('@/storage/sstStorage').then(({ cargarPuntuacionJuego }) => cargarPuntuacionJuego()).then((p) => useSstStore.setState({ puntuacionJuego: p })),
          ])
        }
      },
    }
  )
)

/** Hook tipado para acceder al estado de la empresa activa. */
export function useEmpresaActiva() {
  return useSstStore((s) => s.estado.empresas.find((e) => e.id === s.estado.empresaActivaId))
}

/** Hook tipado para permisos según rol. */
export function usePermisos() {
  return useSstStore((s) => {
    const rol = s.estado.rol
    if (rol === 'coordinador') return { editarRequisitos: true, editarEstandares: true, editarCronograma: true, editarCatalogos: true, secciones: ['panel', 'gemelo', 'procesos', 'gtc45', 'phva', 'cronograma', 'indicadores', 'catalogos'] as const }
    if (rol === 'gerente') return { editarRequisitos: false, editarEstandares: false, editarCronograma: true, editarCatalogos: false, secciones: ['panel', 'gemelo', 'procesos', 'gtc45', 'phva', 'cronograma', 'indicadores'] as const }
    return { editarRequisitos: false, editarEstandares: false, editarCronograma: false, editarCatalogos: false, secciones: ['panel', 'gemelo', 'procesos', 'gtc45', 'phva', 'cronograma', 'indicadores', 'catalogos'] as const }
  })
}

/** Hook tipado para info del rol. */
export function useRolInfo() {
  return useSstStore((s) => ROLES.find((r) => r.id === s.estado.rol))
}