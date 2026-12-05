// Entorno 3D/2.5D V3 de F5 Ghost: Puente suspendido ensanchado + Metrópoli Cyber-Industrial.
// Cumple estrictamente con Object Pooling: los descriptores de rascacielos, torres, antenas,
// rótulos holográficos, arcos y estelas están preasignados fuera del render y reciclan su Z
// mediante aritmética modular sin crear colecciones dinámicas por frame (60 FPS constantes).

import React from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { PERSPECTIVA, Z_VISTA } from '@/game/f5Ghost';

interface Props {
  ancho: number;
  alto: number;
  distancia: number;
  tiempo: number;
  compacto?: boolean;
  velocidad?: number;
  turboActivo?: boolean;
  bpmRadio?: number;
}

function hashDeterminista(indice: number, semilla: number): number {
  const v = Math.sin(indice * 12.9898 + semilla * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

const ESTRELLAS = Array.from({ length: 34 }, (_, i) => ({
  x: hashDeterminista(i, 1),
  y: hashDeterminista(i, 2) * 0.82,
  tamano: 1 + hashDeterminista(i, 3) * 1.6,
  opacidad: 0.25 + hashDeterminista(i, 4) * 0.65,
  fase: hashDeterminista(i, 5) * Math.PI * 2,
}));

const SKYLINE_FONDO = Array.from({ length: 18 }, (_, i) => ({
  x: (i / 18) * 0.98,
  ancho: 0.042 + hashDeterminista(i, 11) * 0.048,
  alto: 0.16 + hashDeterminista(i, 12) * 0.34,
  color: i % 3 === 0 ? '#22C55E' : i % 3 === 1 ? '#22D3EE' : '#F59E0B',
}));

const NAVES_FONDO = [
  { y: 0.26, vel: 0.13, x0: 0.1, color: '#22D3EE', ancho: 18 },
  { y: 0.42, vel: -0.18, x0: 0.72, color: '#A3E635', ancho: 22 },
  { y: 0.58, vel: 0.1, x0: 0.38, color: '#F59E0B', ancho: 16 },
  { y: 0.34, vel: -0.12, x0: 0.88, color: '#38BDF8', ancho: 15 },
] as const;

const ROTULOS_HOLO = ['SST-01', 'NEXUS', 'GTC-45', 'SECTOR', 'MATRIX', 'CORE'] as const;

interface SlotEdificioPool {
  id: number;
  lado: -1 | 1;
  zBase: number;
  paralaje: number;
  separacionLateral: number;
  anchoBase: number;
  altoBase: number;
  colorNeon: string;
  conAntena: boolean;
  rotulo: string | null;
}

const CICLO_Z_CIUDAD = 64;

/** Pool estático de 16 rascacielos y estructuras industriales (8 por flanco del puente). */
const POOL_EDIFICIOS_LATERALES: readonly SlotEdificioPool[] = Array.from(
  { length: 16 },
  (_, idx) => {
    const lado: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const par = Math.floor(idx / 2);
    const paleta = ['#22C55E', '#22D3EE', '#F59E0B', '#A3E635'] as const;
    return {
      id: idx,
      lado,
      zBase: par * (CICLO_Z_CIUDAD / 8) + (lado > 0 ? 3.8 : 0),
      paralaje: 0.72 + (par % 3) * 0.12,
      separacionLateral: 1.06 + (par % 2) * 0.22,
      anchoBase: 46 + hashDeterminista(idx, 21) * 34,
      altoBase: 105 + hashDeterminista(idx, 22) * 115,
      colorNeon: paleta[idx % paleta.length],
      conAntena: idx % 3 === 0,
      rotulo: idx % 4 === 0 ? ROTULOS_HOLO[(idx / 4) % ROTULOS_HOLO.length] : null,
    };
  }
);

const INDICES_REJILLA = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const INDICES_PILARES_PUENTE = [0, 1, 2, 3] as const;
const ESTELAS = Array.from({ length: 14 }, (_, i) => ({
  x: i % 2 === 0 ? 0.04 + hashDeterminista(i, 31) * 0.16 : 0.8 + hashDeterminista(i, 31) * 0.16,
  fase: hashDeterminista(i, 32),
  largo: 0.07 + hashDeterminista(i, 33) * 0.13,
  color: i % 3 === 0 ? '#A3E635' : '#22D3EE',
}));

export function PistaNeon({
  ancho,
  alto,
  distancia,
  tiempo,
  compacto = false,
  velocidad = 24,
  turboActivo = false,
  bpmRadio = 0,
}: Props) {
  const factorVel = Math.max(0, Math.min(1, (velocidad - 16) / 46));
  const factorFov = 1 + factorVel * 0.12 + (turboActivo ? 0.1 : 0);
  const pulsoRadio =
    bpmRadio > 0 ? 0.5 + 0.5 * Math.sin(tiempo * ((bpmRadio / 60) * Math.PI * 2)) : 0.35;

  const horizonte = alto * (0.31 - (turboActivo ? 0.014 : 0));
  const centro = ancho / 2;
  // Calzada ensanchada para dar mayor margen de maniobra en los 3 carriles
  const mitadCalzada = ancho * 0.65 * factorFov;
  const mitadPuente = mitadCalzada * 1.13;
  const radioAgujero = Math.max(18, Math.min(ancho, alto) * (compacto ? 0.072 : 0.084));

  const desfaseRejilla = distancia % 4;
  const desfasePilar = distancia % 15;

  return (
    <View pointerEvents="none" style={{ width: ancho, height: alto, backgroundColor: '#03070B' }}>
      {/* Bóveda estelar */}
      {ESTRELLAS.map((estrella, i) => {
        const parpadeo = 0.65 + 0.35 * Math.sin(tiempo * 1.7 + estrella.fase);
        return (
          <View
            key={`est-${i}`}
            style={{
              position: 'absolute',
              left: estrella.x * ancho,
              top: estrella.y * horizonte,
              width: estrella.tamano,
              height: estrella.tamano,
              borderRadius: estrella.tamano / 2,
              backgroundColor: i % 4 === 0 ? '#A3E635' : '#E0F2FE',
              opacity: estrella.opacidad * parpadeo,
            }}
          />
        );
      })}

      {/* Skyline metropolitano lejano en el horizonte */}
      {SKYLINE_FONDO.map((torre, i) => (
        <View
          key={`sky-${i}`}
          style={{
            position: 'absolute',
            left: torre.x * ancho,
            top: horizonte - torre.alto * horizonte,
            width: torre.ancho * ancho,
            height: torre.alto * horizonte + 2,
            backgroundColor: '#060D14',
            borderTopWidth: 1.5,
            borderLeftWidth: 0.5,
            borderRightWidth: 0.5,
            borderColor: `${torre.color}66`,
            paddingTop: 4,
            paddingHorizontal: 3,
            gap: 3,
          }}
        >
          <View style={{ height: 2, width: '72%', backgroundColor: torre.color, opacity: 0.5 }} />
          <View style={{ height: 2, width: '48%', backgroundColor: torre.color, opacity: 0.32 }} />
        </View>
      ))}

      {/* Tráfico aéreo de naves y transportes en el horizonte */}
      {NAVES_FONDO.map((nave, i) => {
        const raw = (nave.x0 + tiempo * nave.vel) % 1.2;
        const norm = raw < 0 ? raw + 1.2 : raw;
        return (
          <View
            key={`nave-${i}`}
            style={{
              position: 'absolute',
              left: (norm - 0.1) * ancho,
              top: nave.y * horizonte,
              width: nave.ancho,
              height: 3.5,
              borderRadius: 2,
              backgroundColor: nave.color,
            }}
          />
        );
      })}

      {/* Singularidad / Núcleo orbital en el punto de fuga */}
      <View
        style={{
          position: 'absolute',
          left: centro - radioAgujero * 1.45,
          top: horizonte - radioAgujero * 1.95,
          width: radioAgujero * 2.9,
          height: radioAgujero * 2.9,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            position: 'absolute',
            width: radioAgujero * 2.85,
            height: radioAgujero * 0.75,
            borderRadius: 999,
            borderWidth: 1.8,
            borderColor: turboActivo ? 'rgba(163, 230, 53, 0.75)' : 'rgba(34, 211, 238, 0.55)',
            transform: [{ rotate: `${-9 + Math.sin(tiempo * 1.5) * 7}deg` }],
          }}
        />
        <View
          style={{
            width: radioAgujero * 1.95,
            height: radioAgujero * 1.95,
            borderRadius: radioAgujero,
            backgroundColor: '#020408',
            borderWidth: 2,
            borderColor: turboActivo ? '#A3E635' : '#22C55E',
          }}
        />
      </View>

      {/* Escena SVG principal: Metrópoli Lateral Reciclada (Pool) + Puente Suspendido Ancho */}
      <Svg width={ancho} height={alto} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Defs>
          <LinearGradient id="asfaltoPuente" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0A151E" stopOpacity="1" />
            <Stop offset="0.5" stopColor="#060D13" stopOpacity="1" />
            <Stop offset="1" stopColor="#03070A" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="hombroPuente" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0E2219" stopOpacity="0.95" />
            <Stop offset="1" stopColor="#05100B" stopOpacity="1" />
          </LinearGradient>
        </Defs>

        {/* 1. Metrópoli Cyber-Industrial reciclada con Object Pooling (de atrás hacia adelante) */}
        {!compacto &&
          POOL_EDIFICIOS_LATERALES.map((slot) => {
            const z =
              (((slot.zBase - distancia * slot.paralaje) % CICLO_Z_CIUDAD) + CICLO_Z_CIUDAD) %
                CICLO_Z_CIUDAD +
              3;
            if (z > Z_VISTA) return null;
            const p = 1 / (1 + z * PERSPECTIVA);
            const yBase = horizonte + (alto - horizonte) * p + 18 * p;
            const wEd = slot.anchoBase * p;
            const hEd = slot.altoBase * p;
            const bordeExteriorPuente = mitadPuente * p;
            const xCentroEd =
              centro + slot.lado * (bordeExteriorPuente + wEd * 0.52 * slot.separacionLateral);
            const xIzq = xCentroEd - wEd / 2;
            const yTop = yBase - hEd;
            const opacidadProf = Math.min(0.95, 0.25 + p * 0.95);

            return (
              <G key={`ed-pool-${slot.id}`} opacity={opacidadProf}>
                {/* Cuerpo de rascacielos / planta vertical */}
                <Rect
                  x={xIzq}
                  y={yTop}
                  width={wEd}
                  height={hEd + 30 * p}
                  fill="#061017"
                  stroke={slot.colorNeon}
                  strokeOpacity={0.55}
                  strokeWidth={Math.max(0.8, 1.5 * p)}
                />
                {/* Franja arquitectónica superior neón */}
                <Line
                  x1={xIzq}
                  y1={yTop + 3 * p}
                  x2={xIzq + wEd}
                  y2={yTop + 3 * p}
                  stroke={slot.colorNeon}
                  strokeWidth={Math.max(1.2, 2.6 * p)}
                />
                {/* Ventanas iluminadas modulares */}
                <Line
                  x1={xIzq + wEd * 0.18}
                  y1={yTop + hEd * 0.18}
                  x2={xIzq + wEd * 0.82}
                  y2={yTop + hEd * 0.18}
                  stroke={slot.colorNeon}
                  strokeOpacity={0.48}
                  strokeWidth={Math.max(1, 2.2 * p)}
                  strokeDasharray="4 3"
                />
                <Line
                  x1={xIzq + wEd * 0.18}
                  y1={yTop + hEd * 0.36}
                  x2={xIzq + wEd * 0.72}
                  y2={yTop + hEd * 0.36}
                  stroke="#E2E8F0"
                  strokeOpacity={0.32}
                  strokeWidth={Math.max(1, 2 * p)}
                  strokeDasharray="3 4"
                />
                <Line
                  x1={xIzq + wEd * 0.22}
                  y1={yTop + hEd * 0.55}
                  x2={xIzq + wEd * 0.82}
                  y2={yTop + hEd * 0.55}
                  stroke={slot.colorNeon}
                  strokeOpacity={0.4}
                  strokeWidth={Math.max(1, 2 * p)}
                  strokeDasharray="5 3"
                />

                {/* Antena de telecomunicaciones con baliza */}
                {slot.conAntena && (
                  <>
                    <Line
                      x1={xCentroEd}
                      y1={yTop}
                      x2={xCentroEd}
                      y2={yTop - 22 * p}
                      stroke={slot.colorNeon}
                      strokeOpacity={0.7}
                      strokeWidth={Math.max(0.8, 1.4 * p)}
                    />
                    <Circle
                      cx={xCentroEd}
                      cy={yTop - 23 * p}
                      r={Math.max(1.2, 2.6 * p)}
                      fill="#F59E0B"
                    />
                  </>
                )}

                {/* Rótulo holográfico minimalista cuando está en plano medio/cercano */}
                {slot.rotulo && p > 0.28 && (
                  <G>
                    <Rect
                      x={xIzq + wEd * 0.1}
                      y={yTop + hEd * 0.24}
                      width={wEd * 0.8}
                      height={11 * p}
                      rx={2}
                      fill="#04120C"
                      stroke={slot.colorNeon}
                      strokeWidth={0.9}
                    />
                    <SvgText
                      x={xCentroEd}
                      y={yTop + hEd * 0.24 + 8.2 * p}
                      fill={slot.colorNeon}
                      fontSize={Math.max(6, 7.5 * p)}
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {slot.rotulo}
                    </SvgText>
                  </G>
                )}
              </G>
            );
          })}

        {/* 2. Estructura exterior y hombros del puente suspendido */}
        <Polygon
          points={`${centro},${horizonte} ${centro - mitadPuente},${alto} ${centro + mitadPuente},${alto}`}
          fill="url(#hombroPuente)"
        />

        {/* 3. Calzada principal amplia de 3 carriles */}
        <Polygon
          points={`${centro},${horizonte} ${centro - mitadCalzada},${alto} ${centro + mitadCalzada},${alto}`}
          fill="url(#asfaltoPuente)"
        />

        {/* Reflejo central sobre el asfalto */}
        <Polygon
          points={`${centro - 7},${horizonte} ${centro + 7},${horizonte} ${centro + mitadCalzada * 0.24},${alto} ${centro - mitadCalzada * 0.24},${alto}`}
          fill={turboActivo ? '#A3E635' : '#22D3EE'}
          opacity={0.04 + pulsoRadio * 0.05}
        />

        {/* Rejilla transversal de velocidad */}
        {INDICES_REJILLA.map((idx) => {
          const z = 4 - desfaseRejilla + idx * 4;
          if (z < 3.5 || z > Z_VISTA) return null;
          const p = 1 / (1 + z * PERSPECTIVA);
          const y = horizonte + (alto - horizonte) * p;
          const m = mitadCalzada * p;
          return (
            <Line
              key={`rej-${idx}`}
              x1={centro - m}
              y1={y}
              x2={centro + m}
              y2={y}
              stroke="#22C55E"
              strokeOpacity={0.07 + p * 0.22}
              strokeWidth={1}
            />
          );
        })}

        {/* Líneas divisorias de los 3 carriles ensanchados */}
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro - mitadCalzada * 0.333}
          y2={alto}
          stroke="#22D3EE"
          strokeOpacity={0.34}
          strokeWidth={1.4}
          strokeDasharray="8 10"
        />
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro + mitadCalzada * 0.333}
          y2={alto}
          stroke="#22D3EE"
          strokeOpacity={0.34}
          strokeWidth={1.4}
          strokeDasharray="8 10"
        />

        {/* Barandas luminosas del puente + rieles exteriores */}
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro - mitadCalzada}
          y2={alto}
          stroke={turboActivo ? '#A3E635' : '#22C55E'}
          strokeOpacity={0.14 + pulsoRadio * 0.16}
          strokeWidth={10}
        />
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro + mitadCalzada}
          y2={alto}
          stroke={turboActivo ? '#A3E635' : '#22C55E'}
          strokeOpacity={0.14 + pulsoRadio * 0.16}
          strokeWidth={10}
        />
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro - mitadCalzada}
          y2={alto}
          stroke={turboActivo ? '#BEF264' : '#22D3EE'}
          strokeWidth={2.4}
        />
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro + mitadCalzada}
          y2={alto}
          stroke={turboActivo ? '#BEF264' : '#22D3EE'}
          strokeWidth={2.4}
        />
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro - mitadPuente}
          y2={alto}
          stroke="#A3E635"
          strokeOpacity={0.45}
          strokeWidth={1.4}
        />
        <Line
          x1={centro}
          y1={horizonte}
          x2={centro + mitadPuente}
          y2={alto}
          stroke="#A3E635"
          strokeOpacity={0.45}
          strokeWidth={1.4}
        />

        {/* Pilares de suspensión y tirantes estructurales del puente */}
        {INDICES_PILARES_PUENTE.map((idx) => {
          const z = 8 - desfasePilar + idx * 15;
          if (z < 5 || z > Z_VISTA) return null;
          const p = 1 / (1 + z * PERSPECTIVA);
          const y = horizonte + (alto - horizonte) * p;
          const mExt = mitadPuente * p;
          const mInt = mitadCalzada * p;
          const hTorre = 84 * p;
          const colorPilar = idx % 2 === 0 ? '#22C55E' : '#22D3EE';

          return (
            <G key={`pilar-susp-${idx}`}>
              {/* Torres laterales */}
              <Line
                x1={centro - mExt}
                y1={y}
                x2={centro - mExt}
                y2={y - hTorre}
                stroke={colorPilar}
                strokeOpacity={0.72}
                strokeWidth={Math.max(1.5, 3.2 * p)}
              />
              <Line
                x1={centro + mExt}
                y1={y}
                x2={centro + mExt}
                y2={y - hTorre}
                stroke={colorPilar}
                strokeOpacity={0.72}
                strokeWidth={Math.max(1.5, 3.2 * p)}
              />
              {/* Cables tensores diagonales */}
              <Line
                x1={centro - mExt}
                y1={y - hTorre * 0.88}
                x2={centro - mInt}
                y2={y}
                stroke={colorPilar}
                strokeOpacity={0.35}
                strokeWidth={1}
              />
              <Line
                x1={centro + mExt}
                y1={y - hTorre * 0.88}
                x2={centro + mInt}
                y2={y}
                stroke={colorPilar}
                strokeOpacity={0.35}
                strokeWidth={1}
              />
              {/* Pórtico transversal elevado */}
              <Line
                x1={centro - mExt}
                y1={y - hTorre}
                x2={centro + mExt}
                y2={y - hTorre}
                stroke={colorPilar}
                strokeOpacity={0.48}
                strokeWidth={Math.max(1, 2.2 * p)}
              />
            </G>
          );
        })}

        {/* Líneas de velocidad (Speed Lines) en los flancos */}
        {ESTELAS.map((estela, indice) => {
          const progreso = ((distancia * (turboActivo ? 0.95 : 0.6) + estela.fase * 100) % 100) / 100;
          const y = horizonte + (alto - horizonte) * (0.1 + progreso * 0.9);
          const x = estela.x * ancho;
          const escalaVel = 0.35 + factorVel * 0.65 + (turboActivo ? 0.55 : 0);
          return (
            <Line
              key={`spd-${indice}`}
              x1={x}
              y1={y}
              x2={x}
              y2={y - estela.largo * alto * (0.28 + progreso) * escalaVel}
              stroke={turboActivo && indice % 2 === 0 ? '#BEF264' : estela.color}
              strokeOpacity={Math.min(0.85, (0.12 + progreso * 0.3) * escalaVel)}
              strokeWidth={turboActivo ? 1.8 : 1.3}
              strokeLinecap="round"
            />
          );
        })}

        {/* Línea de horizonte neón */}
        <Line
          x1={0}
          y1={horizonte}
          x2={ancho}
          y2={horizonte}
          stroke="#22C55E"
          strokeOpacity={0.32}
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
}
