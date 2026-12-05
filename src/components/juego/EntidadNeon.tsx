// Entidades 3D de altísimo contraste y legibilidad instantánea para F5 Ghost 3D.
// 5 obstáculos progresivos con colores intensos, biseles 3D y halos luminosos + 3 potenciadores.

import React from 'react';
import { Zap } from 'lucide-react';
import type { TipoEntidad } from '@/game/f5Ghost';

export const TAMANOS_ENTIDAD: Record<TipoEntidad, { ancho: number; alto: number }> = {
  contenedor: { ancho: 112, alto: 88 },
  barrera: { ancho: 110, alto: 62 },
  interceptor: { ancho: 114, alto: 74 },
  torreta: { ancho: 86, alto: 108 },
  camion: { ancho: 122, alto: 104 },
  celda: { ancho: 52, alto: 52 },
  recuperador: { ancho: 60, alto: 60 },
  rampa: { ancho: 108, alto: 66 },
};

interface Props {
  tipo: TipoEntidad;
  avisoGiro?: -1 | 0 | 1;
}

export const EntidadNeon = React.memo(function EntidadNeon({ tipo, avisoGiro = 0 }: Props) {
  switch (tipo) {
    case 'contenedor':
      return <ContenedorBlindado />;
    case 'interceptor':
      return <DronInterceptor avisoGiro={avisoGiro} />;
    case 'torreta':
      return <TorretaPlasma />;
    case 'camion':
      return <CamionConvoy />;
    case 'barrera':
      return <BarreraContencion />;
    case 'recuperador':
      return <NucleoRecuperador />;
    case 'celda':
      return <CeldaTurbo />;
    default:
      return <RampaImpulso />;
  }
});

function ContenedorBlindado() {
  return (
    <div
      className="flex h-full w-full items-end"
      style={{ filter: 'drop-shadow(0 0 14px rgba(255, 106, 0, 0.85))' }}
    >
      <svg width="100%" height="100%" viewBox="0 0 116 90">
        <defs>
          <linearGradient id="contTecho" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE066" />
            <stop offset="100%" stopColor="#FF7A00" />
          </linearGradient>
          <linearGradient id="contFrente" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#651018" />
          </linearGradient>
        </defs>
        {/* Sombra y reflejo naranja en el suelo */}
        <ellipse cx="58" cy="85" rx="52" ry="5" fill="#FF6A00" opacity="0.45" />
        {/* Cara superior 3D iluminada */}
        <polygon
          points="20,6 96,6 106,20 10,20"
          fill="url(#contTecho)"
          stroke="#FFF7CC"
          strokeWidth="2.4"
        />
        {/* Balizas luminosas superiores */}
        <circle cx="28" cy="12" r="4" fill="#FFFFFF" />
        <circle cx="88" cy="12" r="4" fill="#FFFFFF" />
        {/* Cara frontal de alto contraste */}
        <rect
          x="10"
          y="20"
          width="96"
          height="62"
          rx="5"
          fill="url(#contFrente)"
          stroke="#FFB703"
          strokeWidth="3.2"
        />
        {/* Nervaduras 3D metálicas */}
        <line x1="28" y1="22" x2="28" y2="80" stroke="#7F1D1D" strokeWidth="3.5" />
        <line x1="48" y1="22" x2="48" y2="80" stroke="#7F1D1D" strokeWidth="3.5" />
        <line x1="68" y1="22" x2="68" y2="80" stroke="#7F1D1D" strokeWidth="3.5" />
        <line x1="88" y1="22" x2="88" y2="80" stroke="#7F1D1D" strokeWidth="3.5" />
        {/* Franja de peligro amarillo neón */}
        <rect x="14" y="42" width="88" height="15" rx="2.5" fill="#FFE600" stroke="#FFFFFF" strokeWidth="1" />
        <polygon points="20,57 29,42 38,42 29,57" fill="#180904" />
        <polygon points="44,57 53,42 62,42 53,57" fill="#180904" />
        <polygon points="68,57 77,42 86,42 77,57" fill="#180904" />
        <polygon points="90,57 98,42 102,42 98,57" fill="#180904" />
        {/* Faros rojos incandescentes */}
        <rect x="16" y="25" width="20" height="7" rx="2.5" fill="#FFF1F2" stroke="#FF2E5B" strokeWidth="2" />
        <rect x="80" y="25" width="20" height="7" rx="2.5" fill="#FFF1F2" stroke="#FF2E5B" strokeWidth="2" />
        <rect x="16" y="67" width="22" height="7" rx="2.5" fill="#FF2E5B" />
        <rect x="78" y="67" width="22" height="7" rx="2.5" fill="#FF2E5B" />
      </svg>
    </div>
  );
}

