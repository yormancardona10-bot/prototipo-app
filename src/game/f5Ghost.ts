// Motor V3 de "F5 Ghost 3D · Autopista Cyber-Industrial Infinita" (60 FPS, cero láseres).
// Características clave:
// - Puente ensanchado (FACTOR_ANCHO_CARRIL = 0.37) y hitboxes compactas a favor del jugador.
// - Curva de dificultad progresiva en 4 fases de distancia (0–500, 500–1500, 1500–3000, +3000 m).
// - Obstáculos físicos sin láseres: Contenedores Blindados, Barreras Tácticas saltables,
//   Drones Interceptores Móviles (anuncian giro 0.8 s antes) y Convoyes Escalonados.
// - Recuperador de Vida / Escudo Vital (+30 % integridad o +1 escudo si está al 100 %).
// - Garantía estricta de ruta libre o saltable en cada oleada.

export const CARRILES = 3;
export const META_METROS = 1500;
export const TIEMPO_LIMITE = 90;
export const Z_JUGADOR = 5;
export const Z_VISTA = 56;
export const Z_SPAWN = 54;
export const PERSPECTIVA = 0.095;
export const FACTOR_ANCHO_CARRIL = 0.37;

// Hitboxes calibradas a favor del jugador
export const HITBOX_OBSTACULO = 0.36;
export const HITBOX_COLECCIONABLE = 0.56;

export const VELOCIDAD_INICIAL = 16;
export const VELOCIDAD_MAXIMA = 60;
export const ACELERACION = 0.36;
export const DURACION_SALTO = 0.88;
export const DURACION_SALTO_RAMPA = 1.28;

export const VIDA_MAXIMA = 100;
export const DANO_CONTENEDOR = 26;
export const DANO_INTERCEPTOR = 24;
export const DANO_BARRERA = 18;
export const VIDA_POR_CELDA = 5;
export const PORCENTAJE_RECUPERADOR = 0.3;
export const VIDA_POR_ACIERTO = 20;
export const PUNTOS_POR_ACIERTO = 110;

export type MotoId = 'specter' | 'valkyrie' | 'titan';
export type EmisoraRadioId = 'synthwave' | 'industrial' | 'off';
export type NumeroFase = 1 | 2 | 3 | 4;

export interface InfoFaseDificultad {
  numero: NumeroFase;
  codigo: string;
  nombre: string;
  color: string;
  factorVelocidad: number;
  factorPuntos: number;
  intervaloMin: number;
  intervaloBase: number;
}

export const FASES_DIFICULTAD: Record<NumeroFase, InfoFaseDificultad> = {
  1: {
    numero: 1,
    codigo: 'F1 · PERIMETRAL',
    nombre: 'Tráfico Perimetral',
    color: '#22C55E',
    factorVelocidad: 0.86,
    factorPuntos: 1.0,
    intervaloMin: 2.35,
    intervaloBase: 3.3,
  },
  2: {
    numero: 2,
    codigo: 'F2 · CONVOY',
    nombre: 'Convoy en Movimiento',
    color: '#22D3EE',
    factorVelocidad: 0.98,
    factorPuntos: 1.15,
    intervaloMin: 2.0,
    intervaloBase: 2.85,
  },
  3: {
    numero: 3,
    codigo: 'F3 · BLOQUEO',
    nombre: 'Bloqueo Táctico',
    color: '#F59E0B',
    factorVelocidad: 1.08,
    factorPuntos: 1.3,
    intervaloMin: 1.75,
    intervaloBase: 2.45,
  },
  4: {
    numero: 4,
    codigo: 'F4 · OVERDRIVE',
    nombre: 'Protocolo Overdrive',
    color: '#E879F9',
    factorVelocidad: 1.18,
    factorPuntos: 1.55,
    intervaloMin: 1.5,
    intervaloBase: 2.15,
  },
};

export function obtenerFaseDificultad(distancia: number): InfoFaseDificultad {
  if (distancia >= 3000) return FASES_DIFICULTAD[4];
  if (distancia >= 1500) return FASES_DIFICULTAD[3];
  if (distancia >= 500) return FASES_DIFICULTAD[2];
  return FASES_DIFICULTAD[1];
}

