// Escultura Supernova Orbital 3D interactiva para móvil (espejo de SupernovaOrbitalHero.vue).
// Integra el núcleo volumétrico SST con anillos contrarrotantes y los 5 botones vivos
// de los módulos críticos posicionados alrededor y en el dock orbital sin recortes.

import React, { useCallback, useId, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  type LucideIcon,
} from 'lucide-react-native';

export interface NodoOrbital {
  id: string;
  titulo: string;
  etiqueta: string;
  ruta: string;
  color: string;
  Icono: LucideIcon;
  posicion: 'supIzq' | 'supDer' | 'infIzq' | 'infDer' | 'centroInf';
}

const NODOS_SUPERNOVA: readonly NodoOrbital[] = [
  {
    id: 'mando',
    titulo: 'Centro de Mando',
    etiqueta: '01 HUB',
    ruta: '/panel',
    color: '#A3E635',
    Icono: Activity,
    posicion: 'supIzq',
  },
  {
    id: 'gemelo',
    titulo: 'Gemelo 3D',
    etiqueta: '3D LIVE',
    ruta: '/gemelo',
    color: '#2DD4BF',
    Icono: Cpu,
    posicion: 'supDer',
  },
  {
    id: 'gtc45',
    titulo: 'Matriz GTC-45',
    etiqueta: 'RIESGOS',
    ruta: '/gtc45',
    color: '#F59E0B',
    Icono: AlertTriangle,
    posicion: 'infIzq',
  },
  {
    id: 'res0312',
    titulo: 'Res. 0312 PHVA',
    etiqueta: '21 EST.',
    ruta: '/phva',
    color: '#22C55E',
    Icono: ClipboardCheck,
    posicion: 'infDer',
  },
  {
    id: 'informe',
    titulo: 'Informe Ejecutivo',
    etiqueta: 'ACTA SST',
    ruta: '/informe',
    color: '#38BDF8',
    Icono: FileCheck2,
    posicion: 'centroInf',
  },
];

interface Props {
  ancho: number;
  puntajePhva?: number | null;
  onNavegar: (ruta: string) => void;
}

