// Motor V4 de "F5 Ghost 3D · Mega-Puente de 5 Carriles" (60 FPS).
// Características clave:
// - Calzada ampliada a 5 carriles (CARRILES = 5, CARRIL_CENTRO = 2) con hitboxes a favor del jugador.
// - 5 tipos de obstáculos progresivos: Barrera Táctica (saltable), Contenedor Blindado,
//   Dron Interceptor Móvil (aviso 0.8 s antes), Torreta de Plasma y Camión Convoy Blindado.
// - Escalado dinámico de oleadas y densidad de obstáculos a medida que avanza la distancia.
// - Garantía estricta de ruta libre o saltable en cada oleada para jugabilidad 100 % justa.

export const CARRILES = 5;
export const CARRIL_CENTRO = 2;
export const META_METROS = 1500;
export const TIEMPO_LIMITE = 90;
export const Z_JUGADOR = 5;
export const Z_VISTA = 58;
export const Z_SPAWN = 56;
export const PERSPECTIVA = 0.092;
export const FACTOR_ANCHO_CARRIL = 0.288;

// Hitboxes calibradas a favor del jugador
export const HITBOX_OBSTACULO = 0.36;
export const HITBOX_COLECCIONABLE = 0.58;

export const VELOCIDAD_INICIAL = 13.5;
export const VELOCIDAD_MAXIMA = 64;
export const ACELERACION = 0.34;
export const DURACION_SALTO = 0.88;
export const DURACION_SALTO_RAMPA = 1.28;

export const VIDA_MAXIMA = 100;
export const DANO_CONTENEDOR = 25;
export const DANO_INTERCEPTOR = 22;
export const DANO_TORRETA = 24;
export const DANO_CAMION = 28;
export const DANO_BARRERA = 16;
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
    codigo: 'F1 · INICIO',
    nombre: 'Bahía Esmeralda',
    color: '#22C55E',
    factorVelocidad: 0.62,
    factorPuntos: 1.0,
    intervaloMin: 2.15,
    intervaloBase: 2.85,
  },
  2: {
    numero: 2,
    codigo: 'F2 · CONVOY',
    nombre: 'Lagos Eléctricos',
    color: '#22D3EE',
    factorVelocidad: 0.78,
    factorPuntos: 1.25,
    intervaloMin: 1.65,
    intervaloBase: 2.25,
  },
  3: {
    numero: 3,
    codigo: 'F3 · BLOQUEO',
    nombre: 'Tormenta Ámbar',
    color: '#F59E0B',
    factorVelocidad: 0.94,
    factorPuntos: 1.5,
    intervaloMin: 1.28,
    intervaloBase: 1.72,
  },
  4: {
    numero: 4,
    codigo: 'F4 · OVERDRIVE',
    nombre: 'Eclipse Orbital',
    color: '#E879F9',
    factorVelocidad: 1.12,
    factorPuntos: 1.85,
    intervaloMin: 0.98,
    intervaloBase: 1.35,
  },
};

export function obtenerFaseDificultad(distancia: number): InfoFaseDificultad {
  if (distancia >= 2400) return FASES_DIFICULTAD[4];
  if (distancia >= 1250) return FASES_DIFICULTAD[3];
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
    velocidadMax: 56,
    aceleracion: 0.4,
    agilidadCarril: 16.5,
    factorTurbo: 1.08,
    vidaMaxima: 100,
    stats: { velocidad: 78, agilidad: 82, blindaje: 76, recargaTurbo: 76 },
  },
  valkyrie: {
    id: 'valkyrie',
    nombre: 'Valkyrie GT',
    rol: 'Velocidad punta · Giro hiperreactivo',
    colorPrimario: '#A3E635',
    colorSecundario: '#22D3EE',
    velocidadMax: 64,
    aceleracion: 0.48,
    agilidadCarril: 20.5,
    factorTurbo: 1.2,
    vidaMaxima: 90,
    stats: { velocidad: 96, agilidad: 96, blindaje: 64, recargaTurbo: 85 },
  },
  titan: {
    id: 'titan',
    nombre: 'Titan SST',
    rol: 'Chasis pesado · Blindaje & Nitro+',
    colorPrimario: '#F59E0B',
    colorSecundario: '#38BDF8',
    velocidadMax: 52,
    aceleracion: 0.36,
    agilidadCarril: 14.2,
    factorTurbo: 1.44,
    vidaMaxima: 130,
    stats: { velocidad: 70, agilidad: 68, blindaje: 98, recargaTurbo: 95 },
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
  { id: 'off', nombre: 'Silencio', genero: 'Sin pulso de radio', bpm: 0, color: '#64748B' },
];