export interface ConfigMoto {
  id: MotoId;
  nombre: string;
  rol: string;
  colorPrimario: string;
  colorSecundario: string;
  velocidadMax: number;
  aceleracion: number;
  agilidadCarril: number;
  factorTurbo: number;
  vidaMaxima: number;
  /** Barras comparativas normalizadas 0..100 para el Cyber-Garage */
  stats: {
    velocidad: number;
    agilidad: number;
    blindaje: number;
    recargaTurbo: number;
  };
}

export const CATALOGO_MOTOS: Record<MotoId, ConfigMoto> = {
  specter: {
    id: 'specter',
    nombre: 'Specter V4',
    rol: 'Equilibrada · Precisión orbital',
    colorPrimario: '#22D3EE',
    colorSecundario: '#A855F7',
    velocidadMax: 54,
    aceleracion: 0.36,
    agilidadCarril: 14.5,
    factorTurbo: 1.05,
    vidaMaxima: 100,
    stats: { velocidad: 78, agilidad: 80, blindaje: 76, recargaTurbo: 75 },
  },
  valkyrie: {
    id: 'valkyrie',
    nombre: 'Valkyrie GT',
    rol: 'Velocidad punta · Giro hiperreactivo',
    colorPrimario: '#A3E635',
    colorSecundario: '#22D3EE',
    velocidadMax: 62,
    aceleracion: 0.45,
    agilidadCarril: 18.5,
    factorTurbo: 1.18,
    vidaMaxima: 90,
    stats: { velocidad: 96, agilidad: 95, blindaje: 64, recargaTurbo: 84 },
  },
  titan: {
    id: 'titan',
    nombre: 'Titan SST',
    rol: 'Chasis pesado · Blindaje & Nitro+',
    colorPrimario: '#F59E0B',
    colorSecundario: '#38BDF8',
    velocidadMax: 50,
    aceleracion: 0.32,
    agilidadCarril: 12.2,
    factorTurbo: 1.42,
    vidaMaxima: 130,
    stats: { velocidad: 68, agilidad: 66, blindaje: 98, recargaTurbo: 95 },
  },
};

export interface EmisoraCyberRadio {
  id: EmisoraRadioId;
  nombre: string;
  genero: string;
  bpm: number;
  color: string;
}

export const EMISORAS_RADIO: readonly EmisoraCyberRadio[] = [
  { id: 'synthwave', nombre: 'FM 88.4 Outrun', genero: 'Synthwave Orbital', bpm: 124, color: '#E879F9' },
  { id: 'industrial', nombre: 'FM 96.0 Reactor', genero: 'Cyber-Industrial', bpm: 138, color: '#A3E635' },
  { id: 'off', nombre: 'Silencio Táctico', genero: 'Sin pulso de radio', bpm: 0, color: '#64748B' },
];

export type FaseCarrera = 'jugando' | 'resultado';
export type MotivoFin = 'meta' | 'destruido' | 'tiempo';
export type TipoEntidad =
  | 'contenedor'
  | 'barrera'
  | 'interceptor'
  | 'celda'
  | 'recuperador'
  | 'rampa';

export interface EntidadCarrera {
  id: number;
  tipo: TipoEntidad;
  carril: number;
  carrilDestino: number;
  carrilVisual: number;
  /** Dirección anunciada 0.8 s antes en drones interceptores (-1 izq, 1 der, 0 recto) */
  avisoGiro: -1 | 0 | 1;
  tiempoHastaGiro: number;
  giroIniciado: boolean;
  z: number;
  resuelta: boolean;
}

export interface EstadoCarrera {
  fase: FaseCarrera;
  motoId: MotoId;
  faseDificultad: NumeroFase;
  tiempo: number;
  distancia: number;
  velocidad: number;
  velocidadPico: number;
  carril: number;
  carrilVisual: number;
  vida: number;
  vidaMax: number;
  combo: number;
  maxCombo: number;
  multiplicador: number;
  turbo: number;
  escudos: number;
  factorRecarga: number;
  pinturaNeon: boolean;
  turboActivo: boolean;
  tiempoTurbo: number;
  saltando: boolean;
  tiempoSalto: number;
  duracionSalto: number;
  alturaSalto: number;
  bufferSalto: number;
  tiempoSueloReciente: number;
  destelloAterrizaje: number;
  entidades: EntidadCarrera[];
  siguienteSpawn: number;
  siguienteId: number;
  puntosBonos: number;
  celdas: number;
  recuperadores: number;
  rampas: number;
  choques: number;
  esquivas: number;
  roces: number;
  preguntasBienestar: number;
  aciertosBienestar: number;
  motivoFin: MotivoFin | null;
}

