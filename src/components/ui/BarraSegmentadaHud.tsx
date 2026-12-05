// Componentes HUD de telemetría de precisión para SISGESST Mobile:
// Barra segmentada táctica (12 o 16 celdas) e indicador radial SVG de alto contraste.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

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
    <View style={[styles.filaSegmentos, { height: alto }]}>
      {Array.from({ length: segmentos }, (_, idx) => {
        const encendido = idx < activos;
        return (
          <View
            key={idx}
            style={[
              styles.segmento,
              {
                backgroundColor: encendido ? color : 'rgba(136, 181, 154, 0.14)',
                opacity: encendido ? 0.72 + (idx / segmentos) * 0.28 : 1,
              },
            ]}
          />
        );
      })}
    </View>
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
    <View style={{ width: tamano, height: tamano, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={tamano} height={tamano}>
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke="rgba(136, 181, 154, 0.16)"
          strokeWidth={grosor}
          fill="none"
        />
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={color}
          strokeWidth={grosor}
          strokeDasharray={`${circunferencia} ${circunferencia}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${tamano / 2}, ${tamano / 2}`}
        />
      </Svg>
      <View pointerEvents="none" style={styles.centroRadial}>
        <Text style={[styles.valorRadial, { color }]}>
          {porcentaje == null ? '—' : `${Math.round(valor)}%`}
        </Text>
        <Text style={styles.subRadial}>{subtitulo}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filaSegmentos: {
    flexDirection: 'row',
    gap: 3,
    width: '100%',
  },
  segmento: {
    flex: 1,
    borderRadius: 2,
  },
  centroRadial: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valorRadial: {
    fontSize: 16,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  subRadial: {
    color: '#88B59A',
    fontSize: 7.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
});
