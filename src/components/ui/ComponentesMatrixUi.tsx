// Sistema de diseño reutilizable Cyber-Industrial Matrix para SISGESST Mobile:
// - EncabezadoMatrix: navegación consistente con botón atrás con resorte, contexto cian y acción derecha.
// - BotonResorteMatrix: botón táctil con física Animated.spring, borde hairline y háptica integrada.
// - TarjetaHairlineMatrix: superficie oscura limpia (#09160F) con borde fino luminoso y acento opcional.

import React, { useRef, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useHaptics } from '@/composables/useHaptics';

interface EncabezadoProps {
  contexto: string;
  titulo: string;
  mostrarVolver?: boolean;
  derecha?: ReactNode;
}

export function EncabezadoMatrix({
  contexto,
  titulo,
  mostrarVolver = true,
  derecha,
}: EncabezadoProps) {
  const { ligero } = useHaptics();
  const escalaBack = useRef(new Animated.Value(1)).current;

  return (
    <View style={styles.header}>
      {mostrarVolver && (
        <Animated.View style={{ transform: [{ scale: escalaBack }] }}>
          <Pressable
            onPress={() => {
              ligero();
              router.back();
            }}
            onPressIn={() =>
              Animated.spring(escalaBack, { toValue: 0.92, useNativeDriver: true, speed: 50 }).start()
            }
            onPressOut={() =>
              Animated.spring(escalaBack, { toValue: 1, useNativeDriver: true, speed: 30 }).start()
            }
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <ArrowLeft size={19} color="#A3E635" />
          </Pressable>
        </Animated.View>
      )}

      <View style={styles.headerTextos}>
        <Text style={styles.headerContext} numberOfLines={1}>
          {contexto}
        </Text>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {titulo}
        </Text>
      </View>

      {derecha}
    </View>
  );
}

interface BotonProps {
  texto: string;
  icono?: ReactNode;
  variante?: 'primario' | 'secundario';
  compacto?: boolean;
  deshabilitado?: boolean;
  onPress: () => void;
}

export function BotonResorteMatrix({
  texto,
  icono,
  variante = 'primario',
  compacto = false,
  deshabilitado = false,
  onPress,
}: BotonProps) {
  const { medio } = useHaptics();
  const escala = useRef(new Animated.Value(1)).current;

  const presionarIn = () => {
    if (deshabilitado) return;
    Animated.spring(escala, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 48,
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
        { transform: [{ scale: escala }] },
        deshabilitado && { opacity: 0.45 },
      ]}
    >
      <Pressable
        disabled={deshabilitado}
        onPress={() => {
          medio();
          onPress();
        }}
        onPressIn={presionarIn}
        onPressOut={presionarOut}
        accessibilityRole="button"
        accessibilityLabel={texto}
        style={
          variante === 'primario'
            ? styles.botonPrimarioMarco
            : [styles.botonSecundarioMarco, compacto && styles.botonCompacto]
        }
      >
        {variante === 'primario' ? (
          <LinearGradient
            colors={['#BEF264', '#22C55E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.botonPrimarioInterior, compacto && styles.botonCompacto]}
          >
            {icono}
            <Text style={[styles.botonPrimarioTexto, compacto && { fontSize: 11.5 }]}>
              {texto}
            </Text>
          </LinearGradient>
        ) : (
          <View style={styles.filaCentro}>
            {icono}
            <Text style={[styles.botonSecundarioTexto, compacto && { fontSize: 11.5 }]}>
              {texto}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

interface TarjetaProps {
  children: ReactNode;
  colorAcento?: string;
  estilo?: ViewStyle;
}

export function TarjetaHairlineMatrix({
  children,
  colorAcento,
  estilo,
}: TarjetaProps) {
  return (
    <View
      style={[
        styles.tarjeta,
        colorAcento ? { borderColor: `${colorAcento}48` } : null,
        estilo,
      ]}
    >
      {colorAcento && (
        <View style={[styles.lineaAcento, { backgroundColor: colorAcento }]} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    width: '100%',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#09160F',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextos: {
    flex: 1,
    minWidth: 0,
  },
  headerContext: {
    color: '#2DD4BF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  headerTitle: {
    color: '#F2FFF7',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  botonPrimarioMarco: {
    borderRadius: 11,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D9F99D',
  },
  botonPrimarioInterior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  botonCompacto: {
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  botonPrimarioTexto: {
    color: '#041008',
    fontSize: 13,
    fontWeight: '900',
  },
  botonSecundarioMarco: {
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.45)',
    backgroundColor: '#09160F',
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filaCentro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  botonSecundarioTexto: {
    color: '#ECFCCB',
    fontSize: 13,
    fontWeight: '800',
  },
  tarjeta: {
    width: '100%',
    backgroundColor: '#09160F',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    gap: 11,
    overflow: 'hidden',
  },
  lineaAcento: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 2,
    borderRadius: 2,
    opacity: 0.85,
  },
});
