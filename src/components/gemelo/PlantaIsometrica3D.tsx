// Planta industrial cyber-industrial en pseudo-3D (proyección isométrica con rotación libre).
// Render SVG puro: sin texturas ni modelos externos, 100 % offline. Las auras de cada zona
// reflejan el nivel de riesgo GTC-45 (esmeralda / ámbar / carmesí) con pulso animado.
// Gestos: arrastre horizontal = rotar, pellizco = zoom, toque = seleccionar zona.

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { Minus, Plus, RotateCw } from 'lucide-react-native';
import { ZONAS_PLANTA, type ZonaPlanta, type ZonaPrincipalId } from '@/data/zonasPlanta';
import type { RiesgoZona } from '@/utils/riesgoZonas';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);

interface Props {
  ancho: number;
  alto?: number;
  riesgos: Record<ZonaPrincipalId, RiesgoZona>;
  zonaActiva: ZonaPrincipalId | null;
  onSeleccionar: (id: ZonaPrincipalId) => void;
}

interface Punto {
  x: number;
  y: number;
}

interface CaraDibujo {
  puntos: string;
  tipo: 'top' | 'lado';
  sombra: number;
}

interface ZonaProyectada {
  zona: ZonaPlanta;
  profundidad: number;
  caras: CaraDibujo[];
  aura: string;
  centroTop: Punto;
  bbox: { minX: number; maxX: number; minY: number; maxY: number };
}

const YAW_INICIAL = Math.PI / 5;
const ZOOM_MIN = 0.65;
const ZOOM_MAX = 1.9;