export type EventoJuego =
  | { tipo: 'choque'; dano: number }
  | { tipo: 'celda'; puntos: number }
  | { tipo: 'recuperador'; curacion: number; escudoExtra: boolean; puntos: number }
  | { tipo: 'rampa'; puntos: number }
  | { tipo: 'salto'; puntos: number }
  | { tipo: 'aterrizaje'; puntos: number }
  | { tipo: 'esquiva'; puntos: number }
  | { tipo: 'roce'; puntos: number; multiplicador: number }
  | { tipo: 'cambioFase'; fase: InfoFaseDificultad }
  | { tipo: 'turbo' }
  | { tipo: 'escudoTurbo'; puntos: number }
  | { tipo: 'derrota' };

export function calcularMultiplicador(combo: number): number {
  if (combo >= 10) return 5;
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}

export interface BonosJuego {
  pinturaNeon: boolean;
  nitroPlus: boolean;
  escudosIniciales: number;
}

export const SIN_BONOS_JUEGO: BonosJuego = {
  pinturaNeon: false,
  nitroPlus: false,
  escudosIniciales: 0,
};

export function crearEstadoCarrera(
  motoId: MotoId = 'specter',
  bonos: BonosJuego = SIN_BONOS_JUEGO
): EstadoCarrera {
  const cfg = CATALOGO_MOTOS[motoId] ?? CATALOGO_MOTOS.specter;
  return {
    fase: 'jugando',
    motoId: cfg.id,
    faseDificultad: 1,
    tiempo: 0,
    distancia: 0,
    velocidad: VELOCIDAD_INICIAL,
    velocidadPico: VELOCIDAD_INICIAL,
    carril: 1,
    carrilVisual: 1,
    vida: cfg.vidaMaxima,
    vidaMax: cfg.vidaMaxima,
    combo: 0,
    maxCombo: 0,
    multiplicador: 1,
    turbo: bonos.nitroPlus ? 60 : 25,
    escudos:
      bonos.escudosIniciales > 0 ? bonos.escudosIniciales + (cfg.id === 'titan' ? 1 : 0) : 0,
    factorRecarga: bonos.nitroPlus ? 1.35 : 1,
    pinturaNeon: bonos.pinturaNeon,
    turboActivo: false,
    tiempoTurbo: 0,
    saltando: false,
    tiempoSalto: 0,
    duracionSalto: DURACION_SALTO,
    alturaSalto: 0,
    bufferSalto: 0,
    tiempoSueloReciente: 0.15,
    destelloAterrizaje: 0,
    entidades: [],
    siguienteSpawn: 2.2,
    siguienteId: 1,
    puntosBonos: 0,
    celdas: 0,
    recuperadores: 0,
    rampas: 0,
    choques: 0,
    esquivas: 0,
    roces: 0,
    preguntasBienestar: 0,
    aciertosBienestar: 0,
    motivoFin: null,
  };
}

export function moverCarril(estado: EstadoCarrera, direccion: -1 | 1): boolean {
  if (estado.fase !== 'jugando') return false;
  const nuevo = Math.max(0, Math.min(CARRILES - 1, estado.carril + direccion));
  if (nuevo === estado.carril) return false;
  estado.carril = nuevo;
  return true;
}

export function iniciarSalto(
  estado: EstadoCarrera,
  duracion = DURACION_SALTO,
  forzarRampa = false
): boolean {
  if (estado.fase !== 'jugando') return false;

  if (forzarRampa) {
    estado.saltando = true;
    estado.tiempoSalto = 0;
    estado.duracionSalto = duracion;
    estado.alturaSalto = Math.max(estado.alturaSalto, 0.08);
    estado.bufferSalto = 0;
    return true;
  }

  if (estado.saltando && estado.tiempoSueloReciente <= 0) {
    const restante = estado.duracionSalto - estado.tiempoSalto;
    if (restante <= 0.24) {
      estado.bufferSalto = 0.24;
    }
    return false;
  }

  estado.saltando = true;
  estado.tiempoSalto = 0;
  estado.duracionSalto = duracion;
  estado.alturaSalto = 0;
  estado.tiempoSueloReciente = 0;
  estado.bufferSalto = 0;
  return true;
}

