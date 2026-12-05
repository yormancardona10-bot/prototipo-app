// Componentes HUD de telemetría de precisión para SISGESST:
// Barra segmentada táctica e indicador radial SVG de alto contraste.

import React from 'react';

interface BarraProps {
  porcentaje: number;
  color?: string;
  segmentos?: number;
  alto?: number;
}

export function BarraSegmentadaHud({
  porcentaje,
  color = '#22C55E',
  segmentos = 14,
  alto = 8,
}: BarraProps) {
  const seguro = Math.max(0, Math.min(100, porcentaje));
  const activos = Math.round((seguro / 100) * segmentos);

  return (
    <div className="flex w-full flex-row gap-[3px]" style={{ height: alto }}>
      {Array.from({ length: segmentos }, (_, idx) => {
        const encendido = idx < activos;
        return (
          <div
            key={idx}
            className="flex-1 rounded-[2px] transition-all duration-200"
            style={{
              backgroundColor: encendido ? color : 'rgba(136, 181, 154, 0.14)',
              opacity: encendido ? 0.72 + (idx / segmentos) * 0.28 : 1,
            }}
          />
        );
      })}
    </div>
  );
}

interface RadialProps {
  porcentaje: number | null;
  color: string;
  tamano?: number;
  subtitulo?: string;
}

export function IndicadorRadialHud({
  porcentaje,
  color,
  tamano = 84,
  subtitulo = 'PHVA',
}: RadialProps) {
  const grosor = 7;
  const radio = (tamano - grosor * 2) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const valor = Math.max(0, Math.min(100, porcentaje ?? 0));
  const dashOffset = circunferencia * (1 - valor / 100);

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: tamano, height: tamano }}
    >
      <svg width={tamano} height={tamano} className="-rotate-90">
        <circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke="rgba(136, 181, 154, 0.16)"
          strokeWidth={grosor}
          fill="none"
        />
        <circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={color}
          strokeWidth={grosor}
          strokeDasharray={`${circunferencia} ${circunferencia}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-300"
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[16px] font-black leading-none" style={{ color }}>
          {porcentaje == null ? '—' : `${Math.round(valor)}%`}
        </span>
        <span className="mt-0.5 text-[7.5px] font-extrabold tracking-[0.7px] text-[#88B59A]">
          {subtitulo}
        </span>
      </div>
    </div>
  );
}