export type FaseCarrera = 'jugando' | 'resultado';
export type MotivoFin = 'meta' | 'destruido' | 'tiempo';
export type TipoEntidad =
  | 'contenedor'
  | 'barrera'
  | 'interceptor'
  | 'torreta'
  | 'camion'
  | 'celda'
  | 'recuperador'
  | 'rampa';

export interface EntidadCarrera {
  id: number;
  tipo: TipoEntidad;
  carril: number;
  carrilDestino: number;
  carrilVisual: number;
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
  if (combo >= 12) return 5;
  if (combo >= 7) return 3;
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
    carril: CARRIL_CENTRO,
    carrilVisual: CARRIL_CENTRO,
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
    siguienteSpawn: 1.9,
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
    if (restante <= 0.26) {
      estado.bufferSalto = 0.26;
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
  estado.tiempoTurbo = 3.2 + proporcion * 2.5;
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
  const bonoSupervivencia = Math.round(estado.tiempo * 7 + estado.roces * 42);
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

function esObstaculoAlto(tipo: TipoEntidad): boolean {
  return tipo === 'contenedor' || tipo === 'interceptor' || tipo === 'torreta' || tipo === 'camion';
}

export function avanzarCarrera(estado: EstadoCarrera, dt: number): EventoJuego[] {
  const eventos: EventoJuego[] = [];
  if (estado.fase !== 'jugando') return eventos;

  const cfg = CATALOGO_MOTOS[estado.motoId] ?? CATALOGO_MOTOS.specter;
  const paso = Math.max(0, Math.min(0.05, dt));
  estado.tiempo += paso;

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
      estado.turbo + paso * 2.6 * cfg.factorTurbo * estado.factorRecarga
    );
  }

  const extraDist = estado.distancia > 2400 ? Math.min(11, (estado.distancia - 2400) / 620) : 0;
  // Rampa de velocidad ultra suave dentro de Fase 1 para no arrancar brusco
  const progresoInicio =
    infoFase.numero === 1 ? Math.min(1, estado.distancia / 480) : 1;
  const factorVelProgresivo =
    infoFase.numero === 1
      ? 0.44 + (infoFase.factorVelocidad - 0.44) * progresoInicio
      : infoFase.factorVelocidad;
  const topeVelocidad =
    cfg.velocidadMax * factorVelProgresivo + extraDist + (estado.turboActivo ? 15 : 0);
  const escalaAcel = infoFase.numero === 1 ? 0.65 : infoFase.numero === 2 ? 0.9 : 1.1;
  const accelActual = cfg.aceleracion * (estado.turboActivo ? 2.4 : escalaAcel);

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

