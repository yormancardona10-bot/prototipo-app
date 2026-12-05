// Metadatos y reglas de integridad de los catálogos maestros.

import type { CatalogoId, CatalogoItem, EstadoSisgesst } from '@/types/sst';
import { NOMBRE_CATEGORIA_PELIGRO, NOMBRE_TIPO_CONTROL } from '@/constants/normativa';
import { normalizar } from '@/utils/formato';

export interface CatalogoMeta {
  id: CatalogoId;
  nombre: string;
  singular: string;
  descripcion: string;
}

export const CATALOGOS: readonly CatalogoMeta[] = [
  { id: 'estandares', nombre: 'Estándares', singular: 'estándar', descripcion: 'Estándares mínimos de la Resolución 0312.' },
  { id: 'subestandares', nombre: 'Subestándares', singular: 'subestándar', descripcion: 'Clasificación de actos y condiciones subestándar.' },
  { id: 'items', nombre: 'Ítems de plan', singular: 'ítem', descripcion: 'Elementos documentales del plan de trabajo.' },
  { id: 'ciclos', nombre: 'Ciclos PHVA', singular: 'ciclo', descripcion: 'Fases del ciclo de mejora continua.' },
  { id: 'resoluciones', nombre: 'Resoluciones', singular: 'resolución', descripcion: 'Normas de referencia del sistema.' },
  { id: 'requisitos-legales', nombre: 'Requisitos legales', singular: 'requisito', descripcion: 'Normativa aplicable identificada.' },
  { id: 'categorias-peligro', nombre: 'Categorías de peligro', singular: 'categoría', descripcion: 'Taxonomía de peligros de la GTC-45.' },
  { id: 'unidades', nombre: 'Unidades', singular: 'unidad', descripcion: 'Unidades de medida de los indicadores.' },
  { id: 'peligros', nombre: 'Tipos de peligro', singular: 'peligro', descripcion: 'Peligros frecuentes en la operación.' },
  { id: 'medidas', nombre: 'Medidas de intervención', singular: 'medida', descripcion: 'Jerarquía de controles aplicable.' },
  { id: 'frecuencias', nombre: 'Frecuencias', singular: 'frecuencia', descripcion: 'Periodicidad de las tareas.' },
  { id: 'tipos-indicador', nombre: 'Tipos de indicador', singular: 'indicador', descripcion: 'Indicadores del panel SST.' },
];

const NOMBRES_INDICADORES = new Set(['Índice de frecuencia', 'Índice de severidad', 'Ausentismo', 'Cumplimiento PHVA']);

export function catalogoMeta(id: CatalogoId): CatalogoMeta {
  return CATALOGOS.find((catalogo) => catalogo.id === id) ?? CATALOGOS[0]!;
}

export function itemsDeCatalogo(items: readonly CatalogoItem[], catalogo: CatalogoId): CatalogoItem[] {
  return items.filter((item) => item.catalogo === catalogo);
}

/** Número de entidades que referencian un registro del catálogo. */
export function contarReferencias(item: CatalogoItem, estado: EstadoSisgesst): number {
  const nombreNormalizado = normalizar(item.nombre);
  switch (item.catalogo) {
    case 'estandares':
      return estado.estandares.filter((estandar) => normalizar(estandar.nombre) === nombreNormalizado).length;
    case 'resoluciones':
    case 'requisitos-legales':
      return estado.requisitos.filter((requisito) => normalizar(requisito.norma) === nombreNormalizado).length;
    case 'categorias-peligro':
      return estado.peligros.filter(
        (peligro) => normalizar(NOMBRE_CATEGORIA_PELIGRO[peligro.categoria] ?? '') === nombreNormalizado
      ).length;
    case 'peligros':
      return estado.peligros.filter((peligro) => normalizar(peligro.descripcion).includes(nombreNormalizado)).length;
    case 'medidas':
      return estado.controles.filter(
        (control) => normalizar(NOMBRE_TIPO_CONTROL[control.tipo] ?? '') === nombreNormalizado
      ).length;
    case 'frecuencias':
      return estado.tareas.filter((tarea) => normalizar(tarea.frecuencia) === nombreNormalizado).length;
    case 'tipos-indicador':
      return NOMBRES_INDICADORES.has(item.nombre) ? 1 : 0;
    default:
      return 0;
  }
}

export interface ValidacionCatalogo {
  nombre: string | null;
  descripcion: string | null;
}

/** Valida campos obligatorios y unicidad dentro del catálogo. */
export function validarCatalogo(
  valores: { nombre: string; descripcion: string },
  existentes: readonly CatalogoItem[],
  catalogo: CatalogoId,
  idEditado?: string
): ValidacionCatalogo {
  const errores: ValidacionCatalogo = { nombre: null, descripcion: null };
  const nombre = valores.nombre.trim();
  const descripcion = valores.descripcion.trim();

  if (nombre.length < 3) {
    errores.nombre = 'El nombre debe tener al menos 3 caracteres.';
  } else {
    const duplicado = existentes.some(
      (item) =>
        item.catalogo === catalogo && item.id !== idEditado && normalizar(item.nombre) === normalizar(nombre)
    );
    if (duplicado) errores.nombre = 'Ya existe un registro con ese nombre en este catálogo.';
  }

  if (descripcion.length < 5) {
    errores.descripcion = 'La descripción debe tener al menos 5 caracteres.';
  }

  return errores;
}
