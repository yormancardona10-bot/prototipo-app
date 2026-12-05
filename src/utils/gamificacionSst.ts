// Gamificación cruzada: el desempeño preventivo en SISGESST otorga Créditos Overdrive
// que se traducen en bonos para F5 Ghost 3D. Función pura derivada del store (sin estado propio).

import { calcularPuntajePhva } from '@/utils/calculos';
import type { EstadoSisgesst, HallazgoCampo } from '@/types/sst';

export interface BonosSst {
  creditos: number;
  /** ≥ 30 créditos: pintura neón Matrix en todas las motos. */
  pinturaNeon: boolean;
  /** ≥ 70 créditos: carga inicial de turbo y recarga acelerada. */
  nitroPlus: boolean;
  /** ≥ 120 créditos: escudos iniciales que absorben impactos. */
  escudosIniciales: number;
  detalle: Array<{ etiqueta: string; creditos: number }>;
  siguienteUmbral: number | null;
}

export const UMBRALES_BONOS = { pintura: 30, nitro: 70, escudo: 120 } as const;

export const BONOS_NULOS: BonosSst = {
  creditos: 0,
  pinturaNeon: false,
  nitroPlus: false,
  escudosIniciales: 0,
  detalle: [],
  siguienteUmbral: UMBRALES_BONOS.pintura,
};

export function calcularBonosSst(estado: EstadoSisgesst, hallazgos: HallazgoCampo[]): BonosSst {
  const propios = hallazgos.filter((h) => h.empresaId === estado.empresaActivaId);
  const registrados = propios.length;
  const cerrados = propios.filter((h) => h.resuelto).length;
  const mitigaciones = Object.keys(estado.simulaciones3d ?? {}).length;
  const phva = calcularPuntajePhva(estado.evaluaciones, estado.estandares, estado.empresaActivaId).puntaje;

  const detalle: BonosSst['detalle'] = [
    { etiqueta: 'Inspecciones registradas', creditos: Math.min(registrados, 12) * 4 },
    { etiqueta: 'Hallazgos cerrados', creditos: Math.min(cerrados, 12) * 10 },
    { etiqueta: 'Riesgos mitigados (What-If)', creditos: Math.min(mitigaciones, 10) * 15 },
    { etiqueta: 'Cumplimiento Res. 0312', creditos: phva === null ? 0 : phva >= 85 ? 60 : phva >= 60 ? 30 : 0 },
  ].filter((d) => d.creditos > 0);

  const creditos = detalle.reduce((suma, d) => suma + d.creditos, 0);
  const escalones = [UMBRALES_BONOS.pintura, UMBRALES_BONOS.nitro, UMBRALES_BONOS.escudo];
  const siguiente = escalones.find((u) => creditos < u) ?? null;

  return {
    creditos,
    pinturaNeon: creditos >= UMBRALES_BONOS.pintura,
    nitroPlus: creditos >= UMBRALES_BONOS.nitro,
    escudosIniciales: creditos >= UMBRALES_BONOS.escudo ? 1 : 0,
    detalle,
    siguienteUmbral: siguiente,
  };
}
