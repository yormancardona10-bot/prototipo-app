// Utilidades de formato puras (espejo de ../prototipo/src/lib/formato.ts).

/** Formatea número con separador de miles y decimales opcionales. */
export function formatearNumero(valor: number, decimales = 0): string {
  if (!isFinite(valor)) return '—';
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(valor);
}

/** Formatea entero con separador de miles. */
export function formatearEntero(valor: number): string {
  if (!isFinite(valor)) return '—';
  return new Intl.NumberFormat('es-CO').format(Math.round(valor));
}

/** Formatea porcentaje (0-100) con símbolo %. */
export function formatearPorcentaje(valor: number): string {
  if (!isFinite(valor)) return '—';
  return `${formatearNumero(valor, 1)} %`;
}

/** Formatea fecha actual en español colombiano. */
export function formatearFecha(fecha = new Date()): string {
  return fecha.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

/** Normaliza texto para búsqueda (minúsculas, sin acentos, sin espacios extra). */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita acentos
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Trunca texto con elipsis. */
export function truncar(texto: string, max: number): string {
  if (texto.length <= max) return texto;
  return texto.slice(0, max - 1) + '…';
}