  // Avance y cinemática de entidades (drones interceptores + camiones convoy más rápidos)
  for (let i = 0; i < estado.entidades.length; i++) {
    const ent = estado.entidades[i];
    const factorRelativo = ent.tipo === 'camion' ? 1.14 : 1;
    ent.z -= avance * factorRelativo;

    if (ent.tipo === 'interceptor' && ent.carrilDestino !== ent.carril) {
      const tiempoImpacto = Math.max(0, (ent.z - Z_JUGADOR) / Math.max(12, estado.velocidad));
      if (tiempoImpacto <= 1.75 && !ent.giroIniciado) {
        ent.avisoGiro = ent.carrilDestino > ent.carril ? 1 : -1;
        ent.tiempoHastaGiro = Math.max(0, ent.tiempoHastaGiro - paso);
        if (ent.tiempoHastaGiro <= 0) {
          ent.giroIniciado = true;
        }
      }
      if (ent.giroIniciado) {
        ent.carrilVisual += (ent.carrilDestino - ent.carrilVisual) * Math.min(1, paso * 6.8);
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
        const puntos = Math.round((55 + estado.combo * 4) * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        estado.celdas += 1;
        estado.vida = Math.min(estado.vidaMax, estado.vida + VIDA_POR_CELDA);
        estado.turbo = Math.min(100, estado.turbo + 15 * cfg.factorTurbo);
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
        const puntos = Math.round(130 * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        estado.rampas += 1;
        estado.turbo = Math.min(100, estado.turbo + 18 * cfg.factorTurbo);
        iniciarSalto(estado, DURACION_SALTO_RAMPA, true);
        eventos.push({ tipo: 'rampa', puntos });
      }
      continue;
    }

    // Esquiva o Near-Miss en autopista de 5 carriles
    if (distLateral > HITBOX_OBSTACULO) {
      estado.combo += 1;
      estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
      estado.multiplicador = calcularMultiplicador(estado.combo);
      estado.esquivas += 1;

      if (distLateral <= 1.18) {
        estado.roces += 1;
        estado.turbo = Math.min(100, estado.turbo + 17 * cfg.factorTurbo);
        const puntos = Math.round((50 + estado.combo * 6) * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        eventos.push({ tipo: 'roce', puntos, multiplicador: estado.multiplicador });
      } else {
        const puntos = Math.round(22 * estado.multiplicador * factorPts);
        estado.puntosBonos += puntos;
        eventos.push({ tipo: 'esquiva', puntos });
      }
      continue;
    }

    if (entidad.tipo === 'barrera' && estado.saltando && estado.alturaSalto > 0.16) {
      estado.combo += 1;
      estado.maxCombo = Math.max(estado.maxCombo, estado.combo);
      estado.multiplicador = calcularMultiplicador(estado.combo);
      estado.turbo = Math.min(100, estado.turbo + 15 * cfg.factorTurbo);
      const puntos = Math.round((95 + estado.combo * 8) * estado.multiplicador * factorPts);
      estado.puntosBonos += puntos;
      eventos.push({ tipo: 'salto', puntos });
      continue;
    }

    if (estado.turboActivo) {
      const puntos = Math.round(105 * estado.multiplicador * infoFase.factorPuntos);
      estado.puntosBonos += puntos;
      eventos.push({ tipo: 'escudoTurbo', puntos });
      continue;
    }

    if (estado.escudos > 0) {
      estado.escudos -= 1;
      eventos.push({ tipo: 'escudoTurbo', puntos: 0 });
      continue;
    }

    const danoBase =
      entidad.tipo === 'camion'
        ? DANO_CAMION
        : entidad.tipo === 'contenedor'
          ? DANO_CONTENEDOR
          : entidad.tipo === 'torreta'
            ? DANO_TORRETA
            : entidad.tipo === 'interceptor'
              ? DANO_INTERCEPTOR
              : DANO_BARRERA;
    // En Fase 1 el daño es ligeramente más indulgente mientras el jugador toma ritmo
    const dano = infoFase.numero === 1 ? Math.round(danoBase * 0.78) : danoBase;

    estado.vida = Math.max(0, estado.vida - dano);
    estado.combo = 0;
    estado.multiplicador = 1;
    estado.choques += 1;
    estado.velocidad = Math.max(VELOCIDAD_INICIAL, estado.velocidad * 0.76);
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
    // Escalado continuo de cadencia dentro de cada fase conforme crece la distancia
    const factorAvance = Math.max(0.76, 1 - estado.distancia / 14000);
    estado.siguienteSpawn = Math.max(
      infoFase.intervaloMin * factorAvance,
      infoFase.intervaloBase * factorAvance + Math.random() * 0.42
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
  const c = Math.max(0, Math.min(CARRILES - 1, carril));
  const dest = Math.max(0, Math.min(CARRILES - 1, carrilDestino));
  estado.entidades.push({
    id: estado.siguienteId++,
    tipo,
    carril: c,
    carrilDestino: dest,
    carrilVisual: c,
    avisoGiro: 0,
    tiempoHastaGiro: 0.95,
    giroIniciado: false,
    z,
    resuelta: false,
  });
}

function carrilAleatorio(): number {
  return Math.floor(Math.random() * CARRILES);
}

function barajarCarriles(): number[] {
  const arr = [0, 1, 2, 3, 4];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function carrilAdyacente(carril: number): number {
  if (carril <= 0) return 1;
  if (carril >= CARRILES - 1) return CARRILES - 2;
  return Math.random() < 0.5 ? carril - 1 : carril + 1;
}

/**
 * Garantiza que nunca existan los 5 carriles cerrados por obstáculos altos en la misma franja Z,
 * preservando siempre al menos una ruta abierta o una barrera saltable.
 */
function asegurarRutaLibre(estado: EstadoCarrera, zCentro: number): void {
  const ocupadosAltos = new Set<number>();
  for (let i = 0; i < estado.entidades.length; i++) {
    const e = estado.entidades[i];
    if (Math.abs(e.z - zCentro) < 9.5 && esObstaculoAlto(e.tipo)) {
      ocupadosAltos.add(e.carril);
      ocupadosAltos.add(e.carrilDestino);
    }
  }
  if (ocupadosAltos.size >= CARRILES) {
    for (let i = estado.entidades.length - 1; i >= 0; i--) {
      const e = estado.entidades[i];
      if (Math.abs(e.z - zCentro) < 9.5 && esObstaculoAlto(e.tipo)) {
        e.tipo = 'barrera';
        e.carrilDestino = e.carril;
        e.avisoGiro = 0;
        break;
      }
    }
  }
}

function intentarSpawnRecuperador(estado: EstadoCarrera, carrilSeguro: number, z: number): boolean {
  const ratioVida = estado.vida / estado.vidaMax;
  const prob = ratioVida < 0.65 ? 0.44 : estado.faseDificultad >= 4 ? 0.2 : 0.13;
  if (Math.random() < prob) {
    agregarEntidad(estado, 'recuperador', carrilSeguro, z);
    return true;
  }
  return false;
}

function generarOleadaPorFase(estado: EstadoCarrera, fase: InfoFaseDificultad): void {
  const r = Math.random();
  const carriles = barajarCarriles();

  // FASE 1 (0 – 500 m): Bahía Esmeralda — Inicio tranquilo y progresivo
  if (fase.numero === 1) {
    // 0 – 180 m: Calentamiento amigable (1 solo obstáculo muy claro + celdas de energía)
    if (estado.distancia < 180) {
      const tipoInicial: TipoEntidad = r < 0.55 ? 'barrera' : 'contenedor';
      agregarEntidad(estado, tipoInicial, carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'celda', carriles[1], Z_SPAWN + 4);
      if (r > 0.7) {
        agregarEntidad(estado, 'rampa', carriles[2], Z_SPAWN + 6);
      }
      asegurarRutaLibre(estado, Z_SPAWN);
      return;
    }

    // 180 – 500 m: 1 a 2 obstáculos bien separados en 5 carriles
    if (r < 0.42) {
      agregarEntidad(estado, 'barrera', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'contenedor', carriles[1], Z_SPAWN + 7);
      if (!intentarSpawnRecuperador(estado, carriles[2], Z_SPAWN + 4)) {
        agregarEntidad(estado, 'celda', carriles[2], Z_SPAWN + 4);
      }
    } else if (r < 0.75) {
      agregarEntidad(estado, 'contenedor', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'celda', carriles[1], Z_SPAWN + 3);
      agregarEntidad(estado, 'barrera', carriles[2], Z_SPAWN + 9);
    } else {
      agregarEntidad(estado, 'rampa', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'barrera', carriles[1], Z_SPAWN + 6);
      agregarEntidad(estado, 'celda', carriles[0], Z_SPAWN + 9);
    }
    asegurarRutaLibre(estado, Z_SPAWN);
    return;
  }

  // FASE 2 (500 – 1.250 m): Lagos Eléctricos — 2 obstáculos + Torretas de Plasma y Drones con aviso
  if (fase.numero === 2) {
    if (r < 0.36) {
      const origen = carriles[0];
      const destino = carrilAdyacente(origen);
      const libre = carriles.find((c) => c !== origen && c !== destino) ?? 2;
      const extra = carriles.find((c) => c !== origen && c !== destino && c !== libre) ?? 0;
      agregarEntidad(estado, 'interceptor', origen, Z_SPAWN, destino);
      agregarEntidad(estado, 'torreta', extra, Z_SPAWN + 5);
      if (!intentarSpawnRecuperador(estado, libre, Z_SPAWN + 4)) {
        agregarEntidad(estado, 'celda', libre, Z_SPAWN + 4);
      }
    } else if (r < 0.7) {
      agregarEntidad(estado, 'torreta', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'contenedor', carriles[1], Z_SPAWN + 6);
      agregarEntidad(estado, 'celda', carriles[2], Z_SPAWN + 4);
    } else {
      agregarEntidad(estado, 'rampa', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'barrera', carriles[1], Z_SPAWN + 5);
      agregarEntidad(estado, 'torreta', carriles[2], Z_SPAWN + 9);
      if (!intentarSpawnRecuperador(estado, carriles[0], Z_SPAWN + 10)) {
        agregarEntidad(estado, 'celda', carriles[0], Z_SPAWN + 10);
      }
    }
    asegurarRutaLibre(estado, Z_SPAWN);
    return;
  }

  // FASE 3 (1.250 – 2.400 m): Tormenta Ámbar — 3 obstáculos + Camiones Convoy Blindados
  if (fase.numero === 3) {
    if (r < 0.36) {
      agregarEntidad(estado, 'camion', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'torreta', carriles[1], Z_SPAWN + 4);
      agregarEntidad(estado, 'barrera', carriles[2], Z_SPAWN + 2);
      if (!intentarSpawnRecuperador(estado, carriles[3], Z_SPAWN + 5)) {
        agregarEntidad(estado, 'celda', carriles[3], Z_SPAWN + 5);
      }
    } else if (r < 0.72) {
      const cDron = carriles[2];
      const destDron = carrilAdyacente(cDron);
      agregarEntidad(estado, 'camion', carriles[0], Z_SPAWN);
      agregarEntidad(estado, 'contenedor', carriles[1], Z_SPAWN + 6);
      agregarEntidad(estado, 'interceptor', cDron, Z_SPAWN + 11, destDron);
      agregarEntidad(estado, 'celda', carriles[3], Z_SPAWN + 5);
    } else {
      agregarEntidad(estado, 'torreta', 0, Z_SPAWN);
      agregarEntidad(estado, 'torreta', 2, Z_SPAWN + 3);
      agregarEntidad(estado, 'torreta', 4, Z_SPAWN);
      agregarEntidad(estado, 'rampa', 1, Z_SPAWN + 4);
      if (!intentarSpawnRecuperador(estado, 1, Z_SPAWN + 11)) {
        agregarEntidad(estado, 'celda', 1, Z_SPAWN + 11);
      }
    }
    asegurarRutaLibre(estado, Z_SPAWN);
    return;
  }

  // FASE 4 (+2.400 m): Eclipse Orbital — Máxima adrenalina (4 carriles comprometidos, 1 ruta maestra + atajo saltable)
  if (r < 0.36) {
    const carrilLibre = carrilAleatorio();
    const carrilSalto = (carrilLibre + 2) % CARRILES;
    for (let c = 0; c < CARRILES; c++) {
      if (c === carrilLibre) continue;
      if (c === carrilSalto) {
        agregarEntidad(estado, 'barrera', c, Z_SPAWN);
      } else {
        const tipoAlto: TipoEntidad =
          c % 3 === 0 ? 'camion' : c % 3 === 1 ? 'torreta' : 'contenedor';
        agregarEntidad(estado, tipoAlto, c, Z_SPAWN + (c % 2) * 2.5);
      }
    }
    if (!intentarSpawnRecuperador(estado, carrilLibre, Z_SPAWN + 3)) {
      agregarEntidad(estado, 'celda', carrilLibre, Z_SPAWN + 3);
      agregarEntidad(estado, 'celda', carrilLibre, Z_SPAWN + 8);
    }
  } else if (r < 0.72) {
    // Doble Dron Interceptor cruzado + Camión + Barrera
    const d1 = 1;
    const d2 = 3;
    agregarEntidad(estado, 'interceptor', d1, Z_SPAWN, 0);
    agregarEntidad(estado, 'interceptor', d2, Z_SPAWN + 4, 4);
    agregarEntidad(estado, 'camion', 2, Z_SPAWN + 8);
    agregarEntidad(estado, 'barrera', 0, Z_SPAWN + 13);
    agregarEntidad(estado, 'barrera', 4, Z_SPAWN + 13);
    if (!intentarSpawnRecuperador(estado, 1, Z_SPAWN + 10)) {
      agregarEntidad(estado, 'celda', 3, Z_SPAWN + 10);
    }
  } else {
    // Embudo de alta velocidad con rampa central
    agregarEntidad(estado, 'camion', 0, Z_SPAWN);
    agregarEntidad(estado, 'torreta', 1, Z_SPAWN + 3);
    agregarEntidad(estado, 'rampa', 2, Z_SPAWN + 2);
    agregarEntidad(estado, 'torreta', 3, Z_SPAWN + 3);
    agregarEntidad(estado, 'camion', 4, Z_SPAWN);
    agregarEntidad(estado, 'contenedor', 2, Z_SPAWN + 14);
    if (!intentarSpawnRecuperador(estado, 2, Z_SPAWN + 9)) {
      agregarEntidad(estado, 'celda', 2, Z_SPAWN + 9);
    }
  }
  asegurarRutaLibre(estado, Z_SPAWN);
}
