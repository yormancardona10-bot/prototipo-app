// Zonas de la planta industrial del Gemelo Digital y su relación con las categorías GTC-45.

import type { CategoriaPeligro, ZonaPlantaId } from '@/types/sst';

export type ZonaPrincipalId = 'maquinaria' | 'quimico' | 'ensamble' | 'subestacion' | 'ergonomica';

export interface ZonaPlanta {
  id: ZonaPrincipalId;
  nombre: string;
  descripcion: string;
  categorias: readonly CategoriaPeligro[];
  /** Posición en la cuadrícula de planta (unidades de mundo). */
  x: number;
  y: number;
  ancho: number;
  fondo: number;
  alto: number;
  colorBase: string;
}

export const ZONAS_PLANTA: readonly ZonaPlanta[] = [
  {
    id: 'maquinaria',
    nombre: 'Maquinaria Pesada',
    descripcion: 'Prensas, tornos y troqueladoras',
    categorias: ['mecanico', 'fisico'],
    x: -3.2, y: -2.4, ancho: 2.6, fondo: 2.2, alto: 1.5, colorBase: '#38BDF8',
  },
  {
    id: 'quimico',
    nombre: 'Almacén Químico',
    descripcion: 'Sustancias peligrosas y residuos',
    categorias: ['quimico', 'biologico'],
    x: 0.4, y: -2.6, ancho: 2.4, fondo: 2.0, alto: 1.1, colorBase: '#A855F7',
  },
  {
    id: 'ensamble',
    nombre: 'Línea de Ensamble',
    descripcion: 'Producción, tránsito interno y público',
    categorias: ['locativo', 'transito', 'publico'],
    x: -3.0, y: 0.6, ancho: 3.6, fondo: 1.7, alto: 0.9, colorBase: '#2DD4BF',
  },
  {
    id: 'subestacion',
    nombre: 'Subestación Eléctrica',
    descripcion: 'Tableros y media tensión',
    categorias: ['electrico'],
    x: 1.3, y: 0.4, ancho: 1.7, fondo: 1.7, alto: 1.8, colorBase: '#F59E0B',
  },
  {
    id: 'ergonomica',
    nombre: 'Zona Ergonómica',
    descripcion: 'Puestos administrativos y psicosocial',
    categorias: ['ergonomico', 'psicosocial'],
    x: -0.9, y: 2.7, ancho: 3.0, fondo: 1.5, alto: 0.7, colorBase: '#A3E635',
  },
] as const;

export function zonaDeCategoria(categoria: CategoriaPeligro): ZonaPrincipalId {
  const zona = ZONAS_PLANTA.find((z) => z.categorias.includes(categoria));
  return zona?.id ?? 'ensamble';
}

export function esZonaPrincipal(id: ZonaPlantaId): id is ZonaPrincipalId {
  return ZONAS_PLANTA.some((z) => z.id === id);
}