export function activarTurbo(estado: EstadoCarrera): boolean {
  if (estado.fase !== 'jugando' || estado.turboActivo || estado.turbo < 50) {
    return false;
  }
  const proporcion = estado.turbo / 100;
  estado.turboActivo = true;
  estado.tiempoTurbo = 3.0 + proporcion * 2.5;
  estado.turbo = 0;
  return true;
}

export interface DesglosePuntos {
  distancia: number;
  bonos: number;
  tiempo: number;
  vida: number;
  total: number;
}

export function calcularPuntosFinales(estado: EstadoCarrera): DesglosePuntos {
  const baseDistancia = Math.round(estado.distancia * 1.35);
  const bonos = Math.round(estado.puntosBonos);
  const bonoSupervivencia = Math.round(estado.tiempo * 7 + estado.roces * 40);
  const bonoCombo = estado.maxCombo * 28 + estado.faseDificultad * 120;
  return {
    distancia: baseDistancia,
    bonos,
    tiempo: bonoSupervivencia,
    vida: bonoCombo,
    total: baseDistancia + bonos + bonoSupervivencia + bonoCombo,
  };
}

export function aplicarRespuestaBienestar(
  estado: EstadoCarrera,
  correcta: boolean
): { vida: number; puntos: number } {
  estado.preguntasBienestar += 1;
  if (!correcta) return { vida: 0, puntos: 0 };

  estado.aciertosBienestar += 1;
  const vidaAntes = estado.vida;
  estado.vida = Math.min(estado.vidaMax, estado.vida + VIDA_POR_ACIERTO);
  estado.turbo = Math.min(100, estado.turbo + 25);
  estado.puntosBonos += PUNTOS_POR_ACIERTO;
  estado.combo += 1;
  estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
  estado.multiplicador = calcularMultiplicador(estado.combo);

  return {
    vida: estado.vida - vidaAntes,
    puntos: PUNTOS_POR_ACIERTO,
  };
}

function curvaSaltoAsimetrica(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  const pico = 0.42;
  if (p < pico) {
    const t = p / pico;
    return 1 - (1 - t) * (1 - t);
  }
  const t = (p - pico) / (1 - pico);
  return Math.max(0, 1 - t * t);
}