export function HeroOrbital({ ancho, puntajePhva, onNavegar }: Props) {
  const uid = useId().replace(/[:]/g, '');
  const anchoSeguro = Math.min(Math.max(ancho, 290), 460);
  const ladoEsfera = Math.min(anchoSeguro * 0.72, 250);
  const [nodoActivo, setNodoActivo] = useState<string>('mando');

  const giroPrincipal = useRef(new Animated.Value(0)).current;
  const giroInverso = useRef(new Animated.Value(0)).current;
  const pulsoNucleo = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      const loop1 = Animated.loop(
        Animated.timing(giroPrincipal, {
          toValue: 1,
          duration: 24000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      const loop2 = Animated.loop(
        Animated.timing(giroInverso, {
          toValue: 1,
          duration: 17000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      const loopPulso = Animated.loop(
        Animated.sequence([
          Animated.timing(pulsoNucleo, {
            toValue: 1,
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(pulsoNucleo, {
            toValue: 0,
            duration: 1600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );

      const iniciarTodos = () => {
        loop1.start();
        loop2.start();
        loopPulso.start();
      };
      const detenerTodos = () => {
        loop1.stop();
        loop2.stop();
        loopPulso.stop();
      };

      iniciarTodos();
      const sub = AppState.addEventListener('change', (next) => {
        if (next === 'active') iniciarTodos();
        else detenerTodos();
      });

      return () => {
        sub.remove();
        detenerTodos();
      };
    }, [giroPrincipal, giroInverso, pulsoNucleo])
  );

  const rotacion1 = giroPrincipal.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const rotacion2 = giroInverso.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });
  const escalaNucleo = pulsoNucleo.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.05],
  });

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
    <View style={[styles.marco, { width: anchoSeguro }]}>
      {/* Cabecera de telemetría del visor 3D */}
      <View style={styles.visorHeader}>
        <View style={styles.visorIndicadorFila}>
          <View style={[styles.visorDot, { backgroundColor: colorResonancia }]} />
          <Text style={styles.visorTitulo}>NÚCLEO SUPERNOVA 3D · INTERACTIVO</Text>
        </View>
        <Text style={[styles.visorSub, { color: colorResonancia }]}>
          TOCA UN NODO
        </Text>
      </View>

      {/* Fila superior de botones satelitales del modelo 3D */}
      <View style={styles.filaNodos}>
        {nodosSuperiores.map((nodo) => (
          <BotonSatelite3D
            key={nodo.id}
            nodo={nodo}
            activo={nodoActivo === nodo.id}
            onPress={() => activarYNavegar(nodo)}
          />
        ))}
      </View>

      {/* Escena central 3D procedural (Domo + Anillos + Cruz SST) */}
      <View style={[styles.escenaCentro, { height: ladoEsfera * 0.92 }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.auraResonancia,
            {
              width: ladoEsfera * 0.86,
              height: ladoEsfera * 0.86,
              borderRadius: ladoEsfera * 0.43,
              borderColor: `${colorResonancia}38`,
              backgroundColor: `${colorResonancia}10`,
              transform: [{ scale: escalaNucleo }],
            },
          ]}
        />

        {/* Capa orbital exterior en rotación horaria */}
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.centrado, { transform: [{ rotate: rotacion1 }] }]}
        >
          <Svg width={ladoEsfera} height={ladoEsfera} viewBox="0 0 280 280">
            <Ellipse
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
            <Ellipse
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
            <Circle cx="252" cy="96" r="6" fill="#A3E635" />
            <Circle cx="252" cy="96" r="12" fill="#A3E635" opacity="0.2" />
            <Circle cx="36" cy="182" r="5" fill="#2DD4BF" />
            <Circle cx="36" cy="182" r="10" fill="#2DD4BF" opacity="0.2" />
          </Svg>
        </Animated.View>

        {/* Capa orbital interior en contrarrotación */}
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.centrado, { transform: [{ rotate: rotacion2 }] }]}
        >
          <Svg width={ladoEsfera} height={ladoEsfera} viewBox="0 0 280 280">
            <Ellipse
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
            <Circle
              cx="140"
              cy="140"
              r="76"
              fill="none"
              stroke={colorResonancia}
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
            <Circle cx="184" cy="214" r="4.5" fill="#F59E0B" />
            <Circle cx="94" cy="68" r="4" fill="#38BDF8" />
          </Svg>
        </Animated.View>

        {/* Núcleo táctil 3D interactivo: esfera de cristal + cruz luminosa SST */}
        <Pressable
          onPress={() => onNavegar('/panel')}
          accessibilityRole="button"
          accessibilityLabel="Abrir Centro de Mando desde el núcleo 3D"
          style={({ pressed }) => [
            styles.nucleoBoton,
            pressed && { transform: [{ scale: 0.94 }] },
          ]}
        >
          <Animated.View style={{ transform: [{ scale: escalaNucleo }] }}>
            <Svg width={128} height={128} viewBox="0 0 128 128">
              <Defs>
                <RadialGradient id={gradNucleo} cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor={colorResonancia} stopOpacity="0.55" />
                  <Stop offset="65%" stopColor="#22C55E" stopOpacity="0.16" />
                  <Stop offset="100%" stopColor="#040906" stopOpacity="0" />
                </RadialGradient>
                <RadialGradient id={gradEsfera} cx="36%" cy="30%" r="65%">
                  <Stop offset="0%" stopColor="#193826" stopOpacity="0.98" />
                  <Stop offset="55%" stopColor="#091910" stopOpacity="0.98" />
                  <Stop offset="100%" stopColor="#030805" stopOpacity="1" />
                </RadialGradient>
                <RadialGradient id={gradDomo} cx="32%" cy="24%" r="50%">
                  <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
                  <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </RadialGradient>
              </Defs>

              <Circle cx="64" cy="64" r="60" fill={`url(#${gradNucleo})`} />
              <Circle
                cx="64"
                cy="64"
                r="44"
                fill={`url(#${gradEsfera})`}
                stroke={colorResonancia}
                strokeWidth="2"
              />
              <Circle
                cx="64"
                cy="64"
                r="37"
                fill="none"
                stroke="#2DD4BF"
                strokeOpacity="0.38"
                strokeWidth="1"
              />

              {/* Cruz volumétrica SST de Bienestar y Prevención */}
              <G opacity="0.22">
                <Rect x="47" y="57" width="34" height="14" rx="4" fill={colorResonancia} />
                <Rect x="57" y="47" width="14" height="34" rx="4" fill={colorResonancia} />
              </G>

              {/* Brillo especular tipo domo de cristal */}
              <Path
                d="M 36 46 A 32 32 0 0 1 88 42"
                fill="none"
                stroke={`url(#${gradDomo})`}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </Svg>

            <View pointerEvents="none" style={styles.nucleoEtiquetaCapa}>
              <Text style={styles.nucleoSigla}>
                {puntajePhva != null ? `${Math.round(puntajePhva)}%` : 'SST'}
              </Text>
              <Text style={[styles.nucleoEstado, { color: colorResonancia }]}>
                PHVA LIVE
              </Text>
            </View>
          </Animated.View>
        </Pressable>
      </View>

      {/* Fila inferior de botones satelitales + módulo central de Informe Ejecutivo */}
      <View style={styles.filaNodos}>
        {nodosInferiores.map((nodo) => (
          <BotonSatelite3D
            key={nodo.id}
            nodo={nodo}
            activo={nodoActivo === nodo.id}
            onPress={() => activarYNavegar(nodo)}
          />
        ))}
      </View>

      <View style={styles.filaCentralInferior}>
        <BotonSatelite3D
          nodo={nodoCentralInf}
          activo={nodoActivo === nodoCentralInf.id}
          anchoCompleto
          onPress={() => activarYNavegar(nodoCentralInf)}
        />
      </View>
    </View>
  );
}

