// Escultura Supernova Orbital 3D interactiva para Web.
// Integra el núcleo volumétrico SST con anillos contrarrotantes y los 5 botones vivos.

import React, { useId, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  type LucideIcon,
} from 'lucide-react';

export interface NodoOrbital {
  id: string;
  titulo: string;
  etiqueta: string;
  ruta: string;
  color: string;
  Icono: LucideIcon;
}

const NODOS_SUPERNOVA: readonly NodoOrbital[] = [
  { id: 'mando', titulo: 'Centro de Mando', etiqueta: '01 HUB', ruta: '/panel', color: '#A3E635', Icono: Activity },
  { id: 'gemelo', titulo: 'Gemelo 3D', etiqueta: '3D LIVE', ruta: '/gemelo', color: '#2DD4BF', Icono: Cpu },
  { id: 'gtc45', titulo: 'Matriz GTC-45', etiqueta: 'RIESGOS', ruta: '/gtc45', color: '#F59E0B', Icono: AlertTriangle },
  { id: 'res0312', titulo: 'Res. 0312 PHVA', etiqueta: '21 EST.', ruta: '/phva', color: '#22C55E', Icono: ClipboardCheck },
  { id: 'informe', titulo: 'Informe Ejecutivo', etiqueta: 'ACTA SST', ruta: '/informe', color: '#38BDF8', Icono: FileCheck2 },
];

interface Props {
  puntajePhva?: number | null;
  onNavegar: (ruta: string) => void;
}

