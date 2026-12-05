# Plan de Mejora Integral V3 — F5 Ghost 3D & Sistema UI SISGESST Mobile

## 1. Diagnóstico Ejecutivo (Fase 0)
- **Cero láseres residuales:** Verificado en todo `src/` y `app/`; la arquitectura V3 consolida obstáculos 100 % físicos e industriales.
- **Oportunidades en `F5 Ghost 3D`:** Ensanchar la calzada del puente suspendido, separar más los 3 carriles, ajustar *hitboxes* compactas a favor del jugador, poblar ambos flancos con una **metrópoli cyber-industrial** reciclada mediante *object pooling* estático, estructurar la progresión en **4 fases de distancia** e introducir **Drones Interceptores con aviso direccional (0.8 s)**, **Convoyes Escalonados** y el **Recuperador de Vida / Escudo Vital (+30 %)**.
- **Oportunidades en UI Global (`SISGESST Mobile`):** Unificar encabezados `SafeAreaView`, bordes *hairline* esmeralda/cian y botones con resorte `Animated.spring` también en las pantallas auxiliares (`cronograma.tsx`, `indicadores.tsx`, `procesos.tsx`, `catalogos.tsx`, `bienestar.tsx` y `_layout.tsx` de tabs), corrigiendo además el filtrado real por periodo en Indicadores y la sincronización por empresa en Cronograma.

---

## 2. Arquitectura V3 (60 FPS · Cero Duplicación de Estado)

```mermaid
flowchart TD
  subgraph GAME["F5 Ghost 3D V3 (60 FPS · Object Pooling)"]
    PHASES["Motor 4 Fases Progresivas\nF1 0-500m · F2 500-1500m · F3 1500-3000m · F4 +3000m"]
    OBS["Obstáculos Sin Láseres\nContenedor · Barrera · Interceptor Móvil (0.8s aviso) · Convoy"]
    HEAL["Núcleo Recuperador Vital\nProbabilidad x3 si vida < 65% · +30% Vida o +1 Escudo"]
    CITY["Puente Ancho + Metrópoli Lateral\nPool estático de rascacielos, antenas y rótulos con paralaje"]
    HUDG["HUD Segmentado + Cyber-Garage\nComparativa de 4 barras + Pulso de vida crítica + Controles ergonómicos"]
  end

  subgraph APP["Sistema de Diseño Cyber-Industrial Matrix"]
    KIT["ComponentesMatrixUi.tsx\nEncabezadoMatrix · BotonResorteMatrix · TarjetaHairlineMatrix"]
    VIEWS["Pantallas Unificadas\nPortada · Panel · Gemelo 3D · GTC-45 · PHVA · Informe · Inspección\nCronograma · Indicadores · Procesos · Catálogos · Bienestar"]
  end

  PHASES --> OBS --> CITY --> HUDG
  HEAL --> HUDG
  KIT --> VIEWS
```

---

## 3. Mapa Quirúrgico de Archivos

| Archivo | Intervención V3 |
| :--- | :--- |
| `src/game/f5Ghost.ts` | 4 fases dinámicas (`obtenerFaseDificultad`), hitbox compacta (`carrilVisual`), `contenedor`, `barrera`, `interceptor` (cambio lateral con preaviso de `0.8 s`), convoyes diagonales con validador de ruta libre y coleccionable `recuperador` (+30 % vida o +1 escudo). |
| `src/components/juego/EntidadNeon.tsx` | Mallas SVG memorizadas para Contenedor Blindado, Barrera con balizas ámbar, Dron Interceptor con direccional luminosa y Núcleo Hexagonal Recuperador esmeralda. |
| `src/components/juego/PistaNeon.tsx` | Puente más ancho con cables/pilares de suspensión y **pool estático preasignado** de rascacielos, torres industriales, ventanas iluminadas y rótulos holográficos reciclados por módulo de distancia. |
| `src/components/juego/useCarrera.ts` | Eventos `recuperador` y `cambioFase`, destello esmeralda de curación, registro de velocidad máxima y fase alcanzada. |
| `src/components/juego/F5GhostGame.tsx` | Separación amplia de carriles (`0.37`), HUD con integridad segmentada + pulso rojo crítico, insignia de Fase, velocímetro KM/H, destello verde de curación y controles ergonómicos. |
| `src/components/juego/MenuCarrera.tsx` & `ResultadoCarrera.tsx` | Tarjetas *Cyber-Garage* con 4 barras comparativas (*Velocidad, Agilidad, Blindaje, Recarga Turbo*) y telemetría completa post-carrera. |
| `src/components/ui/ComponentesMatrixUi.tsx` | Kit UI reutilizable (*hairline borders*, encabezados `SafeAreaView` y botones con resorte táctico). |
| `app/(tabs)/_layout.tsx`, `bienestar.tsx`, `cronograma.tsx`, `indicadores.tsx`, `procesos.tsx`, `catalogos.tsx` | Elevación visual completa a Cyber-Industrial Matrix, responsividad sin recortes y reactividad total con `useSstStore`. |
