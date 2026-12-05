# Plan de Evolución — F5 Ghost 3D (Edición Móvil Infinita)

## 1. Objetivo Técnico y Creativo
Elevar **F5 Ghost 3D** dentro de `sisgesst-mobile` (`src/game/f5Ghost.ts` y `src/components/juego/*`) a una experiencia arcade **cyber-futurista a 60 FPS constantes**, con modo infinito progresivo, físicas de salto refinadas, sistema **Near-Miss + Turbo**, **Garaje con impacto físico real**, **Cyber-Radio reactivo** y **Ranking Top 5** persistente.

---

## 2. Diagrama del Game Loop, Estados de Moto y Obstáculos

```mermaid
flowchart LR
  subgraph MENU["Pre-Carrera (MenuCarrera)"]
    GARAGE["Garaje Táctico\n(Specter V4 · Valkyrie GT · Titan SST)"]
    RADIO["Cyber-Radio\n(Pulso rítmico BPM en HUD/Pista)"]
    RANK["Ranking Top 5\n(AsyncStorage)"]
  end

  subgraph LOOP["Game Loop 60 FPS (requestAnimationFrame -> avanzarCarrera)"]
    INPUT["Entrada Táctil / Swipe\n+ Buffer Salto & Coyote Time"]
    PHYSICS["Física de Moto\nGravedad Asimétrica + Banking + FOV/Perspectiva Dinámica"]
    SPAWN["Generador Procedural Justo\nBarreras · Drones de Carga · Rampas · Celdas EPP"]
    COLLISION["Detector de Proximidad y Colisión"]
  end

  subgraph EVENTS["Eventos Reactivos y Telemetría"]
    NEARMISS["Near-Miss (Roce Peligroso)\n+Combo x2..x5 + Carga Turbo + Destello HUD"]
    TURBO["Modo Overdrive / Turbo\nEscudo Temporal + Velocidad + Speed Lines"]
    LANDING["Aterrizaje Limpio\nDestello en Pista + Bono de Velocidad"]
    HIT["Impacto -> Pausa Activa Bienestar SST\nRecupera Vida al Acertar"]
  end

  GARAGE --> LOOP
  RADIO --> LOOP
  INPUT --> PHYSICS
  PHYSICS --> SPAWN
  SPAWN --> COLLISION
  COLLISION -->|Carril adyacente cercano| NEARMISS
  NEARMISS -->|Turbo >= 50%| TURBO
  PHYSICS -->|Fin de salto| LANDING
  COLLISION -->|Choque directo sin Turbo| HIT
  COLLISION -->|Vida == 0| RANK
```

---

## 3. Ejes de Implementación (Cero Asignaciones Pesadas por Frame)

1. **Sensación de Velocidad Extrema (`PistaNeon.tsx` y `F5GhostGame.tsx`):**
   - Perspectiva dinámica que se expande al acelerar o activar **Turbo**, vibración sutil de cámara a alta velocidad y líneas de velocidad (*speed lines*) laterales.
   - Horizonte enriquecido con **anillos de acreción de rotación diferencial** en el agujero negro, **arcos/monolitos cyber-industriales** sincronizados con la velocidad, edificios neón iluminados y tráfico aéreo de naves/carros.
2. **Moto Deportiva y Piloto Reactivos (`MotoGhost.tsx`):**
   - Inclinación (*banking*) fluida de chasis y piloto al cambiar de carril, brillo emisivo reactivo en propulsores y rueda según RPM/Turbo, colores dinámicos según la moto elegida en el **Garaje** y onda de destello al aterrizar de un salto.
3. **Mecánicas Adictivas (`src/game/f5Ghost.ts` y `useCarrera.ts`):**
   - **Gravedad asimétrica + Buffer/Coyote de salto:** ascenso ágil (`< 42%` del ciclo) y descenso firme con impulso de velocidad al aterrizar.
   - **Obstáculos lógicos y legibles:** sin rejas láser injustas; se incorporan **Drones/Vehículos de Carga** esquivables lateralmente, **Barreras Industriales** saltables, **Rampas de Impulso** y **Celdas de Energía**, garantizando siempre carriles libres y amplio margen de maniobra.
   - **Sistema Near-Miss y Turbo:** pasar junto a un obstáculo en carril contiguo activa *ROCE TÁCTICO*, incrementa el multiplicador (`x2`, `x3`, `x5`) y recarga la barra de **Turbo** activable desde el HUD.
   - **Garaje + Cyber-Radio:** 3 configuraciones reales de moto persistidas en `AsyncStorage` y selector de emisora sintética visual/rítmica que hace pulsar sutilmente el HUD y los bordes neón.
