// Riesgo GTC-45 agregado por zona de planta (derivado del store, sin duplicar estado).

import { ZONAS_PLANTA, zonaDeCategoria, type ZonaPrincipalId } from '@/data/zonasPlanta';
import {
  clasificarAceptabilidadGtc45,
  colorHexNivelRiesgo,
  peligrosDeEmpresa,
  valorarPeligros,
} from '@/utils/calculos';
import type { EstadoSisgesst, NivelRiesgoId, PeligroValorado } from '@/types/sst';

export interface RiesgoZona {
  zonaId: ZonaPrincipalId;
  peligros: PeligroValorado[];
  peorNivel: NivelRiesgoId | null;
  nrMaximo: number;
  color: string;
  etiqueta: string;
  critica: boolean;
}

const ORDEN: Record<NivelRiesgoId, number> = { I: 0, II: 1, III: 2, IV: 3 };

export function calcularRiesgoPorZona(estado: EstadoSisgesst): Record<ZonaPrincipalId, RiesgoZona> {
  const valorados = valorarPeligros(estado, peligrosDeEmpresa(estado, estado.empresaActivaId));
  const resultado = {} as Record<ZonaPrincipalId, RiesgoZona>;

  for (const zona of ZONAS_PLANTA) {
    const peligros = valorados
      .filter((v) => zonaDeCategoria(v.peligro.categoria) === zona.id)
      .sort((a, b) => b.nr - a.nr);

    let peor: NivelRiesgoId | null = null;
    for (const v of peligros) {
      if (peor === null || ORDEN[v.nivelId] < ORDEN[peor]) peor = v.nivelId;
    }

    const acept = peor ? clasificarAceptabilidadGtc45(peor) : null;
    resultado[zona.id] = {
      zonaId: zona.id,
      peligros,
      peorNivel: peor,
      nrMaximo: peligros[0]?.nr ?? 0,
      color: peor ? colorHexNivelRiesgo(peor) : '#22C55E',
      etiqueta: peor ? `Nivel ${peor} · ${acept?.etiqueta ?? ''}` : 'Sin peligros valorados',
      critica: peor === 'I' || peor === 'II',
    };
  }
  return resultado;
}
