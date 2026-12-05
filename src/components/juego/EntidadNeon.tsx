// Entidades 3D/2.5D de F5 Ghost V3 (100 % libres de láseres, memorizadas a 60 FPS):
// - Contenedor Blindado de Carga (alto, obliga a cambiar de carril)
// - Barrera de Contención Táctica (baja, balizas ámbar, superable con salto)
// - Dron Interceptor Móvil (anuncia desplazamiento lateral 0.8 s antes con estela direccional)
// - Núcleo Recuperador de Vida / Escudo Vital (hexágono + cruz esmeralda brillante)
// - Celda de Turbo (rombo cian) y Rampa Magnética.

import React from 'react';
import { View } from 'react-native';
import { Zap } from 'lucide-react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import type { TipoEntidad } from '@/game/f5Ghost';

export const TAMANOS_ENTIDAD: Record<TipoEntidad, { ancho: number; alto: number }> = {
  contenedor: { ancho: 108, alto: 84 },
  barrera: { ancho: 106, alto: 56 },
  interceptor: { ancho: 112, alto: 68 },
  celda: { ancho: 48, alto: 48 },
  recuperador: { ancho: 56, alto: 56 },
  rampa: { ancho: 106, alto: 62 },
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

/** Bloque industrial alto y robusto que obliga a cambiar de carril. */
function ContenedorBlindado() {
  return (
    <View style={{ width: '100%', height: '100%', justifyContent: 'flex-end' }}>
      <Svg width="100%" height="100%" viewBox="0 0 108 84">
        {/* Sombra proyectada en la calzada */}
        <Polygon points="10,79 98,79 104,83 4,83" fill="#000000" opacity="0.55" />

        {/* Techo biselado 3D */}
        <Polygon
          points="18,8 90,8 98,18 10,18"
          fill="#1E293B"
          stroke="#38BDF8"
          strokeWidth="1.5"
        />

        {/* Cuerpo blindado acanalado */}
        <Rect
          x="10"
          y="18"
          width="88"
          height="58"
          rx="4"
          fill="#0B121E"
          stroke="#F97316"
          strokeWidth="2.2"
        />

        {/* Costillas estructurales verticales */}
        <Line x1="28" y1="20" x2="28" y2="74" stroke="#1E293B" strokeWidth="3" />
        <Line x1="46" y1="20" x2="46" y2="74" stroke="#1E293B" strokeWidth="3" />
        <Line x1="62" y1="20" x2="62" y2="74" stroke="#1E293B" strokeWidth="3" />
        <Line x1="80" y1="20" x2="80" y2="74" stroke="#1E293B" strokeWidth="3" />

        {/* Franja de advertencia industrial y luces de gálibo */}
        <Rect x="16" y="42" width="76" height="8" rx="2" fill="#F59E0B" opacity="0.88" />
        <Rect x="15" y="23" width="14" height="5" rx="2" fill="#EF4444" />
        <Rect x="79" y="23" width="14" height="5" rx="2" fill="#EF4444" />
        <Rect x="15" y="65" width="18" height="5" rx="2" fill="#EF4444" />
        <Rect x="75" y="65" width="18" height="5" rx="2" fill="#EF4444" />
      </Svg>
    </View>
  );
}

/** Unidad aérea a baja altura que anuncia su cambio de carril 0.8 s antes con estela luminosa. */
function DronInterceptor({ avisoGiro }: { avisoGiro: -1 | 0 | 1 }) {
  return (
    <View style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width="100%" height="100%" viewBox="0 0 112 68">
        {/* Estela direccional anticipada (0.8 s antes de desplazarse) */}
        {avisoGiro < 0 && (
          <G>
            <Polygon points="2,34 26,20 26,48" fill="#F59E0B" opacity="0.32" />
            <Path
              d="M24 25 L10 34 L24 43 M16 25 L4 34 L16 43"
              stroke="#FDE047"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </G>
        )}
        {avisoGiro > 0 && (
          <G>
            <Polygon points="110,34 86,20 86,48" fill="#F59E0B" opacity="0.32" />
            <Path
              d="M88 25 L102 34 L88 43 M96 25 L108 34 L96 43"
              stroke="#FDE047"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </G>
        )}

        {/* Sombra de levitación */}
        <Polygon points="30,62 82,62 90,66 22,66" fill="#22D3EE" opacity="0.22" />

        {/* Alas en flecha y chasis interceptor */}
        <Polygon
          points="56,10 92,32 82,48 30,48 20,32"
          fill="#0F172A"
          stroke={avisoGiro !== 0 ? '#F59E0B' : '#22D3EE'}
          strokeWidth="2.2"
        />
        <Polygon
          points="56,16 76,32 70,42 42,42 36,32"
          fill="#1E1B4B"
          stroke="#E879F9"
          strokeWidth="1.4"
        />

        {/* Rotores laterales y núcleo óptico */}
        <Circle
          cx="28"
          cy="36"
          r="7"
          fill="#090D16"
          stroke={avisoGiro < 0 ? '#FDE047' : '#22D3EE'}
          strokeWidth="2.2"
        />
        <Circle
          cx="84"
          cy="36"
          r="7"
          fill="#090D16"
          stroke={avisoGiro > 0 ? '#FDE047' : '#22D3EE'}
          strokeWidth="2.2"
        />
        <Circle cx="56" cy="31" r="5" fill="#EF4444" />
        <Circle cx="56" cy="31" r="2" fill="#FCA5A5" />
      </Svg>
    </View>
  );
}

/** Obstáculo bajo con balizas ámbar diseñado para superarse mediante salto limpio. */
function BarreraContencion() {
  return (
    <View style={{ width: '100%', height: '100%', justifyContent: 'flex-end' }}>
      <Svg width="100%" height="100%" viewBox="0 0 106 56">
        {/* Balizas ámbar superiores */}
        <Circle cx="18" cy="14" r="7" fill="#F59E0B" opacity="0.3" />
        <Circle cx="18" cy="14" r="4" fill="#FDE047" />
        <Circle cx="88" cy="14" r="7" fill="#F59E0B" opacity="0.3" />
        <Circle cx="88" cy="14" r="4" fill="#FDE047" />

        {/* Indicador central de salto */}
        <Circle cx="53" cy="12" r="9.5" fill="#F59E0B" />
        <Path
          d="M53 17 L53 7 M48.5 11.5 L53 7 L57.5 11.5"
          stroke="#1C1206"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Viga baja blindada con chevrones tácticos */}
        <Rect
          x="6"
          y="22"
          width="94"
          height="30"
          rx="6"
          fill="#1C1206"
          stroke="#F59E0B"
          strokeWidth="2.2"
        />
        <Polygon points="16,50 28,24 40,24 28,50" fill="#F59E0B" opacity="0.85" />
        <Polygon points="44,50 56,24 68,24 56,50" fill="#F59E0B" opacity="0.85" />
        <Polygon points="72,50 84,24 94,24 82,50" fill="#F59E0B" opacity="0.85" />
        <Line x1="8" y1="24" x2="98" y2="24" stroke="#FEF08A" strokeWidth="2" />
      </Svg>
    </View>
  );
}