function TorretaPlasma() {
  return (
    <div
      className="flex h-full w-full items-end justify-center"
      style={{ filter: 'drop-shadow(0 0 16px rgba(255, 44, 247, 0.92))' }}
    >
      <svg width="100%" height="100%" viewBox="0 0 84 106">
        <defs>
          <linearGradient id="torretaCuerpo" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="50%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#9333EA" />
          </linearGradient>
          <radialGradient id="torretaOrbe" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#FF5AF7" />
            <stop offset="100%" stopColor="#9333EA" />
          </radialGradient>
        </defs>
        <ellipse cx="42" cy="99" rx="34" ry="6" fill="#FF2CF7" opacity="0.55" />
        {/* Base blindada 3D magenta */}
        <polygon
          points="10,98 74,98 64,76 20,76"
          fill="#581C87"
          stroke="#FF5AF7"
          strokeWidth="3"
        />
        <line x1="22" y1="86" x2="62" y2="86" stroke="#FDF4FF" strokeWidth="2.5" />
        {/* Columna de energía de alto brillo */}
        <rect
          x="27"
          y="26"
          width="30"
          height="52"
          rx="6"
          fill="url(#torretaCuerpo)"
          stroke="#FDF4FF"
          strokeWidth="2.4"
        />
        <rect x="36" y="29" width="12" height="45" rx="4" fill="#FFFFFF" opacity="0.95" />
        {/* Anillos de plasma externos */}
        <ellipse cx="42" cy="40" rx="28" ry="6.5" fill="none" stroke="#FF2CF7" strokeWidth="3.2" />
        <ellipse cx="42" cy="60" rx="30" ry="7" fill="none" stroke="#38BDF8" strokeWidth="2.8" />
        {/* Esfera superior de plasma */}
        <circle cx="42" cy="18" r="14" fill="url(#torretaOrbe)" stroke="#FFFFFF" strokeWidth="2.6" />
        <circle cx="42" cy="18" r="6" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

function CamionConvoy() {
  return (
    <div
      className="flex h-full w-full items-end justify-center"
      style={{ filter: 'drop-shadow(0 0 16px rgba(255, 36, 66, 0.9))' }}
    >
      <svg width="100%" height="100%" viewBox="0 0 120 102">
        <defs>
          <linearGradient id="camTecho" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
          <linearGradient id="camCaja" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E11D48" />
            <stop offset="55%" stopColor="#9F1239" />
            <stop offset="100%" stopColor="#4C0519" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="96" rx="52" ry="6" fill="#FF2442" opacity="0.5" />
        {/* Ruedas pesadas con aros neón */}
        <rect x="10" y="74" width="16" height="22" rx="4" fill="#090D16" stroke="#FF6B81" strokeWidth="2.2" />
        <rect x="94" y="74" width="16" height="22" rx="4" fill="#090D16" stroke="#FF6B81" strokeWidth="2.2" />
        {/* Techo 3D iluminado */}
        <polygon
          points="18,6 102,6 110,22 10,22"
          fill="url(#camTecho)"
          stroke="#FFF1F2"
          strokeWidth="2.4"
        />
        {/* Sirenas de advertencia en techo */}
        <rect x="22" y="10" width="16" height="6" rx="2.5" fill="#FFE600" />
        <rect x="82" y="10" width="16" height="6" rx="2.5" fill="#FFE600" />
        {/* Remolque blindado carmesí de alta visibilidad */}
        <rect
          x="10"
          y="22"
          width="100"
          height="60"
          rx="6"
          fill="url(#camCaja)"
          stroke="#FF5C77"
          strokeWidth="3.2"
        />
        {/* Compuerta trasera contrastada */}
        <rect x="20" y="29" width="80" height="36" rx="4" fill="#2A0712" stroke="#FDA4AF" strokeWidth="2" />
        <line x1="60" y1="29" x2="60" y2="65" stroke="#FB7185" strokeWidth="2.5" />
        {/* Barras de energía y advertencia */}
        <rect x="26" y="36" width="68" height="9" rx="2.5" fill="#FF2E5B" stroke="#FFFFFF" strokeWidth="1" />
        <rect x="30" y="50" width="60" height="8" rx="2.5" fill="#FFE600" />
        {/* Luces traseras LED gemelas */}
        <rect x="14" y="70" width="24" height="8" rx="2.5" fill="#FFFFFF" stroke="#FF2442" strokeWidth="2.2" />
        <rect x="82" y="70" width="24" height="8" rx="2.5" fill="#FFFFFF" stroke="#FF2442" strokeWidth="2.2" />
        <rect x="44" y="71" width="32" height="5" rx="2" fill="#38BDF8" />
      </svg>
    </div>
  );
}

function DronInterceptor({ avisoGiro }: { avisoGiro: -1 | 0 | 1 }) {
  const girando = avisoGiro !== 0;
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{
        filter: girando
          ? 'drop-shadow(0 0 18px rgba(255, 214, 10, 0.96))'
          : 'drop-shadow(0 0 15px rgba(255, 46, 99, 0.88))',
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 120 76">
        {avisoGiro < 0 && (
          <g>
            <polygon points="0,38 30,16 30,60" fill="#FF9500" opacity="0.55" />
            <path
              d="M27 24 L10 38 L27 52 M18 24 L3 38 L18 52"
              stroke="#FFF9C4"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}
        {avisoGiro > 0 && (
          <g>
            <polygon points="120,38 90,16 90,60" fill="#FF9500" opacity="0.55" />
            <path
              d="M93 24 L110 38 L93 52 M102 24 L117 38 L102 52"
              stroke="#FFF9C4"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}
        <ellipse cx="60" cy="69" rx="38" ry="5" fill={girando ? '#FFE600' : '#FF2E63'} opacity="0.45" />
        {/* Alas y fuselaje de alto brillo */}
        <polygon
          points="60,6 102,32 90,54 30,54 18,32"
          fill={girando ? '#D97706' : '#BE123C'}
          stroke={girando ? '#FEF08A' : '#FF85A1'}
          strokeWidth="3.2"
        />
        <polygon
          points="60,14 84,33 76,47 44,47 36,33"
          fill="#3B0764"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        {/* Turbinas laterales brillantes */}
        <circle
          cx="28"
          cy="39"
          r="9"
          fill="#111827"
          stroke={avisoGiro < 0 ? '#FFE600' : '#38BDF8'}
          strokeWidth="3.2"
        />
        <circle cx="28" cy="39" r="3.5" fill="#FFFFFF" />
        <circle
          cx="92"
          cy="39"
          r="9"
          fill="#111827"
          stroke={avisoGiro > 0 ? '#FFE600' : '#38BDF8'}
          strokeWidth="3.2"
        />
        <circle cx="92" cy="39" r="3.5" fill="#FFFFFF" />
        {/* Ojo láser central */}
        <circle cx="60" cy="33" r="8" fill="#FF1E56" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="60" cy="33" r="3.5" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

function BarreraContencion() {
  return (
    <div
      className="flex h-full w-full items-end"
      style={{ filter: 'drop-shadow(0 0 15px rgba(255, 214, 10, 0.92))' }}
    >
      <svg width="100%" height="100%" viewBox="0 0 112 64">
        <defs>
          <linearGradient id="barrGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7AE" />
            <stop offset="50%" stopColor="#FFB703" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <ellipse cx="56" cy="59" rx="50" ry="5" fill="#FFE600" opacity="0.48" />
        {/* Balizas laterales brillantes */}
        <circle cx="16" cy="14" r="9" fill="#FFE600" opacity="0.45" />
        <circle cx="16" cy="14" r="5" fill="#FFFFFF" />
        <circle cx="96" cy="14" r="9" fill="#FFE600" opacity="0.45" />
        <circle cx="96" cy="14" r="5" fill="#FFFFFF" />
        {/* Emblema central de SALTO claro e inmediato */}
        <circle cx="56" cy="13" r="12" fill="#FFE600" stroke="#FFFFFF" strokeWidth="2" />
        <path
          d="M56 20 L56 7 M50 13 L56 7 L62 13"
          stroke="#180904"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Cuerpo principal de la barrera */}
        <rect
          x="5"
          y="25"
          width="102"
          height="33"
          rx="6"
          fill="url(#barrGlow)"
          stroke="#FFFFFF"
          strokeWidth="2.8"
        />
        {/* Franjas negras diagonales de alto contraste */}
        <polygon points="15,56 28,27 42,27 29,56" fill="#180904" />
        <polygon points="47,56 60,27 74,27 61,56" fill="#180904" />
        <polygon points="79,56 92,27 103,27 90,56" fill="#180904" />
        {/* Haz láser superior */}
        <line x1="8" y1="27" x2="104" y2="27" stroke="#FFFFFF" strokeWidth="3" />
      </svg>
    </div>
  );
}

function NucleoRecuperador() {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ filter: 'drop-shadow(0 0 16px rgba(0, 255, 123, 0.9))' }}
    >
      <svg width="100%" height="100%" viewBox="0 0 60 60">
        <circle cx="30" cy="30" r="28" fill="#00FF7B" opacity="0.28" />
        <circle cx="30" cy="30" r="25" fill="none" stroke="#BEF264" strokeWidth="2" strokeDasharray="5 4" />
        <polygon
          points="30,6 51,18 51,42 30,54 9,42 9,18"
          fill="#059669"
          stroke="#A3E635"
          strokeWidth="3"
        />
        <rect x="25.5" y="16" width="9" height="28" rx="3" fill="#FFFFFF" />
        <rect x="16" y="25.5" width="28" height="9" rx="3" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

function CeldaTurbo() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute h-[96%] w-[96%] rounded-full border-2 border-[#00F0FF]/70" />
      <div
        className="flex h-[70%] w-[70%] rotate-45 items-center justify-center rounded-[10px] border-2 border-[#FFFFFF] bg-[#00B4D8]"
        style={{ boxShadow: '0 0 20px rgba(0, 240, 255, 0.95)' }}
      >
        <div className="-rotate-45">
          <Zap size={21} color="#FFFFFF" fill="#FFFFFF" />
        </div>
      </div>
    </div>
  );
}

function RampaImpulso() {
  return (
    <div
      className="flex h-full w-full items-end"
      style={{ filter: 'drop-shadow(0 0 15px rgba(182, 255, 0, 0.92))' }}
    >
      <svg width="100%" height="100%" viewBox="0 0 112 68">
        <defs>
          <linearGradient id="rampaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9F99D" />
            <stop offset="45%" stopColor="#65A30D" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>
        <ellipse cx="56" cy="63" rx="50" ry="5" fill="#A3E635" opacity="0.5" />
        <polygon
          points="6,62 106,62 90,16 22,16"
          fill="url(#rampaGrad)"
          stroke="#ECFCCB"
          strokeWidth="3"
        />
        <line x1="24" y1="52" x2="88" y2="52" stroke="#ECFCCB" strokeWidth="2.4" strokeOpacity="0.8" />
        <path
          d="M40 46 L56 29 L72 46 M44 35 L56 22 L68 35"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
}
