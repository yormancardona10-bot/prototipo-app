// Composables de retroalimentación háptica para Expo (expo-haptics).
// Genera feedback táctil nativo en iOS y Android sin dependencias externas.

import * as Haptics from 'expo-haptics';

/** Impacto ligero (tap suave). */
export function impactoLigero(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** Impacto medio (click estándar). */
export function impactoMedio(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/** Impacto pesado (confirmación fuerte). */
export function impactoPesado(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/** Notificación de éxito. */
export function notificacionExito(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/** Notificación de advertencia. */
export function notificacionAdvertencia(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

/** Notificación de error. */
export function notificacionError(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}

/** Selección (para pickers, toggles). */
export function seleccion(): void {
  Haptics.selectionAsync();
}

/** Hook principal para usar en componentes. */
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

/** Feedback diferenciado según nivel de riesgo GTC-45. */
export function feedbackPorNivelRiesgo(nivel: 'I' | 'II' | 'III' | 'IV'): void {
  switch (nivel) {
    case 'I':
      impactoPesado(); // Crítico: feedback fuerte
      break;
    case 'II':
      impactoMedio(); // Alto: feedback medio
      break;
    case 'III':
      impactoLigero(); // Medio: feedback ligero
      break;
    case 'IV':
      seleccion(); // Seguro: feedback sutil
      break;
  }
}

/** Feedback para acciones de control (jerarquía GTC-45). */
export function feedbackControl(tipo: 'eliminacion' | 'sustitucion' | 'ingenieria' | 'administrativo' | 'epp'): void {
  switch (tipo) {
    case 'eliminacion':
    case 'sustitucion':
      impactoPesado(); // Mayor efectividad: confirmación fuerte
      break;
    case 'ingenieria':
      impactoMedio();
      break;
    case 'administrativo':
    case 'epp':
      impactoLigero(); // Menor efectividad: feedback sutil
      break;
  }
}