/** Coleccionable de Integridad Estructural: hexágono + cruz esmeralda brillante con doble halo. */
function NucleoRecuperador() {
  return (
    <View style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width="100%" height="100%" viewBox="0 0 56 56">
        {/* Doble halo esmeralda Matrix */}
        <Circle cx="28" cy="28" r="26" fill="#22C55E" opacity="0.16" />
        <Circle
          cx="28"
          cy="28"
          r="23"
          fill="none"
          stroke="#A3E635"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />

        {/* Núcleo hexagonal blindado */}
        <Polygon
          points="28,6 47,17 47,39 28,50 9,39 9,17"
          fill="#052E16"
          stroke="#22C55E"
          strokeWidth="2.4"
        />
        <Polygon
          points="28,11 42,19.5 42,36.5 28,45 14,36.5 14,19.5"
          fill="none"
          stroke="#BEF264"
          strokeWidth="1"
          opacity="0.7"
        />

        {/* Cruz vital luminosa SST */}
        <Rect x="24" y="16" width="8" height="24" rx="2.5" fill="#A3E635" />
        <Rect x="16" y="24" width="24" height="8" rx="2.5" fill="#A3E635" />
        <Rect x="25.5" y="18" width="5" height="20" rx="1.5" fill="#ECFCCB" />
        <Rect x="18" y="25.5" width="20" height="5" rx="1.5" fill="#ECFCCB" />
      </Svg>
    </View>
  );
}

function CeldaTurbo() {
  return (
    <View style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: '92%',
          height: '92%',
          borderRadius: 999,
          borderWidth: 1,
          borderColor: 'rgba(34, 211, 238, 0.38)',
        }}
      />
      <View
        style={{
          width: '68%',
          height: '68%',
          borderRadius: 10,
          borderWidth: 2,
          borderColor: '#22D3EE',
          backgroundColor: '#052E2B',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ rotate: '45deg' }],
          shadowColor: '#22D3EE',
          shadowOpacity: 0.9,
          shadowRadius: 10,
          elevation: 8,
        }}
      >
        <View style={{ transform: [{ rotate: '-45deg' }] }}>
          <Zap size={18} color="#A5F3FC" fill="#22D3EE" />
        </View>
      </View>
    </View>
  );
}

function RampaImpulso() {
  return (
    <View style={{ width: '100%', height: '100%', justifyContent: 'flex-end' }}>
      <Svg width="100%" height="100%" viewBox="0 0 106 62">
        <Polygon
          points="6,58 100,58 86,18 20,18"
          fill="#102614"
          stroke="#A3E635"
          strokeWidth="2.4"
        />
        <Line x1="28" y1="48" x2="78" y2="48" stroke="#A3E635" strokeWidth="2" strokeOpacity="0.45" />
        <Path
          d="M41 42 L53 28 L65 42 M45 33 L53 23 L61 33"
          stroke="#BEF264"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
