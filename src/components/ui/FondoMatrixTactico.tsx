// Fondo atmosférico Xbox Matrix / Telemetría Táctica (espejo móvil de XboxMatrixBackground.vue).
// Renderiza retícula técnica de 32px en SVG + auroras radiales + haz de escaneo con useNativeDriver.

import React, { useCallback, useId, useRef } from 'react';
import { Animated, AppState, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient as SvgLinearGradient,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  conHorizonte?: boolean;
}

export function FondoMatrixTactico({ conHorizonte = true }: Props) {
  const { width, height } = useWindowDimensions();
  const uid = useId().replace(/[:]/g, '');
  const scanAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 7500,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      const sub = AppState.addEventListener('change', (next) => {
        if (next === 'active') loop.start();
        else loop.stop();
      });
      return () => {
        sub.remove();
        loop.stop();
      };
    }, [scanAnim])
  );

  const translateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-140, Math.max(height, 760) + 80],
  });

  const gridId = `grid-${uid}`;
  const auraTopId = `auraTop-${uid}`;
  const auraCyanId = `auraCyan-${uid}`;
  const domoId = `domo-${uid}`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Base abisal */}
      <View style={styles.base} />

      {/* Retícula técnica 32px + auroras esmeralda/cian + domo orbital inferior */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
            <Line
              x1="32"
              y1="0"
              x2="32"
              y2="32"
              stroke="#22C55E"
              strokeOpacity="0.11"
              strokeWidth="1"
            />
            <Line
              x1="0"
              y1="32"
              x2="32"
              y2="32"
              stroke="#22C55E"
              strokeOpacity="0.11"
              strokeWidth="1"
            />
          </Pattern>

          <RadialGradient id={auraTopId} cx="32%" cy="16%" rx="72%" ry="46%">
            <Stop offset="0%" stopColor="#166534" stopOpacity="0.48" />
            <Stop offset="52%" stopColor="#0A2617" stopOpacity="0.24" />
            <Stop offset="100%" stopColor="#040906" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id={auraCyanId} cx="82%" cy="44%" rx="58%" ry="40%">
            <Stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.16" />
            <Stop offset="60%" stopColor="#0F2922" stopOpacity="0.06" />
            <Stop offset="100%" stopColor="#040906" stopOpacity="0" />
          </RadialGradient>

          <SvgLinearGradient id={domoId} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#22C55E" stopOpacity="0.05" />
            <Stop offset="50%" stopColor="#A3E635" stopOpacity="0.42" />
            <Stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.08" />
          </SvgLinearGradient>
        </Defs>

        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${auraTopId})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gridId})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${auraCyanId})`} />

        {conHorizonte && (
          <>
            <Ellipse
              cx={width / 2}
              cy={height + 36}
              rx={width * 0.78}
              ry={140}
              fill="none"
              stroke={`url(#${domoId})`}
              strokeWidth="1.4"
            />
            <Circle
              cx={width * 0.5}
              cy={height + 90}
              r={width * 0.62}
              fill="#22C55E"
              opacity="0.035"
            />
          </>
        )}
      </Svg>

      {/* Haz de escaneo táctico */}
      <Animated.View
        style={[
          styles.scanline,
          {
            transform: [{ translateY }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(34, 197, 94, 0)',
            'rgba(163, 230, 53, 0.08)',
            'rgba(45, 212, 191, 0.16)',
            'rgba(34, 197, 94, 0)',
          ]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Viñeta superior e inferior para máxima legibilidad */}
      <LinearGradient
        colors={['rgba(4, 9, 6, 0.58)', 'rgba(4, 9, 6, 0)', 'rgba(4, 9, 6, 0.86)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#040A06',
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 110,
  },
});