function BotonSatelite3D({
  nodo,
  activo,
  anchoCompleto = false,
  onPress,
}: {
  nodo: NodoOrbital;
  activo: boolean;
  anchoCompleto?: boolean;
  onPress: () => void;
}) {
  const Icono = nodo.Icono;
  const escala = useRef(new Animated.Value(1)).current;

  const presionarIn = () => {
    Animated.spring(escala, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  };

  const presionarOut = () => {
    Animated.spring(escala, {
      toValue: 1,
      useNativeDriver: true,
      speed: 28,
      bounciness: 8,
    }).start();
  };

  return (
    <Animated.View
      style={[
        anchoCompleto ? styles.sateliteAncho : styles.sateliteMitad,
        { transform: [{ scale: escala }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={presionarIn}
        onPressOut={presionarOut}
        accessibilityRole="button"
        accessibilityLabel={`Abrir módulo ${nodo.titulo}`}
        style={[
          styles.sateliteBoton,
          {
            borderColor: activo ? nodo.color : `${nodo.color}55`,
            backgroundColor: activo ? 'rgba(13, 33, 22, 0.94)' : 'rgba(7, 19, 13, 0.88)',
            shadowColor: nodo.color,
          },
        ]}
      >
        <View
          style={[
            styles.sateliteIconoCaja,
            {
              backgroundColor: `${nodo.color}1F`,
              borderColor: `${nodo.color}66`,
            },
          ]}
        >
          <Icono size={15} color={nodo.color} />
        </View>
        <View style={styles.sateliteTextos}>
          <Text style={[styles.sateliteCodigo, { color: nodo.color }]} numberOfLines={1}>
            {nodo.etiqueta}
          </Text>
          <Text style={styles.sateliteTitulo} numberOfLines={1}>
            {nodo.titulo}
          </Text>
        </View>
        <ArrowUpRight size={14} color={nodo.color} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  marco: {
    alignSelf: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.24)',
    backgroundColor: 'rgba(6, 15, 10, 0.78)',
    padding: 12,
    gap: 8,
  },
  visorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 2,
  },
  visorIndicadorFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  visorDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  visorTitulo: {
    color: '#A7C4B5',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  visorSub: {
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  escenaCentro: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  centrado: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  auraResonancia: {
    position: 'absolute',
    borderWidth: 1,
  },
  nucleoBoton: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nucleoEtiquetaCapa: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nucleoSigla: {
    color: '#F4FFE6',
    fontSize: 22,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  nucleoEstado: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginTop: 1,
  },
  filaNodos: {
    flexDirection: 'row',
    gap: 8,
  },
  filaCentralInferior: {
    flexDirection: 'row',
  },
  sateliteMitad: {
    flex: 1,
  },
  sateliteAncho: {
    flex: 1,
  },
  sateliteBoton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.2,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  sateliteIconoCaja: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sateliteTextos: {
    flex: 1,
    minWidth: 0,
  },
  sateliteCodigo: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  sateliteTitulo: {
    color: '#F2FFF7',
    fontSize: 11.5,
    fontWeight: '800',
  },
});