export function avanzarCarrera(estado: EstadoCarrera, dt: number): EventoJuego[] {
  const eventos: EventoJuego[] = [];
  if (estado.fase !== 'jugando') return eventos;

  const cfg = CATALOGO_MOTOS[estado.motoId] ?? CATALOGO_MOTOS.specter;
  const paso = Math.max(0, Math.min(0.05, dt));
  estado.tiempo += paso;

  // Transición reactiva de Fase de Dificultad
  const infoFase = obtenerFaseDificultad(estado.distancia);
  if (infoFase.numero !== estado.faseDificultad) {
    estado.faseDificultad = infoFase.numero;
    eventos.push({ tipo: 'cambioFase', fase: infoFase });
  }

  if (estado.turboActivo) {
    estado.tiempoTurbo -= paso;
    if (estado.tiempoTurbo <= 0) {
      estado.turboActivo = false;
      estado.tiempoTurbo = 0;
    }
  } else {
    estado.turbo = Math.min(
      100,
      estado.turbo + paso * 2.4 * cfg.factorTurbo * estado.factorRecarga
    );
  }

  const extraDist = estado.distancia > 3000 ? Math.min(8, (estado.distancia - 3000) / 800) : 0;
  const topeVelocidad =
    cfg.velocidadMax * infoFase.factorVelocidad + extraDist + (estado.turboActivo ? 15 : 0);
  const accelActual = cfg.aceleracion * (estado.turboActivo ? 2.5 : 1.05);

  if (estado.velocidad < topeVelocidad) {
    estado.velocidad = Math.min(topeVelocidad, estado.velocidad + accelActual * paso);
  } else {
    estado.velocidad = Math.max(topeVelocidad, estado.velocidad - 11 * paso);
  }
  if (estado.velocidad > estado.velocidadPico) {
    estado.velocidadPico = estado.velocidad;
  }

  const avance = estado.velocidad * paso;
  estado.distancia += avance;

  if (estado.destelloAterrizaje > 0) {
    estado.destelloAterrizaje = Math.max(0, estado.destelloAterrizaje - paso * 2.8);
  }
  if (estado.bufferSalto > 0) {
    estado.bufferSalto = Math.max(0, estado.bufferSalto - paso);
  }

  if (estado.saltando) {
    estado.tiempoSalto += paso;
    const progreso = estado.tiempoSalto / estado.duracionSalto;
    if (progreso >= 1) {
      estado.saltando = false;
      estado.alturaSalto = 0;
      estado.tiempoSueloReciente = 0.14;
      estado.destelloAterrizaje = 1;
      estado.velocidad = Math.min(topeVelocidad + 2, estado.velocidad + 1.5);
      const ptsAterrizaje = Math.round(15 * estado.multiplicador * infoFase.factorPuntos);
      estado.puntosBonos += ptsAterrizaje;
      eventos.push({ tipo: 'aterrizaje', puntos: ptsAterrizaje });

      if (estado.bufferSalto > 0) {
        iniciarSalto(estado, DURACION_SALTO);
      }
    } else {
      estado.alturaSalto = curvaSaltoAsimetrica(progreso);
    }
  } else if (estado.tiempoSueloReciente > 0) {
    estado.tiempoSueloReciente = Math.max(0, estado.tiempoSueloReciente - paso);
  }

  estado.carrilVisual +=
    (estado.carril - estado.carrilVisual) * Math.min(1, paso * cfg.agilidadCarril);

  // Avance y cinemática de Drones Interceptores con aviso luminoso 0.8 s antes
  for (let i = 0; i < estado.entidades.length; i++) {
    const ent = estado.entidades[i];
    ent.z -= avance;

    if (ent.tipo === 'interceptor' && ent.carrilDestino !== ent.carril) {
      const tiempoImpacto = Math.max(0, (ent.z - Z_JUGADOR) / Math.max(12, estado.velocidad));
      // Ventana de anuncio luminoso: 0.8 s antes de ejecutar el desplazamiento (aprox 1.65s..0.85s antes del jugador)
      if (tiempoImpacto <= 1.75 && !ent.giroIniciado) {
        ent.avisoGiro = ent.carrilDestino > ent.carril ? 1 : -1;
        ent.tiempoHastaGiro = Math.max(0, ent.tiempoHastaGiro - paso);
        if (ent.tiempoHastaGiro <= 0) {
          ent.giroIniciado = true;
        }
      }
      if (ent.giroIniciado) {
        ent.carrilVisual += (ent.carrilDestino - ent.carrilVisual) * Math.min(1, paso * 6.5);
        if (Math.abs(ent.carrilDestino - ent.carrilVisual) < 0.04) {
          ent.carrilVisual = ent.carrilDestino;
          ent.avisoGiro = 0;
        }
      }
    }
  }

  const factorPts = (estado.turboActivo ? 2 : 1) * infoFase.factorPuntos;
  const restantes: EntidadCarrera[] = [];

  for (let i = 0; i < estado.entidades.length; i++) {
    const entidad = estado.entidades[i];
    if (entidad.resuelta) continue;

    if (entidad.z > Z_JUGADOR) {
      restantes.push(entidad);
      continue;
    }

    entidad.resuelta = true;
    const distLateral = Math.abs(entidad.carrilVisual - estado.carrilVisual);

    if (entidad.tipo === 'celda') {
      if (distLateral <= HITBOX_COLECCIONABLE) {
        const puntos = Math.round((50 + estado.combo * 4) * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        estado.celdas += 1;
        estado.vida = Math.min(estado.vidaMax, estado.vida + VIDA_POR_CELDA);
        estado.turbo = Math.min(100, estado.turbo + 14 * cfg.factorTurbo);
        eventos.push({ tipo: 'celda', puntos });
      }
      continue;
    }

    if (entidad.tipo === 'recuperador') {
      if (distLateral <= HITBOX_COLECCIONABLE) {
        estado.recuperadores += 1;
        const puntos = Math.round(95 * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        if (estado.vida >= estado.vidaMax - 0.5) {
          estado.vida = estado.vidaMax;
          estado.escudos += 1;
          eventos.push({ tipo: 'recuperador', curacion: 0, escudoExtra: true, puntos });
        } else {
          const antes = estado.vida;
          const incremento = Math.round(estado.vidaMax * PORCENTAJE_RECUPERADOR);
          estado.vida = Math.min(estado.vidaMax, estado.vida + incremento);
          eventos.push({
            tipo: 'recuperador',
            curacion: Math.round(((estado.vida - antes) / estado.vidaMax) * 100),
            escudoExtra: false,
            puntos,
          });
        }
      }
      continue;
    }

    if (entidad.tipo === 'rampa') {
      if (distLateral <= HITBOX_COLECCIONABLE) {
        estado.combo += 1;
        estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
        estado.multiplicador = calcularMultiplicador(estado.combo);
        const puntos = Math.round(125 * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        estado.rampas += 1;
        estado.turbo = Math.min(100, estado.turbo + 16 * cfg.factorTurbo);
        iniciarSalto(estado, DURACION_SALTO_RAMPA, true);
        eventos.push({ tipo: 'rampa', puntos });
      }
      continue;
    }

    // Si pasa fuera de la hitbox compacta del jugador -> Esquiva o Near-Miss!
    if (distLateral > HITBOX_OBSTACULO) {
      estado.combo += 1;
      estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
      estado.multiplicador = calcularMultiplicador(estado.combo);
      estado.esquivas += 1;

      if (distLateral <= 1.18) {
        estado.roces += 1;
        estado.turbo = Math.min(100, estado.turbo + 18 * cfg.factorTurbo);
        const puntos = Math.round((48 + estado.combo * 6) * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        eventos.push({ tipo: 'roce', puntos, multiplicador: estado.multiplicador });
      } else {
        const puntos = Math.round(20 * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        eventos.push({ tipo: 'esquiva', puntos });
      }
      continue;
    }

    // Barrera baja superada con salto limpio
    if (entidad.tipo === 'barrera' && estado.saltando && estado.alturaSalto > 0.18) {
      estado.combo += 1;
      estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
      estado.multiplicador = calcularMultiplicador(estado.combo);
      estado.turbo = Math.min(100, estado.turbo + 14 * cfg.factorTurbo);
      const puntos = Math.round((90 + estado.combo * 8) * estado.multiplicador * factorPts);
      estado.puntosBonos += puntos;
      eventos.push({ tipo: 'salto', puntos });
      continue;
    }

    if (estado.turboActivo) {
      const puntos = Math.round(95 * estado.multiplicador * infoFase.factorPuntos);
      estado.puntosBonos += puntos;
      eventos.push({ tipo: 'escudoTurbo', puntos });
      continue;
    }

    if (estado.escudos > 0) {
      estado.escudos -= 1;
      eventos.push({ tipo: 'escudoTurbo', puntos: 0 });
      continue;
    }

    const dano =
      entidad.tipo === 'contenedor'
        ? DANO_CONTENEDOR
        : entidad.tipo === 'interceptor'
          ? DANO_INTERCEPTOR
          : DANO_BARRERA;
    estado.vida = Math.max(0, estado.vida - dano);
    estado.combo = 0;
    estado.multiplicador = 1;
    estado.choques += 1;
    estado.velocidad = Math.max(VELOCIDAD_INICIAL, estado.velocidad * 0.72);
    eventos.push({ tipo: 'choque', dano });
  }

  estado.entidades = restantes;

  if (estado.vida <= 0) {
    estado.vida = 0;
    estado.fase = 'resultado';
    estado.motivoFin = 'destruido';
    eventos.push({ tipo: 'derrota' });
    return eventos;
  }

  estado.siguienteSpawn -= paso;
  if (estado.siguienteSpawn <= 0) {
    generarOleadaPorFase(estado, infoFase);
    estado.siguienteSpawn = Math.max(
      infoFase.intervaloMin,
      infoFase.intervaloBase + Math.random() * 0.65
    );
  }

  return eventos;
}

function agregarEntidad(
  estado: EstadoCarrera,
  tipo: TipoEntidad,
  carril: number,
  z = Z_SPAWN,
  carrilDestino = carril
): void {
  estado.entidades.push({
    id: estado.siguienteId++,
    tipo,
    carril,
    carrilDestino,
    carrilVisual: carril,
    avisoGiro: 0,
    tiempoHastaGiro: 0.8,
    giroIniciado: false,
    z,
    resuelta: false,
  });
}

function carrilAleatorio(): number {
  return Math.floor(Math.random() * CARRILES);
}

function otroCarril(carril: number): number {
  const opciones = [0, 1, 2].filter((c) => c !== carril);
  return opciones[Math.floor(Math.random() * opciones.length)];
}

/**
 * Valida que nunca existan los 3 carriles cerrados por obstáculos altos (contenedor/interceptor)
 * en la misma franja de profundidad Z, garantizando 100 % de jugabilidad.
 */
function asegurarRutaLibre(estado: EstadoCarrera, zCentro: number): void {
  const ocupadosAltos = new Set<number>();
  for (let i = 0; i < estado.entidades.length; i++) {
    const e = estado.entidades[i];
    if (Math.abs(e.z - zCentro) < 9.5 && (e.tipo === 'contenedor' || e.tipo === 'interceptor')) {
      ocupadosAltos.add(e.carril);
      ocupadosAltos.add(e.carrilDestino);
    }
  }
  if (ocupadosAltos.size >= CARRILES) {
    // Convierte el último obstáculo alto en esa franja en una barrera baja saltable
    for (let i = estado.entidades.length - 1; i >= 0; i--) {
      const e = estado.entidades[i];
      if (Math.abs(e.z - zCentro) < 9.5 && (e.tipo === 'contenedor' || e.tipo === 'interceptor')) {
        e.tipo = 'barrera';
        e.carrilDestino = e.carril;
        e.avisoGiro = 0;
        break;
      }
    }
  }
}

/** Decide si spawnear un Recuperador de Vida según la integridad actual (< 65 % triplica probabilidad). */
function intentarSpawnRecuperador(estado: EstadoCarrera, carrilSeguro: number, z: number): boolean {
  const ratioVida = estado.vida / estado.vidaMax;
  const prob = ratioVida < 0.65 ? 0.42 : estado.faseDificultad >= 4 ? 0.18 : 0.12;
  if (Math.random() < prob) {
    agregarEntidad(estado, 'recuperador', carrilSeguro, z);
    return true;
  }
  return false;
}

function generarOleadaPorFase(estado: EstadoCarrera, fase: InfoFaseDificultad): void {
  const r = Math.random();

  // FASE 1 (0 – 500 m): Tráfico Perimetral — obstáculos individuales bien espaciados
  if (fase.numero === 1) {
    const carril = carrilAleatorio();
    const libre = otroCarril(carril);
    if (r < 0.45) {
      agregarEntidad(estado, 'barrera', carril);
      if (!intentarSpawnRecuperador(estado, libre, Z_SPAWN + 4)) {
        agregarEntidad(estado, 'celda', libre, Z_SPAWN + 4);
      }
    } else if (r < 0.78) {
      agregarEntidad(estado, 'contenedor', carril);
      agregarEntidad(estado, 'celda', libre, Z_SPAWN + 5);
    } else {
      agregarEntidad(estado, 'rampa', carril);
      agregarEntidad(estado, 'celda', carril, Z_SPAWN + 8);
    }
    asegurarRutaLibre(estado, Z_SPAWN);
    return;
  }

  // FASE 2 (500 – 1.500 m): Convoy en Movimiento — entran Drones Interceptores y diagonales suaves
  if (fase.numero === 2) {
    if (r < 0.36) {
      const origen = carrilAleatorio();
      const destino = origen === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1;
      const seguro = [0, 1, 2].find((c) => c !== origen && c !== destino) ?? 0;
      agregarEntidad(estado, 'interceptor', origen, Z_SPAWN, destino);
      if (!intentarSpawnRecuperador(estado, seguro, Z_SPAWN + 4)) {
        agregarEntidad(estado, 'celda', seguro, Z_SPAWN + 4);
      }
    } else if (r < 0.68) {
      // Convoy escalonado diagonal de 2 unidades (deja ruta abierta y premia Near-Miss)
      const izqADer = Math.random() < 0.5;
      agregarEntidad(estado, 'contenedor', izqADer ? 0 : 2, Z_SPAWN);
      agregarEntidad(estado, 'contenedor', 1, Z_SPAWN + 9.5);
      agregarEntidad(estado, 'celda', izqADer ? 2 : 0, Z_SPAWN + 4);
    } else if (r < 0.86) {
      const carril = carrilAleatorio();
      agregarEntidad(estado, 'barrera', carril, Z_SPAWN);
      intentarSpawnRecuperador(estado, carril, Z_SPAWN + 7);
    } else {
      const carril = carrilAleatorio();
      agregarEntidad(estado, 'rampa', carril, Z_SPAWN);
      agregarEntidad(estado, 'celda', carril, Z_SPAWN + 8);
    }
    asegurarRutaLibre(estado, Z_SPAWN);
    return;
  }

  // FASE 3 (1.500 – 3.000 m): Bloqueo Táctico — esquiva lateral + salto sobre barrera
  if (fase.numero === 3) {
    if (r < 0.38) {
      // 2 contenedores altos + 1 carril con barrera baja saltable (exige ir al carril y saltar!)
      const carrilSalto = carrilAleatorio();
      for (let c = 0; c < CARRILES; c++) {
        if (c === carrilSalto) {
          agregarEntidad(estado, 'barrera', c, Z_SPAWN);
        } else {
          agregarEntidad(estado, 'contenedor', c, Z_SPAWN);
        }
      }
      if (!intentarSpawnRecuperador(estado, carrilSalto, Z_SPAWN + 7)) {
        agregarEntidad(estado, 'celda', carrilSalto, Z_SPAWN + 7);
      }
    } else if (r < 0.7) {
      // Convoy escalonado completo en diagonal con celdas entre huecos
      const orden = Math.random() < 0.5 ? [0, 1, 2] : [2, 1, 0];
      agregarEntidad(estado, 'contenedor', orden[0], Z_SPAWN);
      agregarEntidad(estado, 'interceptor', orden[1], Z_SPAWN + 10, orden[0]);
      agregarEntidad(estado, 'barrera', orden[2], Z_SPAWN + 19);
      intentarSpawnRecuperador(estado, orden[2], Z_SPAWN + 4);
    } else {
      const libre = carrilAleatorio();
      const otro = otroCarril(libre);
      agregarEntidad(estado, 'interceptor', otro, Z_SPAWN, otro === 1 ? 0 : 1);
      agregarEntidad(estado, 'rampa', libre, Z_SPAWN + 5);
      agregarEntidad(estado, 'celda', libre, Z_SPAWN + 12);
    }
    asegurarRutaLibre(estado, Z_SPAWN);
    return;
  }

  // FASE 4 (+3.000 m): Protocolo Overdrive — alta velocidad, convoyes mixtos y botín estratégico
  if (r < 0.36) {
    const carrilLibre = carrilAleatorio();
    for (let c = 0; c < CARRILES; c++) {
      if (c === carrilLibre) continue;
      agregarEntidad(estado, c % 2 === 0 ? 'contenedor' : 'barrera', c, Z_SPAWN);
    }
    if (!intentarSpawnRecuperador(estado, carrilLibre, Z_SPAWN + 3)) {
      for (let i = 0; i < 2; i++) {
        agregarEntidad(estado, 'celda', carrilLibre, Z_SPAWN + 3 + i * 5);
      }
    }
  } else if (r < 0.72) {
    const origen = carrilAleatorio();
    const destino = otroCarril(origen);
    const tercer = [0, 1, 2].find((c) => c !== origen && c !== destino) ?? 1;
    agregarEntidad(estado, 'interceptor', origen, Z_SPAWN, destino);
    agregarEntidad(estado, 'barrera', tercer, Z_SPAWN + 6);
    if (!intentarSpawnRecuperador(estado, origen, Z_SPAWN + 11)) {
      agregarEntidad(estado, 'celda', origen, Z_SPAWN + 11);
    }
  } else {
    const cRampa = carrilAleatorio();
    const cCont = otroCarril(cRampa);
    agregarEntidad(estado, 'contenedor', cCont, Z_SPAWN);
    agregarEntidad(estado, 'rampa', cRampa, Z_SPAWN);
    if (!intentarSpawnRecuperador(estado, cRampa, Z_SPAWN + 8)) {
      agregarEntidad(estado, 'celda', cRampa, Z_SPAWN + 8);
    }
  }
  asegurarRutaLibre(estado, Z_SPAWN);
}
