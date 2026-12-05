# Plan Fase 2 — Gemelo 3D táctil, Puente Sync QR, Gamificación SST↔F5 Ghost y Blindaje APK

Regla de oro: **no se duplica estado**. Todo se deriva de `useSstStore` (`estado`, `hallazgos`, `puntuacionJuego`) con funciones puras.

## Archivos nuevos
| Archivo | Rol | Conexión con el store |
| :--- | :--- | :--- |
| `src/data/zonasPlanta.ts` | 5 zonas de planta y mapa categoría GTC-45 → zona | Solo constantes |
| `src/utils/riesgoZonas.ts` | `calcularRiesgoPorZona()` (peor nivel GTC-45 por zona) | Lee `estado` + `valorarPeligros` |
| `src/components/gemelo/PlantaIsometrica3D.tsx` | Planta cyber-industrial pseudo-3D (SVG, rotación/zoom, auras animadas) | Props derivadas, sin estado global |
| `src/components/gemelo/TarjetaZonaHud.tsx` | HUD flotante: peligros, Inspección Rápida y What-If | `simularMitigacionGtc45` |
| `src/utils/syncBridge.ts` | Resumen QR compacto, checksum FNV-1a, validación e importación | `generarPaqueteSync()` + `despachar` |
| `src/components/sync/SyncBridgeModal.tsx` | Modal QR / JSON firmado / importación | Store (lectura) + `marcarColaExportada` |
| `src/utils/gamificacionSst.ts` | `calcularBonosSst()` → créditos Overdrive y desbloqueos | Lee `estado` + `hallazgos` |
| `src/components/ui/ErrorBoundaryTactico.tsx` | ErrorBoundary Xbox Matrix | — |

## Archivos modificados
- `app/gemelo.tsx` (escena 3D + HUD; conserva registro de pines).
- `app/informe.tsx` (desglose PHVA, top riesgos con 5 controles, Share, botón Sync).
- `src/components/portada/Portada.tsx` (acceso a Sync).
- `src/game/f5Ghost.ts` (parámetro opcional `bonos`; escudo inicial; física central intacta).
- `useCarrera.ts`, `MenuCarrera.tsx`, `F5GhostGame.tsx` (aplican bonos y badge).
- `FondoMatrixTactico.tsx`, `HeroOrbital.tsx` (animaciones se detienen al perder foco).
- `app/_layout.tsx` (ErrorBoundary), `app.json` (pre-vuelo), `src/types/sst.ts` (`ZonaPlantaId` ampliado).

```mermaid
flowchart LR
  STORE[useSstStore] --> RZ[riesgoZonas] --> PLANTA[PlantaIsometrica3D] --> HUD[TarjetaZonaHud]
  STORE --> SYNC[syncBridge + SyncBridgeModal]
  STORE --> GAM[gamificacionSst] --> CARRERA[useCarrera / MenuCarrera]
  SYNC -- importación --> STORE
```