function hexConAlpha(hex: string, alpha: number): string {
  const limpio = hex.replace('#', '');
  const r = parseInt(limpio.slice(0, 2), 16);
  const g = parseInt(limpio.slice(2, 4), 16);
  const b = parseInt(limpio.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function PlantaIsometrica3D({ ancho, alto = 320, riesgos, zonaActiva, onSeleccionar }: Props) {
  const [yaw, setYaw] = useState(YAW_INICIAL);
  const [zoom, setZoom] = useState(1);
  const yawRef = useRef(YAW_INICIAL);
  const zoomRef = useRef(1);
  const yawInicioRef = useRef(YAW_INICIAL);
  const distanciaRef = useRef<number | null>(null);
  const pulso = useRef(new Animated.Value(0)).current;

  // Pulso de auras: se detiene al perder el foco y al desmontar (sin fugas).
  useFocusEffect(
    useCallback(() => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulso, {
            toValue: 1,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(pulso, {
            toValue: 0,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }, [pulso])
  );

  const aplicarYaw = useCallback((valor: number) => {
    yawRef.current = valor;
    setYaw(valor);
  }, []);

  const aplicarZoom = useCallback((valor: number) => {
    const limitado = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, valor));
    zoomRef.current = limitado;
    setZoom(limitado);
  }, []);

  const proyectadas = useMemo<ZonaProyectada[]>(() => {
    const escala = (ancho / 11.5) * zoom;
    const cx = ancho / 2;
    const cy = alto * 0.6;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    const proyectar = (x: number, y: number, z: number): Punto => {
      const xr = x * cos - y * sin;
      const yr = x * sin + y * cos;
      return { x: cx + xr * escala, y: cy + yr * escala * 0.55 - z * escala * 0.85 };
    };
    const pts = (lista: Punto[]) => lista.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    return ZONAS_PLANTA.map((zona) => {
      const x0 = zona.x;
      const x1 = zona.x + zona.ancho;
      const y0 = zona.y;
      const y1 = zona.y + zona.fondo;
      const h = zona.alto;

      const lados: Array<{ n: Punto; esquinas: Array<[number, number, number]>; sombra: number }> = [
        { n: { x: 1, y: 0 }, esquinas: [[x1, y0, 0], [x1, y1, 0], [x1, y1, h], [x1, y0, h]], sombra: 0.55 },
        { n: { x: -1, y: 0 }, esquinas: [[x0, y0, 0], [x0, y1, 0], [x0, y1, h], [x0, y0, h]], sombra: 0.4 },
        { n: { x: 0, y: 1 }, esquinas: [[x0, y1, 0], [x1, y1, 0], [x1, y1, h], [x0, y1, h]], sombra: 0.7 },
        { n: { x: 0, y: -1 }, esquinas: [[x0, y0, 0], [x1, y0, 0], [x1, y0, h], [x0, y0, h]], sombra: 0.3 },
      ];

      const caras: CaraDibujo[] = [];
      for (const lado of lados) {
        const normalY = lado.n.x * sin + lado.n.y * cos;
        if (normalY > 0.02) {
          caras.push({
            puntos: pts(lado.esquinas.map(([x, y, z]) => proyectar(x, y, z))),
            tipo: 'lado',
            sombra: lado.sombra,
          });
        }
      }
      const top = [proyectar(x0, y0, h), proyectar(x1, y0, h), proyectar(x1, y1, h), proyectar(x0, y1, h)];
      caras.push({ puntos: pts(top), tipo: 'top', sombra: 1 });

      const margen = 0.35;
      const aura = pts([
        proyectar(x0 - margen, y0 - margen, 0),
        proyectar(x1 + margen, y0 - margen, 0),
        proyectar(x1 + margen, y1 + margen, 0),
        proyectar(x0 - margen, y1 + margen, 0),
      ]);

      const todas = [
        proyectar(x0, y0, 0), proyectar(x1, y0, 0), proyectar(x1, y1, 0), proyectar(x0, y1, 0), ...top,
      ];
      const xs = todas.map((p) => p.x);
      const ys = todas.map((p) => p.y);
      const centroX = (x0 + x1) / 2;
      const centroY = (y0 + y1) / 2;

      return {
        zona,
        profundidad: centroX * sin + centroY * cos,
        caras,
        aura,
        centroTop: proyectar(centroX, centroY, h),
        bbox: { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) },
      };
    }).sort((a, b) => a.profundidad - b.profundidad);
  }, [ancho, alto, yaw, zoom]);

  const suelo = useMemo(() => {
    const escala = (ancho / 11.5) * zoom;
    const cx = ancho / 2;
    const cy = alto * 0.6;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const p = (x: number, y: number): Punto => ({
      x: cx + (x * cos - y * sin) * escala,
      y: cy + (x * sin + y * cos) * escala * 0.55,
    });
    const esquinas = [p(-5, -4.2), p(5, -4.2), p(5, 4.8), p(-5, 4.8)];
    const lineas: Array<[Punto, Punto]> = [];
    for (let gx = -5; gx <= 5; gx += 1) lineas.push([p(gx, -4.2), p(gx, 4.8)]);
    for (let gy = -4; gy <= 4.8; gy += 1) lineas.push([p(-5, gy), p(5, gy)]);
    return { poligono: esquinas.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' '), lineas };
  }, [ancho, alto, yaw, zoom]);

  const seleccionarEnPunto = useCallback(
    (evento: GestureResponderEvent) => {
      const { locationX, locationY } = evento.nativeEvent;
      for (let i = proyectadas.length - 1; i >= 0; i--) {
        const { bbox, zona } = proyectadas[i];
        if (locationX >= bbox.minX && locationX <= bbox.maxX && locationY >= bbox.minY && locationY <= bbox.maxY) {
          onSeleccionar(zona.id);
          return;
        }
      }
    },
    [proyectadas, onSeleccionar]
  );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (evento, g) =>
          evento.nativeEvent.touches.length >= 2 || (Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy)),
        onPanResponderGrant: () => {
          yawInicioRef.current = yawRef.current;
          distanciaRef.current = null;
        },
        onPanResponderMove: (evento, g) => {
          const toques = evento.nativeEvent.touches;
          if (toques.length >= 2) {
            const dx = toques[0].pageX - toques[1].pageX;
            const dy = toques[0].pageY - toques[1].pageY;
            const dist = Math.hypot(dx, dy);
            if (distanciaRef.current !== null && distanciaRef.current > 0) {
              aplicarZoom(zoomRef.current * (dist / distanciaRef.current));
            }
            distanciaRef.current = dist;
          } else {
            distanciaRef.current = null;
            aplicarYaw(yawInicioRef.current + g.dx * 0.011);
          }
        },
        onPanResponderRelease: () => {
          distanciaRef.current = null;
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [aplicarYaw, aplicarZoom]
  );

  return (
    <View style={[styles.marco, { width: ancho, height: alto }]}>
      <View style={StyleSheet.absoluteFill} {...pan.panHandlers}>
        <Pressable style={StyleSheet.absoluteFill} onPress={seleccionarEnPunto} accessibilityLabel="Planta 3D">
          <Svg width={ancho} height={alto} pointerEvents="none">
            <Polygon points={suelo.poligono} fill="#07140D" stroke="#22C55E" strokeOpacity={0.45} strokeWidth={1.4} />
            {suelo.lineas.map(([a, b], i) => (
              <Line key={`g-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#22C55E" strokeOpacity={0.12} strokeWidth={1} />
            ))}

            {proyectadas.map(({ zona, caras, aura, centroTop }) => {
              const riesgo = riesgos[zona.id];
              const activa = zonaActiva === zona.id;
              const opacidadAura = pulso.interpolate({
                inputRange: [0, 1],
                outputRange: riesgo.critica ? [0.2, 0.7] : riesgo.peorNivel === 'III' ? [0.14, 0.4] : [0.08, 0.24],
              });
              return (
                <React.Fragment key={zona.id}>
                  <AnimatedPolygon points={aura} fill={riesgo.color} fillOpacity={opacidadAura} stroke={riesgo.color} strokeOpacity={0.8} strokeWidth={1.2} />
                  {caras.map((cara, i) => (
                    <Polygon
                      key={`${zona.id}-${i}`}
                      points={cara.puntos}
                      fill={cara.tipo === 'top' ? hexConAlpha(zona.colorBase, 0.28) : hexConAlpha(zona.colorBase, 0.1 + cara.sombra * 0.14)}
                      stroke={activa ? '#FFFFFF' : zona.colorBase}
                      strokeWidth={activa ? 2.2 : 1.2}
                      strokeOpacity={activa ? 1 : 0.85}
                    />
                  ))}
                  <Circle cx={centroTop.x} cy={centroTop.y - 9} r={activa ? 6.5 : 5} fill={riesgo.color} stroke="#04100A" strokeWidth={1.4} />
                  <SvgText x={centroTop.x} y={centroTop.y + 16} fill="#E7F7EE" fontSize={9} fontWeight="bold" textAnchor="middle">
                    {zona.nombre.split(' ')[0].toUpperCase()}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </Pressable>
      </View>

      <View style={styles.controles} pointerEvents="box-none">
        <Pressable style={styles.btn} onPress={() => aplicarZoom(zoomRef.current * 1.18)} accessibilityLabel="Acercar">
          <Plus size={15} color="#A3E635" />
        </Pressable>
        <Pressable style={styles.btn} onPress={() => aplicarZoom(zoomRef.current / 1.18)} accessibilityLabel="Alejar">
          <Minus size={15} color="#A3E635" />
        </Pressable>
        <Pressable style={styles.btn} onPress={() => aplicarYaw(yawRef.current + Math.PI / 2)} accessibilityLabel="Girar 90 grados">
          <RotateCw size={15} color="#A3E635" />
        </Pressable>
      </View>
      <Text style={styles.ayuda}>Arrastra para rotar · pellizca para zoom · toca una zona</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  marco: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#040A06',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  controles: { position: 'absolute', right: 8, top: 8, gap: 6 },
  btn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(8, 20, 13, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ayuda: {
    position: 'absolute',
    left: 10,
    bottom: 6,
    color: '#6B8E7A',
    fontSize: 9,
    fontWeight: '700',
  },
});
