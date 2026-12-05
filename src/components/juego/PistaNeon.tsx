// Entorno 3D cinematográfico de F5 Ghost 3D (Mega-Puente de 5 Carriles):
// - 4 escenarios 3D CGI de perspectiva central a pantalla completa con paralaje dinámico y cross-fade
// - Lagos bioluminiscentes neón integrados con el agua 3D del fondo, reflejos y ondas en perspectiva
// - Fauna neón animada (delfines saltando, mantarrayas, cisnes luminosos, ciervos holo y medusas)
// - Flota expandida de naves espaciales (cruceros orbitales, escuadrones en cielo y naves 2.5D)
// - Torres costeras con volumen 3D de doble cara y calzada elevada de 5 carriles en Canvas HiDPI 60 FPS

import React, { useEffect, useRef } from 'react';
import {
  CARRILES,
  CARRIL_CENTRO,
  FACTOR_ANCHO_CARRIL,
  PERSPECTIVA,
  Z_JUGADOR,
  Z_VISTA,
  type EntidadCarrera,
  type NumeroFase,
} from '@/game/f5Ghost';
import bg3dPhase1 from '@/assets/images/f5_3d_phase1_emerald_1796433339115.jpg';
import bg3dPhase2 from '@/assets/images/f5_3d_phase2_cyan_1796433340189.jpg';
import bg3dPhase3 from '@/assets/images/f5_3d_phase3_amber_1796433341762.jpg';
import bg3dPhase4 from '@/assets/images/f5_3d_phase4_overdrive_1796433342931.jpg';

export interface PulsoParticula {
  id: number;
  tipo: 'roce' | 'celda' | 'recuperador' | 'choque' | 'salto' | 'turbo';
  color: string;
}

interface Props {
  ancho: number;
  alto: number;
  distancia: number;
  tiempo: number;
  compacto?: boolean;
  velocidad?: number;
  turboActivo?: boolean;
  bpmRadio?: number;
  faseDificultad?: NumeroFase;
  carrilVisual?: number;
  entidades?: readonly EntidadCarrera[];
  pulsoParticula?: PulsoParticula | null;
}

function resolverUriImagen(asset: unknown): string {
  if (typeof asset === 'string') return asset;
  if (asset && typeof asset === 'object') {
    const obj = asset as { uri?: string; default?: string };
    if (typeof obj.uri === 'string') return obj.uri;
    if (typeof obj.default === 'string') return obj.default;
  }
  return '';
}

interface TemaFase {
  src: string;
  objectPosition: string;
  gradienteFallback: string;
  acentoPrimario: string;
  acentoSecundario: string;
  nieblaHorizonte: string;
  veladuraAguaArriba: string;
  veladuraAguaAbajo: string;
  brilloAgua: string;
  faunaA: string;
  faunaB: string;
  floraNeon: string;
}

const FONDOS_FASE: Record<NumeroFase, TemaFase> = {
  1: {
    src: resolverUriImagen(bg3dPhase1),
    objectPosition: '50% 62%',
    gradienteFallback: 'linear-gradient(180deg, #04131A 0%, #072C2D 52%, #03151B 100%)',
    acentoPrimario: '#22C55E',
    acentoSecundario: '#2DD4BF',
    nieblaHorizonte: 'rgba(45, 212, 191, 0.36)',
    veladuraAguaArriba: 'rgba(6, 46, 48, 0.28)',
    veladuraAguaAbajo: 'rgba(2, 16, 23, 0.62)',
    brilloAgua: '#2DD4BF',
    faunaA: '#38F9D7',
    faunaB: '#A3E635',
    floraNeon: '#34D399',
  },
  2: {
    src: resolverUriImagen(bg3dPhase2),
    objectPosition: '50% 68%',
    gradienteFallback: 'linear-gradient(180deg, #040D1F 0%, #0A2B4C 54%, #031024 100%)',
    acentoPrimario: '#22D3EE',
    acentoSecundario: '#38BDF8',
    nieblaHorizonte: 'rgba(34, 211, 238, 0.38)',
    veladuraAguaArriba: 'rgba(7, 45, 76, 0.28)',
    veladuraAguaAbajo: 'rgba(3, 13, 30, 0.64)',
    brilloAgua: '#38BDF8',
    faunaA: '#22D3EE',
    faunaB: '#E879F9',
    floraNeon: '#60A5FA',
  },
  3: {
    src: resolverUriImagen(bg3dPhase3),
    objectPosition: '50% 52%',
    gradienteFallback: 'linear-gradient(180deg, #16100C 0%, #3E2110 52%, #11090C 100%)',
    acentoPrimario: '#F59E0B',
    acentoSecundario: '#FB923C',
    nieblaHorizonte: 'rgba(251, 191, 36, 0.36)',
    veladuraAguaArriba: 'rgba(56, 26, 14, 0.26)',
    veladuraAguaAbajo: 'rgba(14, 7, 13, 0.62)',
    brilloAgua: '#FBBF24',
    faunaA: '#FB7185',
    faunaB: '#2DD4BF',
    floraNeon: '#F59E0B',
  },
  4: {
    src: resolverUriImagen(bg3dPhase4),
    objectPosition: '50% 56%',
    gradienteFallback: 'linear-gradient(180deg, #0D051C 0%, #2B104B 52%, #090416 100%)',
    acentoPrimario: '#E879F9',
    acentoSecundario: '#A3E635',
    nieblaHorizonte: 'rgba(232, 121, 249, 0.38)',
    veladuraAguaArriba: 'rgba(38, 14, 66, 0.26)',
    veladuraAguaAbajo: 'rgba(9, 4, 24, 0.64)',
    brilloAgua: '#E879F9',
    faunaA: '#F0ABFC',
    faunaB: '#A3E635',
    floraNeon: '#C084FC',
  },
};

