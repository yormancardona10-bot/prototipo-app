// Moto deportiva futurista "Ghost" y piloto reactivos en SVG de alto detalle.
// Incluye sombra dinámica de salto, reflejo de asfalto, escudo hexagonal activo y propulsores reactivos.

import React, { useId } from 'react';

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
  escudos?: number;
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
  escudos = 0,
}: Props) {
  const id = useId().replace(/[:]/g, '');
  const cuerpo = `cuerpo-${id}`;
  const metal = `metal-${id}`;
  const propulsor = `propulsor-${id}`;
  const llama = `llama-${id}`;
  const visor = `visor-${id}`;

  const colorFuego = turboActivo ? '#A3E635' : colorPrimario;
  const largoLlama = 128 + Math.min(1, Math.max(0, rpm)) * 13 + (turboActivo ? 9 : 0);
  const opacidadEmisiva = Math.min(1, 0.6 + rpm * 0.35 + (turboActivo ? 0.2 : 0));
  const desfasePilotoX = Math.max(-8, Math.min(8, inclinacion * 0.35));
  const escalaSombra = Math.max(0.45, 1 - alturaSalto * 0.45);
  const opacidadSombra = Math.max(0.18, 0.58 - alturaSalto * 0.36);

  return (
    <div
      className="pointer-events-none relative"
      style={{ width: ancho, height: alto }}
    >
      {/* Sombra y reflejo neón de contacto sobre el asfalto (se queda en el suelo al saltar) */}
      <div
        className="pointer-events-none absolute left-1/2 bottom-[5%]"
        style={{
          width: ancho * 0.82,
          height: alto * 0.16,
          borderRadius: '9999px',
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0.88) 0%, ${colorFuego}66 52%, transparent 80%)`,
          transform: `translateX(-50%) scale(${escalaSombra * escala})`,
          opacity: Math.min(1, opacidadSombra + 0.2),
        }}
      />

      <div
        className="pointer-events-none"
        style={{
          width: ancho,
          height: alto,
          transform: `translateY(${-alturaSalto * 84}px) rotate(${inclinacion}deg) scale(${escala})`,
          filter: turboActivo
            ? 'drop-shadow(0 0 18px rgba(163, 230, 53, 0.85))'
            : `drop-shadow(0 0 12px ${colorPrimario}77)`,
        }}
      >
        <svg width={ancho} height={alto} viewBox="0 0 160 144">
          <defs>
            <linearGradient id={cuerpo} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#43518A" />
              <stop offset="0.45" stopColor="#1B2242" />
              <stop offset="1" stopColor="#080B18" />
            </linearGradient>
            <linearGradient id={metal} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#111936" />
              <stop offset="0.5" stopColor="#64748B" />
              <stop offset="1" stopColor="#111936" />
            </linearGradient>
            <radialGradient id={propulsor} cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="0.38" stopColor={colorFuego} stopOpacity="0.95" />
              <stop offset="1" stopColor={colorSecundario} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={llama} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="0.35" stopColor={colorFuego} stopOpacity="0.95" />
              <stop offset="1" stopColor={colorSecundario} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={visor} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={colorPrimario} />
              <stop offset="0.5" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#F0ABFC" />
            </linearGradient>
          </defs>

          {/* Onda de impacto al aterrizar */}
          {destelloAterrizaje > 0.02 && (
            <ellipse
              cx="80"
              cy="128"
              rx={38 + (1 - destelloAterrizaje) * 38}
              ry={6 + (1 - destelloAterrizaje) * 8}
              fill="none"
              stroke="#BEF264"
              strokeWidth={2.6}
              opacity={destelloAterrizaje * 0.92}
            />
          )}

          {/* Domo de escudo SST activo */}
          {escudos > 0 && !turboActivo && (
            <ellipse
              cx="80"
              cy="70"
              rx="60"
              ry="56"
              fill="rgba(34, 197, 94, 0.08)"
              stroke="#22C55E"
              strokeWidth="1.8"
              strokeDasharray="10 5"
              opacity="0.72"
            />
          )}

          {/* Aura de Turbo Overdrive */}
          {turboActivo && (
            <ellipse
              cx="80"
              cy="68"
              rx="64"
              ry="60"
              fill="rgba(163, 230, 53, 0.09)"
              stroke="#A3E635"
              strokeWidth="2.2"
              strokeDasharray="8 5"
              opacity="0.88"
            />
          )}

          {/* Estelas gemelas de escape */}
          <path
            d={`M43 99 L35 ${largoLlama}`}
            stroke={`url(#${llama})`}
            strokeWidth={turboActivo ? '9.5' : '6'}
            strokeLinecap="round"
            opacity={opacidadEmisiva}
          />
          <path
            d={`M117 99 L125 ${largoLlama}`}
            stroke={`url(#${llama})`}
            strokeWidth={turboActivo ? '9.5' : '6'}
            strokeLinecap="round"
            opacity={opacidadEmisiva}
          />

          {/* Neumático trasero ancho con banda luminosa */}
          <ellipse
            cx="80"
            cy="108"
            rx="20"
            ry="26"
            fill="#04060B"
            stroke={colorFuego}
            strokeWidth={turboActivo ? '3.8' : '3'}
          />
          <ellipse cx="80" cy="108" rx="10" ry="14" fill="#0B0F1E" stroke={colorSecundario} strokeWidth="1.8" />
          <path d="M80 84 L80 132" stroke={colorFuego} strokeWidth="2.2" opacity={opacidadEmisiva} />

          {/* Carenado principal y aletas aerodinámicas */}
          <path
            d="M80 15 L108 42 L115 92 L80 119 L45 92 L52 42 Z"
            fill={`url(#${cuerpo})`}
            stroke={colorSecundario}
            strokeWidth="2.2"
          />
          <path
            d="M80 22 L99 45 L104 88 L80 109 L56 88 L61 45 Z"
            fill={`url(#${metal})`}
            fillOpacity="0.45"
            stroke={colorPrimario}
            strokeWidth="1.4"
            opacity="0.8"
          />

          {/* Carena lateral y tomas de aire */}
          <path d="M54 45 L35 61 L44 97 L62 104 Z" fill="#080B16" stroke={colorPrimario} strokeWidth="1.7" />
          <path d="M106 45 L125 61 L116 97 L98 104 Z" fill="#080B16" stroke={colorPrimario} strokeWidth="1.7" />

          {/* Turbinas de plasma */}
          <circle cx="43" cy="91" r={turboActivo ? '16' : '13'} fill={`url(#${propulsor})`} opacity={opacidadEmisiva} />
          <circle cx="43" cy="91" r="7" fill="#0A0E1C" stroke={colorFuego} strokeWidth="2" />
          <circle cx="43" cy="91" r="3.4" fill="#FFFFFF" />

          <circle cx="117" cy="91" r={turboActivo ? '16' : '13'} fill={`url(#${propulsor})`} opacity={opacidadEmisiva} />
          <circle cx="117" cy="91" r="7" fill="#0A0E1C" stroke={colorFuego} strokeWidth="2" />
          <circle cx="117" cy="91" r="3.4" fill="#FFFFFF" />

          {/* Piloto con inclinación dinámica */}
          <g transform={`translate(${desfasePilotoX}, 0)`}>
            <path d="M80 29 L94 42 L89 65 L71 65 L66 42 Z" fill="#111827" stroke={colorSecundario} strokeWidth="1.6" />
            <path d="M74 42 L86 42 L84 58 L76 58 Z" fill={colorPrimario} opacity="0.22" />
            <circle cx="80" cy="33" r="11" fill="#181C3A" stroke={colorPrimario} strokeWidth="2.1" />
            <path d="M72 34 Q80 27 88 34" stroke={`url(#${visor})`} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </g>

          {/* Manillar táctico */}
          <path d="M56 54 L31 44" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M104 54 L129 44" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="31" cy="44" r="4" fill={colorPrimario} />
          <circle cx="129" cy="44" r="4" fill={colorPrimario} />

          {/* Luz de freno y espina central */}
          <path d="M80 66 L80 104" stroke={colorFuego} strokeWidth="2.2" opacity="0.9" />
          <path d="M71 80 L89 80" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          <path d="M80 44 L80 58" stroke="#F0ABFC" strokeWidth="2.2" opacity="0.85" />
        </svg>
      </div>
    </div>
  );
}
