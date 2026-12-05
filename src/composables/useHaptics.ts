// Retroalimentación háptica ligera para Web (navigator.vibrate con fallback seguro).

function vibrar(patron: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(patron);
    }
  } catch {
    // Sin soporte de vibración en el navegador
  }
}

export function impactoLigero(): void {
  vibrar(8);
}

export function impactoMedio(): void {
  vibrar(14);
}

export function impactoPesado(): void {
  vibrar(26);
}

export function notificacionExito(): void {
  vibrar([10, 30, 12]);
}

export function notificacionAdvertencia(): void {
  vibrar([16, 40, 16]);
}

export function notificacionError(): void {
  vibrar([24, 35, 24, 35, 30]);
}

export function seleccion(): void {
  vibrar(5);
}

export function useHaptics() {
  return {
    ligero: impactoLigero,
    medio: impactoMedio,
    pesado: impactoPesado,
    exito: notificacionExito,
    advertencia: notificacionAdvertencia,
    error: notificacionError,
    seleccion,
  };
}

export function feedbackPorNivelRiesgo(nivel: 'I' | 'II' | 'III' | 'IV'): void {
  switch (nivel) {
    case 'I':
      impactoPesado();
      break;
    case 'II':
      impactoMedio();
      break;
    case 'III':
      impactoLigero();
      break;
    case 'IV':
      seleccion();
      break;
  }
}

export function feedbackControl(tipo: 'eliminacion' | 'sustitucion' | 'ingenieria' | 'administrativo' | 'epp'): void {
  switch (tipo) {
    case 'eliminacion':
    case 'sustitucion':
      impactoPesado();
      break;
    case 'ingenieria':
      impactoMedio();
      break;
    case 'administrativo':
    case 'epp':
      impactoLigero();
      break;
  }
}