function hashDeterminista(indice: number, semilla: number): number {
  const v = Math.sin(indice * 12.9898 + semilla * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

const CICLO_Z_ENTORNO = 64;

// Torres costeras 3D con volumen extruido (cara frontal + cara lateral sombreada)
const POOL_EDIFICIOS = Array.from({ length: 10 }, (_, idx) => {
  const lado: -1 | 1 = idx % 2 === 0 ? -1 : 1;
  const par = Math.floor(idx / 2);
  return {
    lado,
    zBase: par * (CICLO_Z_ENTORNO / 5) + (lado > 0 ? 6.2 : 0.8),
    paralaje: 0.66 + (par % 3) * 0.1,
    separacionExtra: 145 + (par % 3) * 62,
    anchoBase: 46 + hashDeterminista(idx, 21) * 34,
    profundidad3D: 20 + hashDeterminista(idx, 23) * 16,
    altoBase: 118 + hashDeterminista(idx, 22) * 118,
    conAntena: idx % 2 === 0,
    filasVentanas: 4 + (idx % 3),
  };
});

// Flora neón e islotes bioluminiscentes en las orillas de los lagos
const POOL_ISLOTE_FLORA = Array.from({ length: 12 }, (_, idx) => {
  const lado: -1 | 1 = idx % 2 === 0 ? -1 : 1;
  const par = Math.floor(idx / 2);
  return {
    lado,
    zBase: par * (CICLO_Z_ENTORNO / 6) + (lado > 0 ? 5.0 : 1.4),
    separacionAgua: 98 + hashDeterminista(idx, 41) * 115,
    tamano: 0.82 + hashDeterminista(idx, 42) * 0.6,
    tipo: idx % 2 === 0 ? ('arbol' as const) : ('cristal' as const),
  };
});

// Fauna neón bioluminiscente animada en los lagos y orillas
type TipoFauna = 'delfin' | 'manta' | 'cisne' | 'ciervo' | 'medusa';
const TIPOS_FAUNA: readonly TipoFauna[] = ['delfin', 'manta', 'cisne', 'ciervo', 'medusa'];

const POOL_FAUNA = Array.from({ length: 16 }, (_, idx) => {
  const lado: -1 | 1 = idx % 2 === 0 ? -1 : 1;
  const tipo = TIPOS_FAUNA[idx % TIPOS_FAUNA.length];
  return {
    lado,
    tipo,
    zBase: (idx * CICLO_Z_ENTORNO) / 16 + hashDeterminista(idx, 51) * 2.5,
    distanciaDesdePuente:
      tipo === 'ciervo'
        ? 95 + hashDeterminista(idx, 52) * 68
        : 38 + hashDeterminista(idx, 52) * 125,
    faseAnim: hashDeterminista(idx, 53) * Math.PI * 2,
    escala: 0.92 + hashDeterminista(idx, 54) * 0.55,
    usaColorB: idx % 3 === 0,
  };
});

// Flota espacial de horizonte y cielo (cruceros pesados + escuadrones cazas + lanzaderas)
type TipoNaveCielo = 'crucero' | 'caza' | 'escuadron';
const NAVES_CIELO: readonly {
  tipo: TipoNaveCielo;
  yFrac: number;
  velocidad: number;
  dir: -1 | 1;
  offset: number;
  escala: number;
  colorAlt: boolean;
}[] = [
  { tipo: 'crucero', yFrac: 0.22, velocidad: 0.014, dir: 1, offset: 0.12, escala: 1.18, colorAlt: false },
  { tipo: 'crucero', yFrac: 0.34, velocidad: 0.011, dir: -1, offset: 0.68, escala: 0.92, colorAlt: true },
  { tipo: 'escuadron', yFrac: 0.18, velocidad: 0.078, dir: 1, offset: 0.05, escala: 0.92, colorAlt: false },
  { tipo: 'escuadron', yFrac: 0.44, velocidad: 0.068, dir: -1, offset: 0.52, escala: 0.8, colorAlt: true },
  { tipo: 'caza', yFrac: 0.28, velocidad: 0.115, dir: 1, offset: 0.31, escala: 0.88, colorAlt: true },
  { tipo: 'caza', yFrac: 0.52, velocidad: 0.095, dir: -1, offset: 0.77, escala: 0.76, colorAlt: false },
  { tipo: 'caza', yFrac: 0.64, velocidad: 0.132, dir: 1, offset: 0.45, escala: 0.72, colorAlt: false },
  { tipo: 'caza', yFrac: 0.39, velocidad: 0.105, dir: 1, offset: 0.86, escala: 0.84, colorAlt: true },
  { tipo: 'escuadron', yFrac: 0.68, velocidad: 0.088, dir: -1, offset: 0.21, escala: 0.68, colorAlt: false },
];

// Naves 2.5D en perspectiva volando sobre los lagos y cruzando sobre el puente
const POOL_NAVES_3D = Array.from({ length: 8 }, (_, idx) => {
  const lado: -1 | 1 = idx % 2 === 0 ? -1 : 1;
  const sobrePuente = idx % 4 === 0;
  return {
    lado,
    sobrePuente,
    zBase: (idx * CICLO_Z_ENTORNO) / 8,
    velocidadRel: 0.65 + hashDeterminista(idx, 71) * 0.95,
    alturaBase: sobrePuente ? 158 + (idx % 2) * 44 : 74 + hashDeterminista(idx, 72) * 84,
    offsetLateral: sobrePuente
      ? (hashDeterminista(idx, 73) - 0.5) * 180
      : 82 + hashDeterminista(idx, 73) * 128,
    escala: 0.85 + hashDeterminista(idx, 74) * 0.55,
    fase: hashDeterminista(idx, 75) * Math.PI * 2,
    usaAcentoSec: idx % 2 === 1,
  };
});

const ESTELAS = Array.from({ length: 16 }, (_, i) => ({
  x: i % 2 === 0 ? 0.02 + hashDeterminista(i, 31) * 0.14 : 0.84 + hashDeterminista(i, 31) * 0.14,
  fase: hashDeterminista(i, 32),
  largo: 0.08 + hashDeterminista(i, 33) * 0.13,
}));

interface Particula {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  vidaMax: number;
  tamano: number;
  color: string;
}

// Dibujo de edificio 3D en perspectiva (cara frontal + cara lateral orientada al centro + azotea 3D)
function dibujarTorre3D(
  ctx: CanvasRenderingContext2D,
  xCentro: number,
  yBase: number,
  wEd: number,
  hEd: number,
  prof: number,
  lado: -1 | 1,
  color: string,
  filasVentanas: number,
  conAntena: boolean,
  p: number,
  altoCanvas: number
) {
  const xIzq = xCentro - wEd / 2;
  const xDer = xCentro + wEd / 2;
  const yTop = yBase - hEd;
  // Cara lateral mirando hacia el punto de fuga central
  const dxSide = -lado * prof;
  const dySide = prof * 0.24;

  ctx.save();
  ctx.globalAlpha = Math.min(0.88, 0.16 + p * 0.84);

  // Cara lateral en perspectiva (más oscura para volumen 3D real)
  ctx.fillStyle = '#030B14';
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.7, 1.15 * p);
  ctx.beginPath();
  if (lado === -1) {
    // Torre izquierda: su cara derecha mira hacia el centro
    ctx.moveTo(xDer, yTop);
    ctx.lineTo(xDer + dxSide, yTop + dySide);
    ctx.lineTo(xDer + dxSide, yBase - dySide * 0.5);
    ctx.lineTo(xDer, yBase);
  } else {
    // Torre derecha: su cara izquierda mira hacia el centro
    ctx.moveTo(xIzq, yTop);
    ctx.lineTo(xIzq + dxSide, yTop + dySide);
    ctx.lineTo(xIzq + dxSide, yBase - dySide * 0.5);
    ctx.lineTo(xIzq, yBase);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cara frontal metálica con degradado de iluminación 3D
  const gradFront = ctx.createLinearGradient(xIzq, yTop, xDer, yBase);
  gradFront.addColorStop(0, '#0C2132');
  gradFront.addColorStop(0.55, '#061320');
  gradFront.addColorStop(1, '#030911');
  ctx.fillStyle = gradFront;
  ctx.fillRect(xIzq, yTop, wEd, hEd);
  ctx.strokeRect(xIzq, yTop, wEd, hEd);

  // Cornisa luminosa 3D superior
  ctx.fillStyle = color;
  ctx.fillRect(xIzq, yTop + 1.5 * p, wEd, Math.max(1.4, 2.8 * p));

  // Franjas de ventanas acristaladas en ambas caras
  ctx.globalAlpha *= 0.48;
  for (let f = 1; f <= filasVentanas; f++) {
    const frac = 0.14 * f;
    const yV = yTop + hEd * frac;
    ctx.fillRect(xIzq + wEd * 0.14, yV, wEd * 0.72, Math.max(1, 2.2 * p));
  }

  // Reflejo luminoso sobre el lago bajo la torre
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = color;
  ctx.fillRect(xIzq + wEd * 0.1, yBase + 2, wEd * 0.8, Math.min(36 * p, altoCanvas - yBase));

  if (conAntena) {
    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.8, 1.4 * p);
    ctx.beginPath();
    ctx.moveTo(xCentro, yTop);
    ctx.lineTo(xCentro, yTop - 22 * p);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(xCentro, yTop - 23 * p, Math.max(1.2, 2.4 * p), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function dibujarCruceroCielo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  escala: number,
  dir: -1 | 1,
  color: string,
  tiempo: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * escala, escala);

  const gradEstela = ctx.createLinearGradient(-85, 0, -24, 0);
  gradEstela.addColorStop(0, 'rgba(0,0,0,0)');
  gradEstela.addColorStop(1, color);
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = gradEstela;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-85, 1);
  ctx.lineTo(-24, 1);
  ctx.stroke();

  ctx.globalAlpha = 0.94;
  ctx.fillStyle = '#07131E';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(34, 2);
  ctx.lineTo(14, -7);
  ctx.lineTo(-18, -9);
  ctx.lineTo(-30, -3);
  ctx.lineTo(-26, 6);
  ctx.lineTo(16, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0B1D2C';
  ctx.fillRect(-10, -13, 15, 5);

  ctx.fillStyle = color;
  ctx.fillRect(-20, -1, 44, 2.2);

  const parpadeo = 0.4 + 0.6 * Math.abs(Math.sin(tiempo * 4.5));
  ctx.globalAlpha = parpadeo;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(28, 1, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-27, 1, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function dibujarCazaCielo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  escala: number,
  dir: -1 | 1,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * escala, escala);

  const grad = ctx.createLinearGradient(-52, 0, -8, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, color);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(-8, 0);
  ctx.stroke();

  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#081724';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-6, -5.5);
  ctx.lineTo(-10, -2);
  ctx.lineTo(-10, 2);
  ctx.lineTo(-6, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-9, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function dibujarNave3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  escala: number,
  color: string,
  colorSec: string,
  inclinacion: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(inclinacion);
  ctx.scale(escala, escala);

  ctx.globalAlpha = 0.32;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(-11, 5, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(11, 5, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.96;
  ctx.fillStyle = '#081928';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(30, 5);
  ctx.lineTo(22, 10);
  ctx.lineTo(8, 5);
  ctx.lineTo(0, 10);
  ctx.lineTo(-8, 5);
  ctx.lineTo(-22, 10);
  ctx.lineTo(-30, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colorSec;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(5, 1);
  ctx.lineTo(0, 4);
  ctx.lineTo(-5, 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-11, 5, 2.8, 0, Math.PI * 2);
  ctx.arc(11, 5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function dibujarFaunaNeon(
  ctx: CanvasRenderingContext2D,
  tipo: TipoFauna,
  x: number,
  yAgua: number,
  escala: number,
  lado: -1 | 1,
  color: string,
  colorSec: string,
  tiempo: number,
  faseAnim: number
) {
  ctx.save();
  ctx.translate(x, yAgua);

  if (tipo === 'delfin') {
    const ciclo = (tiempo * 0.95 + faseAnim) % (Math.PI * 2);
    const salto = Math.max(0, Math.sin(ciclo));
    const arcoY = -salto * 46 * escala;
    const avanceX = Math.cos(ciclo) * 18 * escala * -lado;
    const rotacion = -Math.cos(ciclo) * 0.72 * -lado;

    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, 1.8 * escala);
    ctx.globalAlpha = 0.3 + (1 - salto) * 0.45;
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      (18 + (1 - salto) * 20) * escala,
      (5 + (1 - salto) * 5) * escala,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    if (salto > 0.04) {
      ctx.save();
      ctx.translate(avanceX, arcoY);
      ctx.scale(-lado * escala, escala);
      ctx.rotate(rotacion * -lado);

      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.quadraticCurveTo(0, -10, 20, 2);
      ctx.stroke();

      ctx.globalAlpha = 0.96;
      ctx.fillStyle = '#07222B';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(22, 1);
      ctx.quadraticCurveTo(10, -8, -4, -5);
      ctx.lineTo(-1, -13);
      ctx.lineTo(-9, -4);
      ctx.quadraticCurveTo(-18, -1, -24, 5);
      ctx.lineTo(-30, 1);
      ctx.lineTo(-27, 9);
      ctx.lineTo(-22, 7);
      ctx.quadraticCurveTo(-5, 3, 15, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-16, 2);
      ctx.quadraticCurveTo(2, -3, 15, 1);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(14, -1, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = colorSec;
      ctx.globalAlpha = 0.78 * salto;
      for (let g = -1; g <= 1; g++) {
        ctx.beginPath();
        ctx.arc(
          avanceX + g * 9 * escala,
          arcoY * 0.45 - Math.abs(g) * 6 * escala,
          Math.max(1.2, 2.2 * escala),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  } else if (tipo === 'manta') {
    const aleteo = Math.sin(tiempo * 3.8 + faseAnim);
    const deriva = Math.sin(tiempo * 1.1 + faseAnim) * 12 * escala;
    ctx.translate(deriva, -4 * escala + aleteo * 4 * escala);
    ctx.scale(escala, escala);

    ctx.globalAlpha = 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 8, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.94;
    ctx.fillStyle = '#061D2C';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(16, -5 + aleteo * 6, 30, 1 + aleteo * 5);
    ctx.quadraticCurveTo(14, 7, 0, 11);
    ctx.quadraticCurveTo(-14, 7, -30, 1 + aleteo * 5);
    ctx.quadraticCurveTo(-16, -5 + aleteo * 6, 0, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = colorSec;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(Math.sin(tiempo * 5 + faseAnim) * 8, 18, 0, 26);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (tipo === 'cisne') {
    const vaiven = Math.sin(tiempo * 2.2 + faseAnim) * 8 * escala;
    ctx.translate(vaiven, 0);
    ctx.scale(-lado * escala, escala);

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(-26, 6);
    ctx.lineTo(14, 1);
    ctx.lineTo(-24, -4);
    ctx.stroke();

    ctx.globalAlpha = 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-2, 6, 17, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.96;
    ctx.fillStyle = '#08202A';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 1);
    ctx.quadraticCurveTo(-4, -14, 10, -2);
    ctx.quadraticCurveTo(2, 4, -16, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.bezierCurveTo(16, -9, 9, -20, 17, -21);
    ctx.stroke();

    ctx.fillStyle = colorSec;
    ctx.beginPath();
    ctx.arc(18, -21, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (tipo === 'ciervo') {
    ctx.scale(-lado * escala, escala);

    ctx.fillStyle = '#071B22';
    ctx.strokeStyle = colorSec;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(-28, 6);
    ctx.lineTo(-16, -6);
    ctx.lineTo(18, -5);
    ctx.lineTo(30, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const pulso = 0.24 + 0.14 * Math.sin(tiempo * 3 + faseAnim);
    ctx.globalAlpha = pulso;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -22, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.96;
    ctx.strokeStyle = color;
    ctx.fillStyle = '#062029';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.ellipse(-2, -20, 13, 6, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-10, -16);
    ctx.lineTo(-12, -5);
    ctx.moveTo(-5, -16);
    ctx.lineTo(-4, -5);
    ctx.moveTo(6, -16);
    ctx.lineTo(7, -5);
    ctx.moveTo(10, -16);
    ctx.lineTo(12, -5);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, -23);
    ctx.lineTo(14, -35);
    ctx.lineTo(20, -33);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(13, -36);
    ctx.lineTo(11, -47);
    ctx.moveTo(12, -42);
    ctx.lineTo(17, -46);
    ctx.moveTo(14, -36);
    ctx.lineTo(18, -45);
    ctx.moveTo(16, -41);
    ctx.lineTo(22, -43);
    ctx.stroke();
  } else {
    const flote = Math.sin(tiempo * 2.4 + faseAnim) * 9 * escala;
    ctx.translate(0, -28 * escala + flote);
    ctx.scale(escala, escala);

    ctx.globalAlpha = 0.28;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.94;
    ctx.fillStyle = '#092434';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, -4, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = colorSec;
    ctx.lineWidth = 1.5;
    for (let t = -2; t <= 2; t++) {
      const onda = Math.sin(tiempo * 4.2 + faseAnim + t) * 4;
      ctx.beginPath();
      ctx.moveTo(t * 4, 1);
      ctx.quadraticCurveTo(t * 4 + onda, 11, t * 4 - onda * 0.7, 21);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function dibujarFloraIslote(
  ctx: CanvasRenderingContext2D,
  tipo: 'arbol' | 'cristal',
  x: number,
  y: number,
  escala: number,
  color: string,
  colorSec: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  ctx.globalAlpha = 0.34;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (tipo === 'arbol') {
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#061A1E';
    ctx.strokeStyle = colorSec;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 1, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = colorSec;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -28);
    ctx.stroke();

    ctx.fillStyle = '#07242A';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(18, -26);
    ctx.lineTo(-18, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(22, -16);
    ctx.lineTo(-22, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#082032';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    const agujas = [
      { dx: -10, h: 24, w: 6 },
      { dx: 0, h: 38, w: 8 },
      { dx: 11, h: 20, w: 5.5 },
    ];
    for (let i = 0; i < agujas.length; i++) {
      const a = agujas[i];
      ctx.beginPath();
      ctx.moveTo(a.dx - a.w, 2);
      ctx.lineTo(a.dx, -a.h);
      ctx.lineTo(a.dx + a.w, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function PistaNeon({
  ancho,
  alto,
  distancia,
  tiempo,
  compacto = false,
  velocidad = 24,
  turboActivo = false,
  bpmRadio = 0,
  faseDificultad = 1,
  carrilVisual = CARRIL_CENTRO,
  entidades = [],
  pulsoParticula = null,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particulasRef = useRef<Particula[]>([]);
  const ultimoPulsoRef = useRef<number>(0);
  const ultimoTiempoRef = useRef<number>(tiempo);

  const tema = FONDOS_FASE[faseDificultad] ?? FONDOS_FASE[1];
  const colorAcento = turboActivo ? '#A3E635' : tema.acentoPrimario;
  const colorSecundario = turboActivo ? '#22D3EE' : tema.acentoSecundario;

  const factorVel = Math.max(0, Math.min(1, (velocidad - 16) / 48));
  const factorFov = 1 + factorVel * 0.1 + (turboActivo ? 0.08 : 0);
  // Horizonte equilibrado a 0.38 para lucir los escenarios 3D CGI y mantener máxima jugabilidad
  const horizonte = alto * (0.38 - (turboActivo ? 0.015 : 0));
  const desplazamientoParalajeX = (CARRIL_CENTRO - carrilVisual) * 18;
  const rotacion3DY = (CARRIL_CENTRO - carrilVisual) * 1.6;
  const escalaFondo3D = 1.08 + factorVel * 0.04 + (turboActivo ? 0.06 : 0);

  // Inyectar ráfagas de partículas ante eventos de jugabilidad
  useEffect(() => {
    if (!pulsoParticula || pulsoParticula.id === ultimoPulsoRef.current || compacto) return;
    ultimoPulsoRef.current = pulsoParticula.id;

    const centro = ancho / 2;
    const pJugador = 1 / (1 + (Z_JUGADOR + 1) * PERSPECTIVA);
    const yOrigen = horizonte + (alto - horizonte) * pJugador;
    const xOrigen =
      centro +
      (carrilVisual - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pJugador;

    const cantidad =
      pulsoParticula.tipo === 'choque'
        ? 28
        : pulsoParticula.tipo === 'turbo'
          ? 24
          : pulsoParticula.tipo === 'recuperador'
            ? 20
            : 16;

    for (let i = 0; i < cantidad; i++) {
      const angulo = (Math.PI * 2 * i) / cantidad + (Math.random() - 0.5) * 0.45;
      const rapidez =
        pulsoParticula.tipo === 'choque'
          ? 120 + Math.random() * 220
          : 75 + Math.random() * 170;
      particulasRef.current.push({
        x: xOrigen + (Math.random() - 0.5) * 26,
        y: yOrigen + (Math.random() - 0.5) * 18,
        vx: Math.cos(angulo) * rapidez,
        vy: Math.sin(angulo) * rapidez - (pulsoParticula.tipo === 'recuperador' ? 50 : 15),
        vida: 0.45 + Math.random() * 0.35,
        vidaMax: 0.8,
        tamano: 2.2 + Math.random() * 3.4,
        color: pulsoParticula.color,
      });
    }
    if (particulasRef.current.length > 95) {
      particulasRef.current = particulasRef.current.slice(-95);
    }
  }, [pulsoParticula, ancho, alto, horizonte, carrilVisual, factorFov, compacto]);

  // Dibujar flota de naves, veladura bioluminiscente sobre el agua 3D, fauna, torres 3D y puente de 5 carriles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || ancho <= 0 || alto <= 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    const wPx = Math.round(ancho * dpr);
    const hPx = Math.round(alto * dpr);
    if (canvas.width !== wPx || canvas.height !== hPx) {
      canvas.width = wPx;
      canvas.height = hPx;
    }

    const dt = Math.max(0, Math.min(0.05, Math.abs(tiempo - ultimoTiempoRef.current) || 0.016));
    ultimoTiempoRef.current = tiempo;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, ancho, alto);

    const pulsoRadio =
      bpmRadio > 0 ? 0.5 + 0.5 * Math.sin(tiempo * ((bpmRadio / 60) * Math.PI * 2)) : 0.35;
    const centro = ancho / 2;
    const mitadCalzada = ancho * 0.72 * factorFov;
    const mitadPuente = mitadCalzada * 1.12;
    const mitadBasePuente = mitadPuente * 1.07;

    // 1. Flota de naves espaciales en el cielo (sobre el fondo 3D CGI)
    const limiteNavesCielo = compacto ? 6 : NAVES_CIELO.length;
    for (let i = 0; i < limiteNavesCielo; i++) {
      const nave = NAVES_CIELO[i];
      const progRaw = (tiempo * nave.velocidad + nave.offset) % 1.32;
      const xFrac = nave.dir > 0 ? progRaw - 0.16 : 1.16 - progRaw;
      const x = xFrac * ancho;
      const y = horizonte * nave.yFrac + Math.sin(tiempo * 1.6 + i) * 3;
      const colorNave = nave.colorAlt ? colorSecundario : colorAcento;
      const esc = nave.escala * (compacto ? 0.78 : 1);

      if (nave.tipo === 'crucero') {
        dibujarCruceroCielo(ctx, x, y, esc, nave.dir, colorNave, tiempo);
      } else if (nave.tipo === 'escuadron') {
        dibujarCazaCielo(ctx, x, y, esc, nave.dir, colorNave);
        dibujarCazaCielo(
          ctx,
          x - nave.dir * 22 * esc,
          y - 9 * esc,
          esc * 0.86,
          nave.dir,
          colorSecundario
        );
        dibujarCazaCielo(
          ctx,
          x - nave.dir * 22 * esc,
          y + 9 * esc,
          esc * 0.86,
          nave.dir,
          colorSecundario
        );
      } else {
        dibujarCazaCielo(ctx, x, y, esc, nave.dir, colorNave);
      }
    }

    // 2. Halo atmosférico sutil en el punto de fuga central
    const gradHorizonte = ctx.createRadialGradient(
      centro,
      horizonte,
      6,
      centro,
      horizonte,
      ancho * 0.56
    );
    gradHorizonte.addColorStop(0, turboActivo ? 'rgba(163, 230, 53, 0.42)' : tema.nieblaHorizonte);
    gradHorizonte.addColorStop(0.55, 'rgba(6, 20, 30, 0.08)');
    gradHorizonte.addColorStop(1, 'rgba(3, 7, 11, 0)');
    ctx.fillStyle = gradHorizonte;
    ctx.fillRect(0, horizonte - alto * 0.2, ancho, alto * 0.42);

    // 3. Veladura translúcida bioluminiscente sobre el lago 3D del fondo (deja ver los reflejos 3D reales)
    const gradVeladuraLago = ctx.createLinearGradient(0, horizonte, 0, alto);
    gradVeladuraLago.addColorStop(0, tema.veladuraAguaArriba);
    gradVeladuraLago.addColorStop(1, tema.veladuraAguaAbajo);
    ctx.fillStyle = gradVeladuraLago;
    ctx.fillRect(0, horizonte, ancho, alto - horizonte);

    // Ondas y reflejos luminosos en perspectiva deslizándose sobre los lagos 3D
    const desfaseOndas = (distancia * 0.85) % 4.5;
    for (let idx = 0; idx < 13; idx++) {
      const z = 4.5 - desfaseOndas + idx * 4.5;
      if (z < 3 || z > Z_VISTA) continue;
      const p = 1 / (1 + z * PERSPECTIVA);
      const y = horizonte + (alto - horizonte) * p;
      const bordeExt = mitadBasePuente * p;
      const osc = Math.sin(tiempo * 3 + idx * 1.3) * 14 * p;

      ctx.save();
      ctx.strokeStyle = idx % 2 === 0 ? tema.brilloAgua : colorSecundario;
      ctx.globalAlpha = 0.14 + p * 0.3 + pulsoRadio * 0.06;
      ctx.lineWidth = Math.max(0.8, 2 * p);
      ctx.beginPath();
      if (centro - bordeExt > 4) {
        ctx.moveTo(0, y);
        ctx.lineTo(centro - bordeExt - 6 * p, y);
        ctx.moveTo(Math.max(0, centro - bordeExt - 90 * p + osc), y + 4 * p);
        ctx.lineTo(Math.max(0, centro - bordeExt - 22 * p + osc), y + 4 * p);
      }
      if (centro + bordeExt < ancho - 4) {
        ctx.moveTo(centro + bordeExt + 6 * p, y);
        ctx.lineTo(ancho, y);
        ctx.moveTo(Math.min(ancho, centro + bordeExt + 22 * p - osc), y + 4 * p);
        ctx.lineTo(Math.min(ancho, centro + bordeExt + 90 * p - osc), y + 4 * p);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Torres costeras 3D con volumen de doble cara (en paralaje sobre la ribera)
    if (!compacto) {
      const torresOrdenadas: { slot: (typeof POOL_EDIFICIOS)[number]; z: number; idx: number }[] = [];
      for (let i = 0; i < POOL_EDIFICIOS.length; i++) {
        const slot = POOL_EDIFICIOS[i];
        const z =
          (((slot.zBase - distancia * slot.paralaje) % CICLO_Z_ENTORNO) + CICLO_Z_ENTORNO) %
            CICLO_Z_ENTORNO +
          5;
        if (z <= Z_VISTA) torresOrdenadas.push({ slot, z, idx: i });
      }
      torresOrdenadas.sort((a, b) => b.z - a.z);
      for (let i = 0; i < torresOrdenadas.length; i++) {
        const { slot, z, idx } = torresOrdenadas[i];
        const p = 1 / (1 + z * PERSPECTIVA);
        const yBase = horizonte + (alto - horizonte) * p;
        const wEd = slot.anchoBase * p;
        const hEd = slot.altoBase * p;
        const xCentro =
          centro + slot.lado * (mitadBasePuente * p + slot.separacionExtra * p + wEd * 0.6);
        if (xCentro + wEd < -20 || xCentro - wEd > ancho + 20) continue;
        dibujarTorre3D(
          ctx,
          xCentro,
          yBase,
          wEd,
          hEd,
          slot.profundidad3D * p,
          slot.lado,
          idx % 2 === 0 ? colorAcento : colorSecundario,
          slot.filasVentanas,
          slot.conAntena,
          p,
          alto
        );
      }
    }

    // 5. Islotes, cristales y ciber-árboles neón en los lagos
    const limiteFlora = compacto ? 6 : POOL_ISLOTE_FLORA.length;
    const floraOrdenada: { item: (typeof POOL_ISLOTE_FLORA)[number]; z: number }[] = [];
    for (let i = 0; i < limiteFlora; i++) {
      const item = POOL_ISLOTE_FLORA[i];
      const z =
        (((item.zBase - distancia * 0.85) % CICLO_Z_ENTORNO) + CICLO_Z_ENTORNO) % CICLO_Z_ENTORNO +
        4.5;
      if (z <= Z_VISTA) floraOrdenada.push({ item, z });
    }
    floraOrdenada.sort((a, b) => b.z - a.z);
    for (let i = 0; i < floraOrdenada.length; i++) {
      const { item, z } = floraOrdenada[i];
      const p = 1 / (1 + z * PERSPECTIVA);
      const y = horizonte + (alto - horizonte) * p;
      const x = centro + item.lado * (mitadBasePuente * p + item.separacionAgua * p);
      if (x < -40 || x > ancho + 40) continue;
      dibujarFloraIslote(ctx, item.tipo, x, y, p * item.tamano, tema.floraNeon, tema.brilloAgua);
    }

    // 6. Fauna neón animada en los lagos (delfines, mantarrayas, cisnes, ciervos holo, medusas)
    const limiteFauna = compacto ? 10 : POOL_FAUNA.length;
    const faunaOrdenada: { item: (typeof POOL_FAUNA)[number]; z: number }[] = [];
    for (let i = 0; i < limiteFauna; i++) {
      const item = POOL_FAUNA[i];
      const z =
        (((item.zBase - distancia * 0.92) % CICLO_Z_ENTORNO) + CICLO_Z_ENTORNO) % CICLO_Z_ENTORNO +
        4.2;
      if (z <= Z_VISTA) faunaOrdenada.push({ item, z });
    }
    faunaOrdenada.sort((a, b) => b.z - a.z);
    for (let i = 0; i < faunaOrdenada.length; i++) {
      const { item, z } = faunaOrdenada[i];
      const p = 1 / (1 + z * PERSPECTIVA);
      const y = horizonte + (alto - horizonte) * p;
      const x = centro + item.lado * (mitadBasePuente * p + item.distanciaDesdePuente * p);
      if (x < -55 || x > ancho + 55) continue;
      const colorFauna = item.usaColorB ? tema.faunaB : tema.faunaA;
      const colorSecFauna = item.usaColorB ? tema.faunaA : tema.brilloAgua;
      dibujarFaunaNeon(
        ctx,
        item.tipo,
        x,
        y,
        p * item.escala * 1.18,
        item.lado,
        colorFauna,
        colorSecFauna,
        tiempo,
        item.faseAnim
      );
    }

    // 7. Reflejo de neón y paredes laterales 3D extruidas bajo el mega-puente elevado
    ctx.save();
    ctx.strokeStyle = tema.brilloAgua;
    ctx.globalAlpha = 0.28 + pulsoRadio * 0.1;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(centro, horizonte);
    ctx.lineTo(centro - mitadBasePuente * 1.04, alto);
    ctx.moveTo(centro, horizonte);
    ctx.lineTo(centro + mitadBasePuente * 1.04, alto);
    ctx.stroke();
    ctx.restore();

    // Paredes laterales 3D de espesor del puente suspendido
    const gradFaldones = ctx.createLinearGradient(0, horizonte, 0, alto);
    gradFaldones.addColorStop(0, '#071B22');
    gradFaldones.addColorStop(1, '#02070B');
    ctx.fillStyle = gradFaldones;
    ctx.beginPath();
    ctx.moveTo(centro, horizonte);
    ctx.lineTo(centro - mitadBasePuente, alto);
    ctx.lineTo(centro + mitadBasePuente, alto);
    ctx.closePath();
    ctx.fill();

    // Hombros metálicos superiores del puente
    const gradHombro = ctx.createLinearGradient(0, horizonte, 0, alto);
    gradHombro.addColorStop(0, '#102C32');
    gradHombro.addColorStop(1, '#050F14');
    ctx.fillStyle = gradHombro;
    ctx.beginPath();
    ctx.moveTo(centro, horizonte);
    ctx.lineTo(centro - mitadPuente, alto);
    ctx.lineTo(centro + mitadPuente, alto);
    ctx.closePath();
    ctx.fill();

    // 8. Calzada reflectiva ampliada a 5 carriles (asfalto húmedo)
    const gradAsfalto = ctx.createLinearGradient(0, horizonte, 0, alto);
    gradAsfalto.addColorStop(0, '#0F2230');
    gradAsfalto.addColorStop(0.45, '#07131C');
    gradAsfalto.addColorStop(1, '#03080D');
    ctx.fillStyle = gradAsfalto;
    ctx.beginPath();
    ctx.moveTo(centro, horizonte);
    ctx.lineTo(centro - mitadCalzada, alto);
    ctx.lineTo(centro + mitadCalzada, alto);
    ctx.closePath();
    ctx.fill();

    // Reflejo especular central sobre el asfalto húmedo
    const gradReflejo = ctx.createLinearGradient(0, horizonte, 0, alto);
    gradReflejo.addColorStop(0, colorAcento);
    gradReflejo.addColorStop(0.65, colorSecundario);
    gradReflejo.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha = 0.09 + pulsoRadio * 0.06 + (turboActivo ? 0.08 : 0);
    ctx.fillStyle = gradReflejo;
    ctx.beginPath();
    ctx.moveTo(centro - 8, horizonte);
    ctx.lineTo(centro + 8, horizonte);
    ctx.lineTo(centro + mitadCalzada * 0.22, alto);
    ctx.lineTo(centro - mitadCalzada * 0.22, alto);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 9. Iluminación del carril activo del jugador (5 carriles) y telégrafo de Drones Interceptores
    if (!compacto) {
      const carrilIdx = Math.max(0, Math.min(CARRILES - 1, Math.round(carrilVisual)));
      const bordeIzqNorm = -1 + (carrilIdx * 2) / CARRILES;
      const bordeDerNorm = bordeIzqNorm + 2 / CARRILES;
      const gradCarril = ctx.createLinearGradient(0, horizonte, 0, alto);
      gradCarril.addColorStop(0, 'rgba(34, 211, 238, 0)');
      gradCarril.addColorStop(
        0.55,
        turboActivo ? 'rgba(163, 230, 53, 0.095)' : 'rgba(34, 211, 238, 0.07)'
      );
      gradCarril.addColorStop(
        1,
        turboActivo ? 'rgba(163, 230, 53, 0.24)' : 'rgba(34, 211, 238, 0.16)'
      );
      ctx.fillStyle = gradCarril;
      ctx.beginPath();
      ctx.moveTo(centro, horizonte);
      ctx.lineTo(centro + mitadCalzada * bordeIzqNorm, alto);
      ctx.lineTo(centro + mitadCalzada * bordeDerNorm, alto);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < entidades.length; i++) {
        const ent = entidades[i];
        if (ent.z <= Z_JUGADOR || ent.z > Z_VISTA) continue;

        // Telégrafo luminoso ámbar en el carril destino de Drones Interceptores
        if (ent.tipo === 'interceptor' && ent.avisoGiro !== 0 && ent.z < 40) {
          const destIzq = -1 + (ent.carrilDestino * 2) / CARRILES;
          const destDer = destIzq + 2 / CARRILES;
          const pulsoAviso = 0.14 + 0.14 * Math.abs(Math.sin(tiempo * 14));
          ctx.fillStyle = `rgba(255, 196, 0, ${pulsoAviso.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(centro, horizonte);
          ctx.lineTo(centro + mitadCalzada * destIzq, alto);
          ctx.lineTo(centro + mitadCalzada * destDer, alto);
          ctx.closePath();
          ctx.fill();
        }

        // Baliza luminosa proyectada en el asfalto debajo de cada obstáculo y potenciador
        const pEnt = 1 / (1 + ent.z * PERSPECTIVA);
        const yEnt = horizonte + (alto - horizonte) * pEnt;
        const xEnt =
          centro +
          (ent.carrilVisual - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pEnt;
        const esBono =
          ent.tipo === 'celda' || ent.tipo === 'recuperador' || ent.tipo === 'rampa';

        const colorPad =
          ent.tipo === 'camion'
            ? '#FF2442'
            : ent.tipo === 'contenedor'
              ? '#FF7A00'
              : ent.tipo === 'torreta'
                ? '#FF2CF7'
                : ent.tipo === 'interceptor'
                  ? ent.avisoGiro !== 0
                    ? '#FFE600'
                    : '#FF2E63'
                  : ent.tipo === 'barrera'
                    ? '#FFE600'
                    : ent.tipo === 'recuperador'
                      ? '#00FF7B'
                      : ent.tipo === 'rampa'
                        ? '#B6FF00'
                        : '#00F0FF';

        const radioX = (esBono ? 36 : 62) * pEnt;
        const radioY = (esBono ? 10 : 16) * pEnt;
        const pulsoPad = 0.72 + 0.28 * Math.sin(tiempo * 9 + ent.id);

        ctx.save();
        // Halo difuso sobre el asfalto oscuro
        ctx.fillStyle = colorPad;
        ctx.globalAlpha = (esBono ? 0.34 : 0.44) * pulsoPad;
        ctx.beginPath();
        ctx.ellipse(xEnt, yEnt + 10 * pEnt, radioX, radioY, 0, 0, Math.PI * 2);
        ctx.fill();

        // Anillo interior brillante de alta visibilidad desde el horizonte
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = esBono ? 0.55 : 0.75;
        ctx.lineWidth = Math.max(1.2, 2.4 * pEnt);
        ctx.beginPath();
        ctx.ellipse(xEnt, yEnt + 10 * pEnt, radioX * 0.68, radioY * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Franja de advertencia luminosa en el carril del obstáculo cuando se acerca
        if (!esBono && ent.z < 46) {
          const zFrente = Math.max(Z_JUGADOR + 0.5, ent.z - 6.5);
          const pFrente = 1 / (1 + zFrente * PERSPECTIVA);
          const yFrente = horizonte + (alto - horizonte) * pFrente;
          const xFrente =
            centro +
            (ent.carrilVisual - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pFrente;
          const semianchoTras = mitadCalzada * (0.18 * pEnt);
          const semianchoFren = mitadCalzada * (0.18 * pFrente);
          ctx.fillStyle = colorPad;
          ctx.globalAlpha = 0.14 + (1 - ent.z / 46) * 0.16;
          ctx.beginPath();
          ctx.moveTo(xEnt - semianchoTras, yEnt);
          ctx.lineTo(xEnt + semianchoTras, yEnt);
          ctx.lineTo(xFrente + semianchoFren, yFrente);
          ctx.lineTo(xFrente - semianchoFren, yFrente);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 10. Costillas transversales de velocidad sobre la calzada de 5 carriles
    const desfaseRejilla = distancia % 4;
    for (let idx = 0; idx < 14; idx++) {
      const z = 4 - desfaseRejilla + idx * 4;
      if (z < 3.2 || z > Z_VISTA) continue;
      const p = 1 / (1 + z * PERSPECTIVA);
      const y = horizonte + (alto - horizonte) * p;
      const m = mitadCalzada * p;
      ctx.strokeStyle = colorAcento;
      ctx.globalAlpha = 0.06 + p * 0.22;
      ctx.lineWidth = Math.max(0.8, 1.5 * p);
      ctx.beginPath();
      ctx.moveTo(centro - m, y);
      ctx.lineTo(centro + m, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 11. Cuatro líneas divisorias segmentadas para los 5 carriles (-0.6, -0.2, +0.2, +0.6)
    ctx.save();
    ctx.strokeStyle = colorSecundario;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.7;
    ctx.setLineDash([12, 14]);
    ctx.lineDashOffset = -(distancia * 9);
    const divisores = [-0.6, -0.2, 0.2, 0.6];
    ctx.beginPath();
    for (let d = 0; d < divisores.length; d++) {
      ctx.moveTo(centro, horizonte);
      ctx.lineTo(centro + mitadCalzada * divisores[d], alto);
    }
    ctx.stroke();
    ctx.restore();

    // 12. Barandas luminosas 3D del mega-puente (resplandor + núcleo + borde inferior)
    const trazarRiel = (xFin: number, color: string, anchoLinea: number, alpha: number) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = anchoLinea;
      ctx.beginPath();
      ctx.moveTo(centro, horizonte);
      ctx.lineTo(xFin, alto);
      ctx.stroke();
      ctx.restore();
    };

    trazarRiel(centro - mitadCalzada, colorAcento, 12, 0.18 + pulsoRadio * 0.14);
    trazarRiel(centro + mitadCalzada, colorAcento, 12, 0.18 + pulsoRadio * 0.14);
    trazarRiel(centro - mitadCalzada, colorSecundario, 2.6, 0.96);
    trazarRiel(centro + mitadCalzada, colorSecundario, 2.6, 0.96);
    trazarRiel(centro - mitadPuente, '#A3E635', 1.6, 0.52);
    trazarRiel(centro + mitadPuente, '#A3E635', 1.6, 0.52);
    trazarRiel(centro - mitadBasePuente, tema.brilloAgua, 1.3, 0.36);
    trazarRiel(centro + mitadBasePuente, tema.brilloAgua, 1.3, 0.36);

    // 13. Pilares de suspensión y arcos metálicos 3D del mega-puente
    const desfasePilar = distancia % 16;
    for (let idx = 0; idx < 4; idx++) {
      const z = 8 - desfasePilar + idx * 16;
      if (z < 4.5 || z > Z_VISTA) continue;
      const p = 1 / (1 + z * PERSPECTIVA);
      const y = horizonte + (alto - horizonte) * p;
      const mExt = mitadPuente * p;
      const mInt = mitadCalzada * p;
      const hTorre = 96 * p;
      const colorPilar = idx % 2 === 0 ? colorAcento : colorSecundario;

      ctx.save();
      // Halo suave del pilar
      ctx.strokeStyle = colorPilar;
      ctx.globalAlpha = Math.min(0.24, 0.08 + p * 0.2);
      ctx.lineWidth = Math.max(4, 10 * p);
      ctx.beginPath();
      ctx.moveTo(centro - mExt, y);
      ctx.lineTo(centro - mExt, y - hTorre);
      ctx.moveTo(centro + mExt, y);
      ctx.lineTo(centro + mExt, y - hTorre);
      ctx.stroke();

      // Núcleo metálico
      ctx.globalAlpha = Math.min(0.88, 0.25 + p * 0.7);
      ctx.lineWidth = Math.max(1.5, 3.4 * p);
      ctx.beginPath();
      ctx.moveTo(centro - mExt, y);
      ctx.lineTo(centro - mExt, y - hTorre);
      ctx.moveTo(centro + mExt, y);
      ctx.lineTo(centro + mExt, y - hTorre);
      ctx.stroke();

      // Travesaño superior y tirantes diagonales
      ctx.globalAlpha *= 0.62;
      ctx.lineWidth = Math.max(1, 2 * p);
      ctx.beginPath();
      ctx.moveTo(centro - mExt, y - hTorre);
      ctx.lineTo(centro + mExt, y - hTorre);
      ctx.moveTo(centro - mExt, y - hTorre * 0.85);
      ctx.lineTo(centro - mInt, y);
      ctx.moveTo(centro + mExt, y - hTorre * 0.85);
      ctx.lineTo(centro + mInt, y);
      ctx.stroke();
      ctx.restore();
    }

    // 14. Naves espaciales 2.5D en vuelo rasante sobre los lagos y el puente
    const limiteNaves3D = compacto ? 5 : POOL_NAVES_3D.length;
    for (let i = 0; i < limiteNaves3D; i++) {
      const nave = POOL_NAVES_3D[i];
      const z =
        (((nave.zBase - distancia * nave.velocidadRel - tiempo * 6.5) % CICLO_Z_ENTORNO) +
          CICLO_Z_ENTORNO) %
          CICLO_Z_ENTORNO +
        5;
      if (z > Z_VISTA) continue;
      const p = 1 / (1 + z * PERSPECTIVA);
      const yBase = horizonte + (alto - horizonte) * p;
      const oscY = Math.sin(tiempo * 2.5 + nave.fase) * 14 * p;
      const yNave = yBase - nave.alturaBase * p + oscY;
      const xNave = nave.sobrePuente
        ? centro + nave.offsetLateral * p + Math.sin(tiempo * 1.4 + nave.fase) * 40 * p
        : centro + nave.lado * (mitadBasePuente * p + nave.offsetLateral * p);
      if (xNave < -60 || xNave > ancho + 60) continue;

      const inclinacion = Math.cos(tiempo * 1.8 + nave.fase) * 0.16 * nave.lado;
      const colorNave = nave.usaAcentoSec ? colorSecundario : colorAcento;
      const colorCabina = nave.usaAcentoSec ? colorAcento : '#F0ABFC';
      dibujarNave3D(ctx, xNave, yNave, p * nave.escala * 1.35, colorNave, colorCabina, inclinacion);
    }

    // 15. Estelas de hipervelocidad en los flancos
    for (let i = 0; i < ESTELAS.length; i++) {
      const estela = ESTELAS[i];
      const progreso =
        ((distancia * (turboActivo ? 1.15 : 0.65) + estela.fase * 100) % 100) / 100;
      const y = horizonte + (alto - horizonte) * (0.08 + progreso * 0.92);
      const x = estela.x * ancho;
      const escalaVel = 0.35 + factorVel * 0.7 + (turboActivo ? 0.65 : 0);

      ctx.save();
      ctx.strokeStyle = turboActivo && i % 2 === 0 ? '#BEF264' : colorSecundario;
      ctx.globalAlpha = Math.min(0.82, (0.1 + progreso * 0.32) * escalaVel);
      ctx.lineWidth = turboActivo ? 2.1 : 1.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - estela.largo * alto * (0.28 + progreso) * escalaVel);
      ctx.stroke();
      ctx.restore();
    }

    // 16. Partículas en tiempo real
    if (!compacto) {
      const pJugador = 1 / (1 + (Z_JUGADOR + 1) * PERSPECTIVA);
      const yMoto = horizonte + (alto - horizonte) * pJugador + 16;
      const xMoto =
        centro +
        (carrilVisual - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pJugador;

      if (Math.random() < (turboActivo ? 0.92 : 0.45)) {
        particulasRef.current.push({
          x: xMoto + (Math.random() - 0.5) * 28,
          y: yMoto + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 48,
          vy: 90 + Math.random() * 140,
          vida: 0.24 + Math.random() * 0.16,
          vidaMax: 0.4,
          tamano: turboActivo ? 3.2 : 2.1,
          color: turboActivo ? '#BEF264' : colorSecundario,
        });
      }

      const vivas: Particula[] = [];
      for (let i = 0; i < particulasRef.current.length; i++) {
        const pt = particulasRef.current[i];
        pt.vida -= dt;
        if (pt.vida <= 0) continue;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 120 * dt;
        vivas.push(pt);

        const alpha = Math.max(0, Math.min(1, pt.vida / pt.vidaMax));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.tamano * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      particulasRef.current = vivas;
    }

    // 17. Línea de horizonte luminosa sutil que une el fondo 3D con la superficie del agua
    const gradLinea = ctx.createLinearGradient(0, horizonte, ancho, horizonte);
    gradLinea.addColorStop(0, 'transparent');
    gradLinea.addColorStop(0.5, colorAcento);
    gradLinea.addColorStop(1, 'transparent');
    ctx.save();
    ctx.strokeStyle = gradLinea;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, horizonte);
    ctx.lineTo(ancho, horizonte);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }, [
    ancho,
    alto,
    distancia,
    tiempo,
    compacto,
    velocidad,
    turboActivo,
    bpmRadio,
    faseDificultad,
    carrilVisual,
    entidades,
    factorVel,
    factorFov,
    horizonte,
    colorAcento,
    colorSecundario,
    tema,
  ]);

  return (
    <div
      className="pointer-events-none relative overflow-hidden bg-[#03070B]"
      style={{ width: ancho, height: alto }}
    >
      {/* Escenario 3D CGI a pantalla completa con paralaje 3D y cross-fade suave entre fases */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ background: tema.gradienteFallback, perspective: '900px' }}
      >
        {([1, 2, 3, 4] as const).map((fase) => {
          const item = FONDOS_FASE[fase];
          const activa = fase === faseDificultad;
          if (!item.src) return null;
          return (
            <img
              key={fase}
              src={item.src}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
              style={{
                objectPosition: item.objectPosition,
                opacity: activa ? (turboActivo ? 1 : 0.94) : 0,
                transform: `scale(${escalaFondo3D}) translateX(${desplazamientoParalajeX}px) rotateY(${rotacion3DY}deg)`,
              }}
            />
          );
        })}

        {/* Velo ligero superior para contraste del HUD sin opacar la profundidad 3D */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(3, 7, 11, 0.34) 0%, rgba(3, 7, 11, 0.04) 30%, rgba(3, 12, 18, 0.14) 100%)',
          }}
        />
      </div>

      {/* Capa 2.5D a 60 FPS: flota espacial, reflejos de lago, fauna neón, torres 3D y puente de 5 carriles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block"
        style={{ width: ancho, height: alto }}
      />
    </div>
  );
}