export function HeroOrbital({ puntajePhva, onNavegar }: Props) {
  const uid = useId().replace(/[:]/g, '');
  const [nodoActivo, setNodoActivo] = useState<string>('mando');

  const colorResonancia =
    NODOS_SUPERNOVA.find((n) => n.id === nodoActivo)?.color ?? '#A3E635';

  const gradNucleo = `gradNucleo-${uid}`;
  const gradEsfera = `gradEsfera-${uid}`;
  const gradDomo = `gradDomo-${uid}`;

  const activarYNavegar = (nodo: NodoOrbital) => {
    setNodoActivo(nodo.id);
    onNavegar(nodo.ruta);
  };

  const nodosSuperiores = NODOS_SUPERNOVA.slice(0, 2);
  const nodosInferiores = NODOS_SUPERNOVA.slice(2, 4);
  const nodoCentralInf = NODOS_SUPERNOVA[4];

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-2 rounded-[20px] border border-[#A3E635]/25 bg-[#060F0A]/80 p-3 backdrop-blur-sm">
      {/* Cabecera de telemetría */}
      <div className="mb-0.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <span
            className="h-[7px] w-[7px] rounded-full"
            style={{ backgroundColor: colorResonancia }}
          />
          <span className="text-[9px] font-extrabold tracking-[0.9px] text-[#A7C4B5]">
            NÚCLEO SUPERNOVA 3D · INTERACTIVO
          </span>
        </div>
        <span className="text-[8.5px] font-black tracking-[0.8px]" style={{ color: colorResonancia }}>
          TOCA UN NODO
        </span>
      </div>

      {/* Fila superior */}
      <div className="grid grid-cols-2 gap-2">
        {nodosSuperiores.map((nodo) => (
          <BotonSatelite3D
            key={nodo.id}
            nodo={nodo}
            activo={nodoActivo === nodo.id}
            onHover={() => setNodoActivo(nodo.id)}
            onPress={() => activarYNavegar(nodo)}
          />
        ))}
      </div>

      {/* Escena central orbital */}
      <div className="relative my-1 flex h-[220px] items-center justify-center">
        <div
          className="animate-core-pulse pointer-events-none absolute h-[206px] w-[206px] rounded-full border"
          style={{
            borderColor: `${colorResonancia}38`,
            backgroundColor: `${colorResonancia}10`,
          }}
        />

        {/* Anillos exteriores */}
        <div className="animate-spin-slow pointer-events-none absolute inset-0 flex items-center justify-center">
          <svg width="240" height="240" viewBox="0 0 280 280">
            <ellipse
              cx="140"
              cy="140"
              rx="126"
              ry="50"
              fill="none"
              stroke="#A3E635"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeDasharray="6 8"
              transform="rotate(-26 140 140)"
            />
            <ellipse
              cx="140"
              cy="140"
              rx="114"
              ry="42"
              fill="none"
              stroke="#2DD4BF"
              strokeOpacity="0.52"
              strokeWidth="1.3"
              transform="rotate(44 140 140)"
            />
            <circle cx="252" cy="96" r="6" fill="#A3E635" />
            <circle cx="252" cy="96" r="12" fill="#A3E635" opacity="0.2" />
            <circle cx="36" cy="182" r="5" fill="#2DD4BF" />
            <circle cx="36" cy="182" r="10" fill="#2DD4BF" opacity="0.2" />
          </svg>
        </div>

        {/* Anillos interiores */}
        <div className="animate-spin-reverse pointer-events-none absolute inset-0 flex items-center justify-center">
          <svg width="240" height="240" viewBox="0 0 280 280">
            <ellipse
              cx="140"
              cy="140"
              rx="94"
              ry="34"
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.48"
              strokeWidth="1.2"
              strokeDasharray="3 6"
              transform="rotate(-68 140 140)"
            />
            <circle
              cx="140"
              cy="140"
              r="76"
              fill="none"
              stroke={colorResonancia}
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
            <circle cx="184" cy="214" r="4.5" fill="#F59E0B" />
            <circle cx="94" cy="68" r="4" fill="#38BDF8" />
          </svg>
        </div>

        {/* Núcleo táctil */}
        <button
          type="button"
          onClick={() => onNavegar('/panel')}
          aria-label="Abrir Centro de Mando desde el núcleo 3D"
          className="animate-core-pulse relative flex h-[128px] w-[128px] cursor-pointer items-center justify-center rounded-full transition active:scale-95"
        >
          <svg width="128" height="128" viewBox="0 0 128 128">
            <defs>
              <radialGradient id={gradNucleo} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={colorResonancia} stopOpacity="0.55" />
                <stop offset="65%" stopColor="#22C55E" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#040906" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={gradEsfera} cx="36%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#193826" stopOpacity="0.98" />
                <stop offset="55%" stopColor="#091910" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#030805" stopOpacity="1" />
              </radialGradient>
              <radialGradient id={gradDomo} cx="32%" cy="24%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="64" cy="64" r="60" fill={`url(#${gradNucleo})`} />
            <circle cx="64" cy="64" r="44" fill={`url(#${gradEsfera})`} stroke={colorResonancia} strokeWidth="2" />
            <circle cx="64" cy="64" r="37" fill="none" stroke="#2DD4BF" strokeOpacity="0.38" strokeWidth="1" />
            <g opacity="0.22">
              <rect x="47" y="57" width="34" height="14" rx="4" fill={colorResonancia} />
              <rect x="57" y="47" width="14" height="34" rx="4" fill={colorResonancia} />
            </g>
            <path d="M 36 46 A 32 32 0 0 1 88 42" fill="none" stroke={`url(#${gradDomo})`} strokeWidth="4" strokeLinecap="round" />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-[22px] font-black leading-none text-[#F4FFE6]">
              {puntajePhva != null ? `${Math.round(puntajePhva)}%` : 'SST'}
            </span>
            <span
              className="mt-0.5 text-[8px] font-black tracking-[1.4px]"
              style={{ color: colorResonancia }}
            >
              PHVA LIVE
            </span>
          </div>
        </button>
      </div>

      {/* Fila inferior */}
      <div className="grid grid-cols-2 gap-2">
        {nodosInferiores.map((nodo) => (
          <BotonSatelite3D
            key={nodo.id}
            nodo={nodo}
            activo={nodoActivo === nodo.id}
            onHover={() => setNodoActivo(nodo.id)}
            onPress={() => activarYNavegar(nodo)}
          />
        ))}
      </div>

      <BotonSatelite3D
        nodo={nodoCentralInf}
        activo={nodoActivo === nodoCentralInf.id}
        onHover={() => setNodoActivo(nodoCentralInf.id)}
        onPress={() => activarYNavegar(nodoCentralInf)}
      />
    </div>
  );
}

function BotonSatelite3D({
  nodo,
  activo,
  onHover,
  onPress,
}: {
  nodo: NodoOrbital;
  activo: boolean;
  onHover: () => void;
  onPress: () => void;
}) {
  const Icono = nodo.Icono;
  return (
    <button
      type="button"
      onClick={onPress}
      onMouseEnter={onHover}
      aria-label={`Abrir módulo ${nodo.titulo}`}
      className="flex w-full cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition active:scale-95"
      style={{
        borderColor: activo ? nodo.color : `${nodo.color}55`,
        backgroundColor: activo ? 'rgba(13, 33, 22, 0.94)' : 'rgba(7, 19, 13, 0.88)',
        boxShadow: activo ? `0 2px 12px ${nodo.color}33` : 'none',
      }}
    >
      <div
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] border"
        style={{
          backgroundColor: `${nodo.color}1F`,
          borderColor: `${nodo.color}66`,
        }}
      >
        <Icono size={15} color={nodo.color} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[8px] font-black tracking-[0.8px]" style={{ color: nodo.color }}>
          {nodo.etiqueta}
        </div>
        <div className="truncate text-[11.5px] font-extrabold text-[#F2FFF7]">
          {nodo.titulo}
        </div>
      </div>
      <ArrowUpRight size={14} color={nodo.color} className="shrink-0" />
    </button>
  );
}
