// Pantalla jugable de F5 Ghost 3D (60 FPS HiDPI Canvas + Horizontes por Fase + Audio Procedural).
// Incluye cámara dinámica con inclinación y sacudida, popups flotantes, toque directo en pista,
// gestos swipe, botones táctiles ergonómicos y control completo por teclado.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  Animated,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Pause,
  Play,
  Radio,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { formatearEntero } from '@/utils/formato';
import {
  CARRIL_CENTRO,
  CATALOGO_MOTOS,
  EMISORAS_RADIO,
  FACTOR_ANCHO_CARRIL,
  FASES_DIFICULTAD,
  PERSPECTIVA,
  Z_JUGADOR,
} from '@/game/f5Ghost';
import { useCarrera } from './useCarrera';
import { PistaNeon } from './PistaNeon';
import { MotoGhost } from './MotoGhost';
import { EntidadNeon, TAMANOS_ENTIDAD } from './EntidadNeon';
import { MenuCarrera } from './MenuCarrera';
import { ResultadoCarrera } from './ResultadoCarrera';
import { PreguntaBienestar } from './PreguntaBienestar';

const INDICES_SEG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

export function F5GhostGame() {
  const carrera = useCarrera();
  const { width: anchoVentana } = useWindowDimensions();
  const [dim, setDim] = useState({ ancho: anchoVentana, alto: 0 });
  const destello = useRef(new Animated.Value(0)).current;
  const destelloRoce = useRef(new Animated.Value(0)).current;
  const destelloSalud = useRef(new Animated.Value(0)).current;
  const usarDriverNativo = Platform.OS !== 'web';

  useEffect(() => {
    if (carrera.golpe <= 0) return;
    destello.setValue(0.45);
    Animated.timing(destello, {
      toValue: 0,
      duration: 320,
      useNativeDriver: usarDriverNativo,
    }).start();
  }, [carrera.golpe, destello, usarDriverNativo]);

  useEffect(() => {
    if (carrera.rocePulso <= 0) return;
    destelloRoce.setValue(0.22);
    Animated.timing(destelloRoce, {
      toValue: 0,
      duration: 240,
      useNativeDriver: usarDriverNativo,
    }).start();
  }, [carrera.rocePulso, destelloRoce, usarDriverNativo]);

  useEffect(() => {
    if (carrera.saludPulso <= 0) return;
    destelloSalud.setValue(0.92);
    Animated.timing(destelloSalud, {
      toValue: 0,
      duration: 500,
      useNativeDriver: usarDriverNativo,
    }).start();
  }, [carrera.saludPulso, destelloSalud, usarDriverNativo]);

  // Control completo por teclado en navegador
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key;
      if (carrera.fase === 'menu') {
        if (k === 'Enter' || k === ' ') {
          e.preventDefault();
          carrera.iniciar();
        }
        return;
      }
      if (carrera.fase === 'pausa') {
        if (k === 'p' || k === 'P' || k === 'Escape' || k === 'Enter') {
          e.preventDefault();
          carrera.reanudar();
        }
        return;
      }
      if (carrera.fase !== 'jugando') return;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        e.preventDefault();
        carrera.mover(-1);
      } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        e.preventDefault();
        carrera.mover(1);
      } else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') {
        e.preventDefault();
        carrera.saltar();
      } else if (k === 'ArrowDown' || k === 'Shift') {
        e.preventDefault();
        carrera.dispararTurbo();
      } else if (k === 'p' || k === 'P' || k === 'Escape') {
        e.preventDefault();
        carrera.pausar();
      } else if (k === 'm' || k === 'M') {
        e.preventDefault();
        carrera.alternarSonido();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    carrera.fase,
    carrera.iniciar,
    carrera.reanudar,
    carrera.mover,
    carrera.saltar,
    carrera.dispararTurbo,
    carrera.pausar,
    carrera.alternarSonido,
  ]);

  const pausar = carrera.pausar;
  useFocusEffect(
    useCallback(() => {
      return () => {
        pausar();
      };
    }, [pausar])
  );

  const anchoActualRef = useRef(anchoVentana);
  anchoActualRef.current = dim.ancho || anchoVentana;

  // Gestos swipe + toque directo sobre la mitad izquierda/derecha de la pista
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => carrera.fase === 'jugando',
        onMoveShouldSetPanResponder: (_, gesto) =>
          carrera.fase === 'jugando' &&
          (Math.abs(gesto.dx) > 12 || Math.abs(gesto.dy) > 12),
        onPanResponderRelease: (evt: GestureResponderEvent, gesto) => {
          if (carrera.fase !== 'jugando') return;
          const esTap = Math.abs(gesto.dx) < 12 && Math.abs(gesto.dy) < 12;
          if (esTap) {
            const xTap = evt.nativeEvent.locationX;
            const w = anchoActualRef.current;
            if (xTap < w * 0.36) carrera.mover(-1);
            else if (xTap > w * 0.64) carrera.mover(1);
            else carrera.saltar();
            return;
          }
          if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) {
            if (gesto.dx < -18) carrera.mover(-1);
            else if (gesto.dx > 18) carrera.mover(1);
          } else if (gesto.dy < -24) {
            carrera.saltar();
          } else if (gesto.dy > 28) {
            carrera.dispararTurbo();
          }
        },
      }),
    [carrera.fase, carrera.mover, carrera.saltar, carrera.dispararTurbo]
  );

  const alCambiarLayout = (evento: LayoutChangeEvent) => {
    const { width, height } = evento.nativeEvent.layout;
    if (Math.abs(width - dim.ancho) > 0.5 || Math.abs(height - dim.alto) > 0.5) {
      setDim({ ancho: width, alto: height });
    }
  };

  if (carrera.fase === 'menu') {
    return (
      <MenuCarrera
        motoId={carrera.motoId}
        emisoraId={carrera.emisoraId}
        silenciado={carrera.silenciado}
        record={carrera.record}
        ranking={carrera.ranking}
        puntosAcumulados={carrera.puntosAcumulados}
        bonosSst={carrera.bonosSst}
        onSeleccionarMoto={carrera.seleccionarMoto}
        onAlternarRadio={carrera.alternarEmisora}
        onAlternarSonido={carrera.alternarSonido}
        onIniciar={carrera.iniciar}
      />
    );
  }

  if (carrera.fase === 'resultado' && carrera.resultado) {
    return (
      <ResultadoCarrera
        resultado={carrera.resultado}
        ranking={carrera.ranking}
        onRepetir={carrera.iniciar}
        onMenu={carrera.salir}
      />
    );
  }

  const estado = carrera.estado;
  const motoBase = CATALOGO_MOTOS[estado.motoId] ?? CATALOGO_MOTOS.specter;
  const motoCfg = estado.pinturaNeon
    ? { ...motoBase, colorPrimario: '#A3E635', colorSecundario: '#2DD4BF' }
    : motoBase;
  const emisora = EMISORAS_RADIO.find((e) => e.id === carrera.emisoraId) ?? EMISORAS_RADIO[0];
  const infoFase = FASES_DIFICULTAD[estado.faseDificultad] ?? FASES_DIFICULTAD[1];

  const ancho = dim.ancho || anchoVentana;
  const alto = dim.alto || 620;

  const rpm = Math.max(0, Math.min(1, (estado.velocidad - 16) / (motoCfg.velocidadMax - 10)));
  const factorVel = Math.max(0, Math.min(1, (estado.velocidad - 16) / 48));
  const factorFov = 1 + factorVel * 0.1 + (estado.turboActivo ? 0.08 : 0);
  const vibracionAltaVel =
    estado.turboActivo || rpm > 0.88
      ? Math.sin(estado.tiempo * 48) * (estado.turboActivo ? 1.6 : 0.8)
      : 0;

  const horizonte = alto * (0.38 - (estado.turboActivo ? 0.015 : 0));
  const centro = ancho / 2;
  const pJugador = 1 / (1 + (Z_JUGADOR + 1) * PERSPECTIVA);
  const yJugador = horizonte + (alto - horizonte) * pJugador;
  const xJugador =
    centro +
    (estado.carrilVisual - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pJugador +
    vibracionAltaVel;

  const anchoMoto = Math.min(130, ancho * 0.27);
  const altoMoto = anchoMoto * 0.88;
  const inclinacion = (estado.carril - estado.carrilVisual) * 24;
  const bob = estado.saltando ? 0 : Math.sin(estado.tiempo * 8) * 1.4;
  const entidades = [...estado.entidades].sort((a, b) => b.z - a.z);

  const pctVida = Math.max(0, Math.min(100, (estado.vida / estado.vidaMax) * 100));
  const vidaCritica = pctVida <= 30;
  const colorVida = pctVida > 60 ? '#22C55E' : pctVida > 30 ? '#F59E0B' : '#EF4444';
  const opacidadAlertaVida = vidaCritica ? 0.55 + 0.45 * Math.abs(Math.sin(estado.tiempo * 8)) : 1;

  const pctTurbo = estado.turboActivo ? 100 : Math.min(100, estado.turbo);
  const turboListo = estado.turbo >= 50 && !estado.turboActivo;
  const segVidaActivos = Math.round((pctVida / 100) * INDICES_SEG.length);
  const segTurboActivos = Math.round((pctTurbo / 100) * INDICES_SEG.length);
  const puntajeVivo = Math.round(estado.distancia * 1.35 + estado.puntosBonos);

  // Progreso limpio hacia la siguiente fase de dificultad
  const progresoFase =
    estado.faseDificultad === 1
      ? Math.min(1, estado.distancia / 500)
      : estado.faseDificultad === 2
        ? Math.min(1, Math.max(0, (estado.distancia - 500) / 750))
        : estado.faseDificultad === 3
          ? Math.min(1, Math.max(0, (estado.distancia - 1250) / 1150))
          : 1;

  // Sacudida de cámara ante impactos + inclinación sutil al cambiar de carril
  const shakeX = carrera.sacudida > 0 ? Math.sin(estado.tiempo * 95) * carrera.sacudida : 0;
  const shakeY = carrera.sacudida > 0 ? Math.cos(estado.tiempo * 82) * carrera.sacudida * 0.6 : 0;
  const rollCamara = Math.max(-1.6, Math.min(1.6, inclinacion * -0.07));

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.juego} onLayout={alCambiarLayout} {...panResponder.panHandlers}>
        {/* Escena 2.5D con cámara dinámica */}
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: shakeX },
                { translateY: shakeY },
                { rotate: `${rollCamara}deg` },
                { scale: estado.turboActivo ? 1.03 : 1.01 },
              ],
            },
          ]}
        >
          <PistaNeon
            ancho={ancho}
            alto={alto}
            distancia={estado.distancia}
            tiempo={estado.tiempo}
            velocidad={estado.velocidad}
            turboActivo={estado.turboActivo}
            bpmRadio={emisora.bpm}
            faseDificultad={estado.faseDificultad}
            carrilVisual={estado.carrilVisual}
            entidades={estado.entidades}
            pulsoParticula={carrera.pulsoParticula}
          />

          {/* Entidades sobre el puente */}
          {entidades.map((entidad) => {
            const p = 1 / (1 + entidad.z * PERSPECTIVA);
            const y = horizonte + (alto - horizonte) * p;
            const x =
              centro +
              (entidad.carrilVisual - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * p;
            const tamano = TAMANOS_ENTIDAD[entidad.tipo];
            return (
              <View
                key={entidad.id}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: x - tamano.ancho / 2,
                  top: y - tamano.alto / 2,
                  width: tamano.ancho,
                  height: tamano.alto,
                  transform: [{ scale: Math.max(0.28, p) }],
                  opacity: Math.min(1, 0.8 + p * 0.45),
                  zIndex: Math.max(1, Math.round(130 - entidad.z)),
                }}
              >
                <EntidadNeon tipo={entidad.tipo} avisoGiro={entidad.avisoGiro} />
              </View>
            );
          })}

          {/* Moto del jugador */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: xJugador - anchoMoto / 2,
              top: yJugador - altoMoto * 0.55 + bob,
              width: anchoMoto,
              height: altoMoto,
              zIndex: 210,
            }}
          >
            <MotoGhost
              ancho={anchoMoto}
              alto={altoMoto}
              inclinacion={inclinacion}
              alturaSalto={estado.alturaSalto}
              colorPrimario={motoCfg.colorPrimario}
              colorSecundario={motoCfg.colorSecundario}
              rpm={rpm}
              turboActivo={estado.turboActivo}
              destelloAterrizaje={estado.destelloAterrizaje}
              escudos={estado.escudos}
            />
          </View>

          {/* Popups flotantes sobre la moto */}
          {carrera.flotantes.map((item, idx) => {
            const xFlot =
              centro +
              (item.carril - CARRIL_CENTRO) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pJugador;
            return (
              <View
                key={item.id}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: xFlot - 75,
                  top: yJugador - altoMoto * 0.92 - idx * 22,
                  width: 150,
                  alignItems: 'center',
                  zIndex: 260,
                }}
              >
                <Text style={[styles.flotanteTexto, { color: item.color }]}>{item.texto}</Text>
              </View>
            );
          })}
        </View>

        {/* HUD Superior limpio y legible */}
        <View style={styles.hud} pointerEvents="box-none">
          <View
            style={[
              styles.hudTarjeta,
              {
                borderColor: estado.turboActivo
                  ? 'rgba(163, 230, 53, 0.7)'
                  : vidaCritica
                    ? 'rgba(239, 68, 68, 0.7)'
                    : 'rgba(255, 255, 255, 0.14)',
              },
            ]}
          >
            <View style={styles.hudColumna}>
              <Text style={styles.hudEtiqueta}>VELOCIDAD</Text>
              <Text style={styles.hudValor}>
                {Math.round(estado.velocidad * 7.2)} <Text style={styles.hudUnidad}>km/h</Text>
              </Text>
            </View>
            <View style={styles.hudSeparador} />
            <View style={styles.hudColumna}>
              <Text style={styles.hudEtiqueta}>DISTANCIA</Text>
              <Text style={styles.hudValor}>{formatearEntero(Math.round(estado.distancia))} m</Text>
            </View>
            <View style={styles.hudSeparador} />
            <View style={styles.hudColumna}>
              <Text style={styles.hudEtiqueta}>PUNTOS</Text>
              <Text style={[styles.hudValor, { color: '#A3E635' }]}>
                {formatearEntero(puntajeVivo)}
              </Text>
            </View>

            <Pressable
              onPress={carrera.alternarSonido}
              style={styles.iconBoton}
              accessibilityRole="button"
              accessibilityLabel={carrera.silenciado ? 'Activar audio' : 'Silenciar audio'}
            >
              {carrera.silenciado ? (
                <VolumeX size={14} color="#94A3B8" />
              ) : (
                <Volume2 size={14} color="#A3E635" />
              )}
            </Pressable>

            <Pressable
              onPress={carrera.alternarEmisora}
              style={[styles.iconBoton, { borderColor: `${emisora.color}55` }]}
              accessibilityRole="button"
              accessibilityLabel="Cambiar emisora"
            >
              <Radio size={14} color={emisora.color} />
            </Pressable>

            {carrera.cuenta > 0 ? (
              <View style={[styles.pausaBoton, { opacity: 0.35 }]} />
            ) : (
              <Pressable
                onPress={carrera.pausar}
                style={styles.pausaBoton}
                accessibilityRole="button"
                accessibilityLabel="Pausar carrera"
              >
                <Pause size={15} color="#F8FAFC" />
              </Pressable>
            )}
          </View>

          {/* Medidores de Integridad y Nitro con texto explícito */}
          <View style={styles.medidoresContenedor}>
            <View style={styles.barraFila}>
              <Heart size={11} color={colorVida} fill={colorVida} />
              <Text style={[styles.barraEtiqueta, { color: colorVida }]}>
                {Math.round(pctVida)}%
              </Text>
              <View style={[styles.segmentosFila, { opacity: opacidadAlertaVida }]}>
                {INDICES_SEG.map((idx) => (
                  <View
                    key={`v-${idx}`}
                    style={[
                      styles.segmento,
                      {
                        backgroundColor:
                          idx < segVidaActivos ? colorVida : 'rgba(255, 255, 255, 0.12)',
                      },
                    ]}
                  />
                ))}
              </View>
              <Text style={[styles.estadoTexto, { color: colorVida }]}>
                {vidaCritica ? 'CRÍTICO' : 'ESTABLE'}
              </Text>
            </View>

            <View style={styles.barraFila}>
              <Flame size={11} color={estado.turboActivo ? '#A3E635' : '#22D3EE'} />
              <Text
                style={[
                  styles.barraEtiqueta,
                  { color: estado.turboActivo ? '#A3E635' : '#67E8F9' },
                ]}
              >
                {estado.turboActivo ? 'MAX' : `${Math.round(pctTurbo)}%`}
              </Text>
              <View style={styles.segmentosFila}>
                {INDICES_SEG.map((idx) => (
                  <View
                    key={`t-${idx}`}
                    style={[
                      styles.segmento,
                      {
                        backgroundColor:
                          idx < segTurboActivos
                            ? estado.turboActivo
                              ? '#A3E635'
                              : turboListo
                                ? '#E879F9'
                                : '#22D3EE'
                            : 'rgba(255, 255, 255, 0.1)',
                      },
                    ]}
                  />
                ))}
              </View>
              <Text
                style={[
                  styles.estadoTexto,
                  {
                    color: estado.turboActivo
                      ? '#A3E635'
                      : turboListo
                        ? '#F0ABFC'
                        : '#88B59A',
                  },
                ]}
              >
                {estado.turboActivo ? 'ACTIVO' : turboListo ? 'LISTO' : 'CARGA'}
              </Text>
            </View>
          </View>

          {/* Resumen de fase con barra de progreso de dificultad, escudos y multiplicador */}
          <View style={styles.metaFila}>
            <View style={styles.faseProgresoBloque}>
              <Text style={[styles.metaTexto, { color: infoFase.color }]}>
                Fase {infoFase.numero} · {infoFase.nombre}
              </Text>
              <View style={styles.faseBarraFondo}>
                <View
                  style={[
                    styles.faseBarraRelleno,
                    {
                      width: `${Math.round(progresoFase * 100)}%`,
                      backgroundColor: infoFase.color,
                    },
                  ]}
                />
              </View>
            </View>
            <View style={styles.metaDerecha}>
              {estado.escudos > 0 && (
                <View style={styles.metaItem}>
                  <Shield size={11} color="#A3E635" />
                  <Text style={[styles.metaTexto, { color: '#BEF264' }]}>
                    Escudo x{estado.escudos}
                  </Text>
                </View>
              )}
              <View style={styles.metaItem}>
                <Zap size={11} color={estado.multiplicador > 1 ? '#FDE047' : '#94A3B8'} />
                <Text
                  style={[
                    styles.metaTexto,
                    { color: estado.multiplicador > 1 ? '#FDE047' : '#CBD5E1' },
                  ]}
                >
                  x{estado.multiplicador} ({estado.combo})
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Aviso central de eventos importantes */}
        {carrera.aviso && (
          <View
            pointerEvents="none"
            style={[
              styles.aviso,
              {
                borderColor: carrera.aviso.color,
                backgroundColor: 'rgba(4, 10, 14, 0.85)',
              },
            ]}
          >
            <Text style={[styles.avisoTexto, { color: carrera.aviso.color }]}>
              {carrera.aviso.texto}
            </Text>
          </View>
        )}

        {/* Controles ergonómicos para pulgares */}
        <View style={styles.controles} pointerEvents="box-none">
          <View style={styles.grupoDireccion}>
            <Pressable
              onPress={() => carrera.mover(-1)}
              hitSlop={10}
              style={({ pressed }) => [styles.botonDireccion, pressed && styles.botonControlActivo]}
              accessibilityRole="button"
              accessibilityLabel="Carril izquierdo"
            >
              <ChevronLeft size={30} color="#67E8F9" />
            </Pressable>
            <Pressable
              onPress={() => carrera.mover(1)}
              hitSlop={10}
              style={({ pressed }) => [styles.botonDireccion, pressed && styles.botonControlActivo]}
              accessibilityRole="button"
              accessibilityLabel="Carril derecho"
            >
              <ChevronRight size={30} color="#67E8F9" />
            </Pressable>
          </View>

          <View style={styles.grupoAccionesDerecha}>
            <Pressable
              onPress={carrera.dispararTurbo}
              disabled={!turboListo}
              hitSlop={8}
              style={({ pressed }) => [
                styles.botonTurbo,
                turboListo && styles.botonTurboListo,
                estado.turboActivo && styles.botonTurboEnCurso,
                pressed && turboListo && styles.botonSaltoActivo,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Activar Turbo Overdrive"
            >
              <Flame
                size={19}
                color={estado.turboActivo ? '#04010B' : turboListo ? '#F0ABFC' : '#64748B'}
              />
              <Text
                style={[
                  styles.botonTurboTexto,
                  estado.turboActivo && { color: '#04010B' },
                  !turboListo && !estado.turboActivo && { color: '#64748B' },
                ]}
              >
                {estado.turboActivo ? 'MAX' : 'NITRO'}
              </Text>
            </Pressable>

            <Pressable
              onPress={carrera.saltar}
              hitSlop={10}
              style={({ pressed }) => [styles.botonSalto, pressed && styles.botonSaltoActivo]}
              accessibilityRole="button"
              accessibilityLabel="Saltar obstáculo"
            >
              <ArrowUp size={28} color="#A3E635" />
              <Text style={styles.botonSaltoTexto}>SALTO</Text>
            </Pressable>
          </View>
        </View>

        {/* Destellos de feedback visual */}
        <Animated.View
          pointerEvents="none"
          style={[styles.bordeCuracion, { opacity: destelloSalud }]}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.destelloRoce, { opacity: destelloRoce }]}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.destello, { opacity: destello }]}
        />

        {/* Cuenta regresiva */}
        {carrera.cuenta > 0 && (
          <View style={styles.overlay} pointerEvents="none">
            <View style={styles.cuentaCirculo}>
              <Text style={styles.cuentaTexto}>{carrera.cuenta}</Text>
            </View>
            <Text style={styles.cuentaSubtitulo}>PREPÁRATE · AUTOPISTA DE 5 CARRILES</Text>
          </View>
        )}

        {/* Pausa */}
        {carrera.fase === 'pausa' && (
          <View style={styles.overlay}>
            <View style={styles.pausaPanel}>
              <Text style={styles.pausaTitulo}>Pausa</Text>
              <Text style={styles.pausaSubtitulo}>
                Fase {infoFase.numero} · {motoCfg.nombre}
              </Text>
              <Pressable
                onPress={carrera.reanudar}
                style={({ pressed }) => [styles.pausaContinuar, pressed && styles.botonPresionado]}
                accessibilityRole="button"
                accessibilityLabel="Continuar carrera"
              >
                <Play size={17} color="#04010B" fill="#04010B" />
                <Text style={styles.pausaContinuarTexto}>Reanudar</Text>
              </Pressable>
              <Pressable
                onPress={carrera.salir}
                style={({ pressed }) => [styles.pausaSalir, pressed && styles.botonPresionado]}
                accessibilityRole="button"
                accessibilityLabel="Volver al garaje"
              >
                <Text style={styles.pausaSalirTexto}>Volver al Garaje</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Cápsula de bienestar SST */}
        {carrera.fase === 'pregunta' && carrera.pregunta && (
          <PreguntaBienestar
            pregunta={carrera.pregunta}
            respuesta={carrera.respuesta}
            dano={carrera.danoPregunta}
            vidaActual={Math.round(carrera.estado.vida)}
            onResponder={carrera.responderPregunta}
            onContinuar={carrera.continuarPregunta}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#03070B' },
  juego: { flex: 1, overflow: 'hidden' },
  hud: { position: 'absolute', top: 10, left: 12, right: 12, zIndex: 300 },
  hudTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(4, 10, 14, 0.82)',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  hudColumna: { flex: 1, alignItems: 'center', gap: 1 },
  hudEtiqueta: { color: '#88B59A', fontSize: 8.5, fontWeight: '700', letterSpacing: 0.4 },
  hudValor: { color: '#F8FAFC', fontSize: 14, fontWeight: '900', fontFamily: 'monospace' },
  hudUnidad: { color: '#94A3B8', fontSize: 9.5, fontWeight: '700' },
  hudSeparador: { width: 1, height: 24, backgroundColor: 'rgba(255, 255, 255, 0.12)' },
  iconBoton: {
    marginLeft: 6,
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: 'rgba(8, 18, 15, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausaBoton: {
    marginLeft: 6,
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  medidoresContenedor: {
    marginTop: 6,
    backgroundColor: 'rgba(4, 10, 14, 0.72)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
  },
  barraFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barraEtiqueta: {
    width: 32,
    fontSize: 9.5,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  estadoTexto: {
    width: 48,
    textAlign: 'right',
    fontSize: 8.5,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  segmentosFila: {
    flex: 1,
    flexDirection: 'row',
    gap: 3,
    height: 6,
  },
  segmento: {
    flex: 1,
    borderRadius: 2,
  },
  metaFila: {
    marginTop: 5,
    paddingHorizontal: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faseProgresoBloque: {
    gap: 3,
    minWidth: 138,
  },
  faseBarraFondo: {
    height: 3,
    width: '100%',
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
  },
  faseBarraRelleno: {
    height: '100%',
    borderRadius: 2,
  },
  metaDerecha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaTexto: {
    fontSize: 10.5,
    fontWeight: '800',
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  flotanteTexto: {
    fontSize: 12.5,
    fontWeight: '900',
    fontFamily: 'monospace',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  aviso: {
    position: 'absolute',
    top: 148,
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    zIndex: 350,
  },
  avisoTexto: { fontSize: 11.5, fontWeight: '900', letterSpacing: 0.5 },
  controles: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 250,
  },
  grupoDireccion: { flexDirection: 'row', gap: 12 },
  grupoAccionesDerecha: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  botonDireccion: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(4, 12, 14, 0.78)',
    borderWidth: 1.5,
    borderColor: 'rgba(34, 211, 238, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonControlActivo: {
    backgroundColor: 'rgba(34, 211, 238, 0.28)',
    transform: [{ scale: 0.93 }],
  },
  botonTurbo: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: 'rgba(4, 12, 14, 0.78)',
    borderWidth: 1.5,
    borderColor: 'rgba(100, 116, 139, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  botonTurboListo: {
    borderColor: '#E879F9',
    backgroundColor: 'rgba(168, 85, 247, 0.28)',
  },
  botonTurboEnCurso: {
    borderColor: '#BEF264',
    backgroundColor: '#A3E635',
  },
  botonTurboTexto: {
    color: '#F0ABFC',
    fontSize: 8.5,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  botonSalto: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: 'rgba(4, 14, 10, 0.82)',
    borderWidth: 1.8,
    borderColor: '#A3E635',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  botonSaltoActivo: {
    backgroundColor: 'rgba(163, 230, 53, 0.25)',
    transform: [{ scale: 0.93 }],
  },
  botonSaltoTexto: { color: '#BEF264', fontSize: 8.5, fontWeight: '900', letterSpacing: 0.5 },
  bordeCuracion: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 5,
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    zIndex: 445,
  },
  destello: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#EF4444',
    zIndex: 450,
  },
  destelloRoce: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E879F9',
    zIndex: 440,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(3, 8, 6, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 460,
  },
  cuentaCirculo: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 2,
    borderColor: '#A3E635',
    backgroundColor: 'rgba(5, 14, 10, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuentaTexto: { color: '#BEF264', fontSize: 60, fontWeight: '900', fontFamily: 'monospace' },
  cuentaSubtitulo: {
    color: '#CCE8DC',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginTop: 14,
  },
  pausaPanel: {
    width: '86%',
    maxWidth: 340,
    backgroundColor: '#08140E',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  pausaTitulo: { color: '#F2FFF7', fontSize: 22, fontWeight: '900' },
  pausaSubtitulo: { color: '#88B59A', fontSize: 12.5, marginBottom: 4 },
  pausaContinuar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#A3E635',
    paddingVertical: 13,
    borderRadius: 12,
  },
  pausaContinuarTexto: { color: '#04010B', fontSize: 13.5, fontWeight: '900' },
  pausaSalir: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    alignItems: 'center',
  },
  pausaSalirTexto: { color: '#FCA5A5', fontSize: 12, fontWeight: '800' },
  botonPresionado: { opacity: 0.82 },
});
