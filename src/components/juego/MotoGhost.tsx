// Moto deportiva futurista "Ghost" y piloto reactivos:
// - Banking realista de chasis y piloto al girar/cambiar de carril.
// - Brillo emisivo reactivo en rueda y escapes según RPM y Turbo Overdrive.
// - Onda de destello al aterrizar de un salto y librea dinámica del Garaje.

import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface Props {
  ancho?: number;
  alto?: number;
  inclinacion?: number;
  alturaSalto?: number;
  escala?: number;
  colorPrimario?: string;
  colorSecundario?: string;
  rpm?: number;
  turboActivo?: boolean;
  destelloAterrizaje?: number;
}

export function MotoGhost({
  ancho = 150,
  alto = 132,
  inclinacion = 0,
  alturaSalto = 0,
  escala = 1,
  colorPrimario = '#22D3EE',
  colorSecundario = '#A855F7',
  rpm = 0.5,
  turboActivo = false,
  destelloAterrizaje = 0,
}: Props) {
  const id = useId().replace(/[:]/g, '');
  const cuerpo = `cuerpo-${id}`;
  const propulsor = `propulsor-${id}`;
  const llama = `llama-${id}`;
  const visor = `visor-${id}`;

  const colorFuego = turboActivo ? '#A3E635' : colorPrimario;
  const largoLlama = 126 + Math.min(1, Math.max(0, rpm)) * 12 + (turboActivo ? 8 : 0);
  const opacidadEmisiva = Math.min(1, 0.55 + rpm * 0.35 + (turboActivo ? 0.2 : 0));
  const desfasePilotoX = Math.max(-7, Math.min(7, inclinacion * 0.32));

  return (
    <View
      pointerEvents="none"
      style={{
        width: ancho,
        height: alto,
        transform: [
          { translateY: -alturaSalto * 78 },
          { rotate: `${inclinacion}deg` },
          { scale: escala },
        ],
      }}
    >
      <Svg width={ancho} height={alto} viewBox="0 0 160 144">
        <Defs>
          <LinearGradient id={cuerpo} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#26245C" />
            <Stop offset="0.55" stopColor="#0E1024" />
            <Stop offset="1" stopColor="#05060E" />
          </LinearGradient>
          <RadialGradient id={propulsor} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="0.4" stopColor={colorFuego} stopOpacity="0.95" />
            <Stop offset="1" stopColor={colorSecundario} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={llama} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colorFuego} stopOpacity="0.95" />
            <Stop offset="1" stopColor={colorSecundario} stopOpacity="0" />
          </LinearGradient>
          <LinearGradient id={visor} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colorPrimario} />
            <Stop offset="1" stopColor="#F0ABFC" />
          </LinearGradient>
        </Defs>

        {/* Aura y sombra de pista */}
        <Ellipse cx="80" cy="130" rx="54" ry="8" fill={colorFuego} opacity={0.14 + rpm * 0.12} />
        <Ellipse cx="80" cy="130" rx="32" ry="4.5" fill={colorSecundario} opacity="0.22" />

        {/* Destello reactivo al aterrizar de un salto */}
        {destelloAterrizaje > 0.02 && (
          <Ellipse
            cx="80"
            cy="130"
            rx={38 + (1 - destelloAterrizaje) * 36}
            ry={6 + (1 - destelloAterrizaje) * 7}
            fill="none"
            stroke="#BEF264"
            strokeWidth={2.5}
            opacity={destelloAterrizaje * 0.9}
          />
        )}

        {/* Escudo energético cuando Turbo Overdrive está activo */}
        {turboActivo && (
          <Ellipse
            cx="80"
            cy="68"
            rx="62"
            ry="58"
            fill="none"
            stroke="#A3E635"
            strokeWidth="2"
            strokeDasharray="8 6"
            opacity="0.72"
          />
        )}

        {/* Estelas reactivas de los propulsores */}
        <Path
          d={`M44 100 L37 ${largoLlama}`}
          stroke={`url(#${llama})`}
          strokeWidth={turboActivo ? '8' : '5.5'}
          strokeLinecap="round"
          opacity={opacidadEmisiva}
        />
        <Path
          d={`M116 100 L123 ${largoLlama}`}
          stroke={`url(#${llama})`}
          strokeWidth={turboActivo ? '8' : '5.5'}
          strokeLinecap="round"
          opacity={opacidadEmisiva}
        />

        {/* Rueda trasera con aro emisivo según RPM */}
        <Ellipse
          cx="80"
          cy="108"
          rx="19"
          ry="25"
          fill="#05050C"
          stroke={colorFuego}
          strokeWidth={turboActivo ? '3.8' : '3'}
        />
        <Ellipse
          cx="80"
          cy="108"
          rx="9"
          ry="13"
          fill="#0B0B18"
          stroke={colorSecundario}
          strokeWidth="2"
        />
        <Path d="M80 85 L80 131" stroke={colorFuego} strokeWidth="1.8" opacity={opacidadEmisiva} />

        {/* Cuerpo aerodinámico principal */}
        <Path
          d="M80 16 L106 42 L113 92 L80 118 L47 92 L54 42 Z"
          fill={`url(#${cuerpo})`}
          stroke={colorSecundario}
          strokeWidth="2.2"
        />
        <Path
          d="M80 24 L98 45 L103 88 L80 108 L57 88 L62 45 Z"
          fill="none"
          stroke={colorPrimario}
          strokeWidth="1.3"
          opacity="0.65"
        />

        {/* Carenados laterales */}
        <Path d="M55 46 L38 61 L46 96 L62 104 Z" fill="#0A0A16" stroke={colorPrimario} strokeWidth="1.6" />
        <Path d="M105 46 L122 61 L114 96 L98 104 Z" fill="#0A0A16" stroke={colorPrimario} strokeWidth="1.6" />

        {/* Propulsores gemelos */}
        <Circle cx="43" cy="91" r={turboActivo ? '15' : '13'} fill={`url(#${propulsor})`} opacity={opacidadEmisiva} />
        <Circle cx="43" cy="91" r="7" fill="#0B0B18" stroke={colorFuego} strokeWidth="2" />
        <Circle cx="43" cy="91" r="3.2" fill="#FFFFFF" />

        <Circle cx="117" cy="91" r={turboActivo ? '15' : '13'} fill={`url(#${propulsor})`} opacity={opacidadEmisiva} />
        <Circle cx="117" cy="91" r="7" fill="#0B0B18" stroke={colorFuego} strokeWidth="2" />
        <Circle cx="117" cy="91" r="3.2" fill="#FFFFFF" />

        {/* Piloto con inclinación corporal activa (body lean) */}
        <G transform={`translate(${desfasePilotoX}, 0)`}>
          <Path d="M80 29 L93 42 L88 64 L72 64 L67 42 Z" fill="#12121E" stroke={colorSecundario} strokeWidth="1.5" />
          <Circle cx="80" cy="33" r="10.5" fill="#1E1B4B" stroke={colorPrimario} strokeWidth="2" />
          <Path d="M73 34 Q80 28 87 34" stroke={`url(#${visor})`} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </G>

        {/* Semimanillares */}
        <Path d="M57 54 L33 45" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        <Path d="M103 54 L127 45" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        <Circle cx="33" cy="45" r="4" fill={colorPrimario} />
        <Circle cx="127" cy="45" r="4" fill={colorPrimario} />

        {/* Espina dorsal luminosa */}
        <Path d="M80 66 L80 104" stroke={colorFuego} strokeWidth="1.8" opacity="0.8" />
        <Path d="M80 44 L80 58" stroke="#F0ABFC" strokeWidth="2.2" opacity="0.85" />
      </Svg>
    </View>
  );
}
