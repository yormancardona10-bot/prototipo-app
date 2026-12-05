# Plan de Mejora Integral — SISGESST Mobile

## 1. Diagnóstico de Auditoría Inicial
Tras inspeccionar `package.json` (Expo SDK 58, React 19.3, React Native 0.88, Zustand 5, NativeWind 4, `expo-haptics`, `react-native-svg`), `app.json`, `src/stores/useSstStore.ts`, `src/utils/calculos.ts` y las vistas en `app/`:

1. **Bug visual detectado en semáforos SST:** `clasificarSemaforo()` devuelve tokens semánticos (`'seguro'`, `'aviso'`, `'critico'`) que se inyectaban directamente en `backgroundColor` de `StyleSheet` en `panel.tsx`, `phva.tsx` e `informe.tsx`. Se añadirá `hex` normativo (`#22C55E`, `#F59E0B`, `#EF4444`, `#38BDF8`).
2. **Jerarquía GTC-45 incompleta:** `planControles()` solo contemplaba 3 niveles; se expandirá a los **5 niveles normativos GTC-45** (*Eliminación, Sustitución, Control de Ingeniería, Controles Administrativos y EPP*) con simulación reactiva **What-If** de reducción de riesgo residual (`NR = NP × NC`).
3. **Portada (`Portada.tsx` y `HeroOrbital.tsx`):** Carecía de la atmósfera **Xbox Matrix** de la versión web (retícula técnica esmeralda, línea de escaneo y viñeta abisal) y los chips del núcleo orbital eran estáticos (`pointerEvents="none"`). Se transformará en una **Supernova Orbital 3D interactiva** con los 5 botones de módulos principales (*Centro de Mando, Gemelo 3D, Matriz GTC-45, Res. 0312 e Informe Ejecutivo*) y botones táctiles con brillo, resorte y respuesta háptica.
4. **Cola de Campo Offline-First (`inspeccion.tsx` y `useSstStore.ts`):** Los hallazgos se guardaban sin mostrar la cola local gestionable ni permitir exportar/compartir el paquete JSON listo para sincronizar con SISGESST Web.

---

## 2. Arquitectura y Flujo de Datos Offline-First

```mermaid
flowchart TD
  subgraph UI["Capa de Interfaz Cyber-Industrial (Expo Router)"]
    PORTADA["Portada Matrix + Supernova Orbital 3D\n(5 Módulos Interactivos)"]
    PANEL["N-01 Centro de Mando\n(KPIs Segmentados + Selector Empresa/Rol)"]
    GTC45["N-04 Laboratorio GTC-45\n(NR = NP x NC + Simulador What-If 5 Controles)"]
    PHVA["N-05 Autoevaluación Res. 0312\n(Ponderación PHVA Dinámica)"]
    INSP["Inspección en Campo\n(Validación + Cola Local + Exportación JSON)"]
    JUEGO["F5 Ghost 3D Mobile\n(Modo Infinito + Ranking Top 5)"]
  end

  subgraph LOGICA["Motor Normativo Puro (src/utils/calculos.ts)"]
    CALC_GTC["Motor GTC-45\nNP, NR, Aceptabilidad I-IV y Riesgo Residual"]
    CALC_PHVA["Motor Res. 0312\nPlanear 25% · Hacer 60% · Verificar 5% · Actuar 10%"]
    HAPTICS["Retroalimentación Háptica\n(expo-haptics en alertas críticas y cierres)"]
  end

  subgraph STORE["Estado Reactivo Global (Zustand + Middleware Persist)"]
    ZUSTAND["useSstStore\nestado · hallazgos · colaSync · puntuacionJuego"]
    REDUCER["Reductor Puro Inmutable\n(reducirEstado)"]
  end

  subgraph STORAGE["Persistencia Nativa 100% Offline"]
    ASYNC["AsyncStorage\nsisgesst-storage · hallazgos · ranking"]
    EXPORT["Paquete JSON Sincronizable\n(Share Nativo -> SISGESST Web)"]
  end

  PORTADA --> PANEL
  PORTADA --> GTC45
  PORTADA --> PHVA
  PORTADA --> JUEGO
  PANEL --> ZUSTAND
  GTC45 --> CALC_GTC
  GTC45 --> ZUSTAND
  PHVA --> CALC_PHVA
  PHVA --> ZUSTAND
  INSP --> CALC_GTC
  INSP --> ZUSTAND
  JUEGO --> ZUSTAND
  CALC_GTC --> HAPTICS
  CALC_PHVA --> HAPTICS
  ZUSTAND --> REDUCER
  ZUSTAND <--> ASYNC
  INSP --> EXPORT
```

---

## 3. Módulos a Intervenir (Sin Romper Rutas ni Compatibilidad APK)

| Módulo / Archivo | Mejora Técnica Planificada |
| :--- | :--- |
| `src/components/ui/FondoMatrixTactico.tsx` | Nuevo fondo reutilizable inspirado en `XboxMatrixBackground.vue` (retícula 32px, aurora esmeralda y haz de escaneo animado con `useNativeDriver`). |
| `src/components/portada/HeroOrbital.tsx` | Núcleo Supernova 3D interactivo con anillos contrarrotantes y **5 botones satelitales vivos** conectados a los módulos críticos. |
| `src/components/portada/Portada.tsx` | Rediseño responsivo y cómodo en cualquier pantalla, telemetría real desde Zustand, botones con resorte táctico, brillo neón y selector ágil de rol/empresa. |
| `src/utils/calculos.ts` | Corrección de `clasificarSemaforo().hex`, jerarquía completa de 5 controles GTC-45 contextualizados por peligro y simulador `simularMitigacionGtc45()`. |
| `src/types/sst.ts` & `src/stores/useSstStore.ts` | Metadatos de valoración GTC-45 y marca de tiempo/estado de sincronización en `HallazgoCampo`, acción `eliminarHallazgo`, actualización de peligros y generador de payload JSON sincronizable. |
| `app/gtc45.tsx` & `app/phva.tsx` | Alertas automáticas de aceptabilidad, barras de progreso segmentadas de precisión, simulador What-If interactivo con háptica de severidad y desglose PHVA reactivo. |
| `app/(tabs)/panel.tsx` & `app/(tabs)/inspeccion.tsx` | Selector rápido de empresa activa, barras segmentadas HUD, cola offline gestionable con plantillas rápidas en estado vacío y exportación nativa `Share` en JSON. |

---

## 4. Criterios de Verificación
- `npx tsc --noEmit` con **0 errores**.
- Validación de dependencias y configuración nativa compatible con compilación `.apk` (`eas build` / Gradle Android SDK 34).
