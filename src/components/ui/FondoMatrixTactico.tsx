// Fondo atmosférico Xbox Matrix / Telemetría Táctica para Web.

import React, { useId } from 'react';

interface Props {
  conHorizonte?: boolean;
}

export function FondoMatrixTactico({ conHorizonte = true }: Props) {
  const uid = useId().replace(/[:]/g, '');
  const gridId = `grid-${uid}`;
  const auraTopId = `auraTop-${uid}`;
  const auraCyanId = `auraCyan-${uid}`;
  const domoId = `domo-${uid}`;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040A06]">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
            <line x1="32" y1="0" x2="32" y2="32" stroke="#22C55E" strokeOpacity="0.11" strokeWidth="1" />
            <line x1="0" y1="32" x2="32" y2="32" stroke="#22C55E" strokeOpacity="0.11" strokeWidth="1" />
          </pattern>

          <radialGradient id={auraTopId} cx="32%" cy="16%" r="70%">
            <stop offset="0%" stopColor="#166534" stopOpacity="0.48" />
            <stop offset="52%" stopColor="#0A2617" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#040906" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={auraCyanId} cx="82%" cy="44%" r="55%">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#0F2922" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#040906" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={domoId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22C55E" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#A3E635" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="100%" height="100%" fill={`url(#${auraTopId})`} />
        <rect x="0" y="0" width="100%" height="100%" fill={`url(#${gridId})`} />
        <rect x="0" y="0" width="100%" height="100%" fill={`url(#${auraCyanId})`} />

        {conHorizonte && (
          <ellipse
            cx="50%"
            cy="104%"
            rx="78%"
            ry="140"
            fill="none"
            stroke={`url(#${domoId})`}
            strokeWidth="1.4"
          />
        )}
      </svg>

      {/* Haz de escaneo táctico */}
      <div
        className="animate-scan-sweep absolute top-0 right-0 left-0 h-[110px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(34,197,94,0) 0%, rgba(163,230,53,0.08) 45%, rgba(45,212,191,0.16) 70%, rgba(34,197,94,0) 100%)',
        }}
      />

      {/* Viñeta superior e inferior */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,9,6,0.58) 0%, rgba(4,9,6,0) 35%, rgba(4,9,6,0.86) 100%)',
        }}
      />
    </div>
  );
}
