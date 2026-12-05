// Pantalla jugable V3 de F5 Ghost 3D (Puente Cyber-Industrial Ensanchado · 60 FPS).
// Incluye:
// - Calzada ensanchada (FACTOR_ANCHO_CARRIL = 0.37) y renderizado lateral suave de interceptores.
// - HUD táctico con barra segmentada de Integridad (pulso rojo en vida crítica), velocímetro KM/H,
//   barra segmentada de Turbo Overdrive, insignia de Fase (F1..F4) y contador Combo Near-Miss.
// - Destello esmeralda al recoger el Núcleo Recuperador de Vida y controles ergonómicos para pulgares.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Flame,
  Heart,
  Pause,
  Play,
  Radio,
  Shield,
  TrendingUp,
  Zap,
} from 'lucide-react-native';
import { formatearEntero } from '@/utils/formato';
import {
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

function formatearTiempo(segundos: number): string {
  const minutos = Math.floor(segundos / 60);
  const resto = Math.floor(segundos % 60);
  return `${minutos.toString().padStart(2, '0')}:${resto.toString().padStart(2, '0')}`;
}

export function F5GhostGame() {
  const carrera = useCarrera();
  const { width: anchoVentana } = useWindowDimensions();
  const [dim, setDim] = useState({ ancho: anchoVentana, alto: 0 });
  const destello = useRef(new Animated.Value(0)).current;
  const destelloRoce = useRef(new Animated.Value(0)).current;
  const destelloSalud = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (carrera.golpe <= 0) return;
    destello.setValue(0.45);
    Animated.timing(destello, {
      toValue: 0,
      duration: 340,
      useNativeDriver: true,
    }).start();
  }, [carrera.golpe, destello]);

  useEffect(() => {
    if (carrera.rocePulso <= 0) return;
    destelloRoce.setValue(0.24);
    Animated.timing(destelloRoce, {
      toValue: 0,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [carrera.rocePulso, destelloRoce]);

  useEffect(() => {
    if (carrera.saludPulso <= 0) return;
    destelloSalud.setValue(0.95);
    Animated.timing(destelloSalud, {
      toValue: 0,
      duration: 520,
      useNativeDriver: true,
    }).start();
  }, [carrera.saludPulso, destelloSalud]);

  const pausar = carrera.pausar;
  useFocusEffect(
    useCallback(() => {
      return () => {
        pausar();
      };
    }, [pausar])
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesto) =>
          carrera.fase === 'jugando' &&
          (Math.abs(gesto.dx) > 15 || Math.abs(gesto.dy) > 15),
        onPanResponderRelease: (_, gesto) => {
          if (carrera.fase !== 'jugando') return;
          if (Math.abs(gesto.dx) > Math.abs(gesto.dy)) {
            if (gesto.dx < -20) carrera.mover(-1);
            else if (gesto.dx > 20) carrera.mover(1);
          } else if (gesto.dy < -26) {
            carrera.saltar();
          } else if (gesto.dy > 30) {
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
        record={carrera.record}
        ranking={carrera.ranking}
        puntosAcumulados={carrera.puntosAcumulados}
        bonosSst={carrera.bonosSst}
        onSeleccionarMoto={carrera.seleccionarMoto}
        onAlternarRadio={carrera.alternarEmisora}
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
  const factorFov = 1 + rpm * 0.12 + (estado.turboActivo ? 0.1 : 0);
  const vibracionAltaVel =
    estado.turboActivo || rpm > 0.88
      ? Math.sin(estado.tiempo * 46) * (estado.turboActivo ? 1.5 : 0.8)
      : 0;

  const horizonte = alto * (0.31 - (estado.turboActivo ? 0.014 : 0));
  const centro = ancho / 2;
  const pJugador = 1 / (1 + (Z_JUGADOR + 1) * PERSPECTIVA);
  const yJugador = horizonte + (alto - horizonte) * pJugador;
  const xJugador =
    centro +
    (estado.carrilVisual - 1) * ancho * FACTOR_ANCHO_CARRIL * factorFov * pJugador +
    vibracionAltaVel;

  const anchoMoto = Math.min(144, ancho * 0.34);
  const altoMoto = anchoMoto * 0.88;
  const inclinacion = (estado.carril - estado.carrilVisual) * 23;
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

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.juego} onLayout={alCambiarLayout} {...panResponder.panHandlers}>
        <PistaNeon
          ancho={ancho}
          alto={alto}
          distancia={estado.distancia}
          tiempo={estado.tiempo}
          velocidad={estado.velocidad}
          turboActivo={estado.turboActivo}
          bpmRadio={emisora.bpm}
        />

        {/* Entidades sobre el puente ensanchado */}
        {entidades.map((entidad) => {
          const p = 1 / (1 + entidad.z * PERSPECTIVA);
          const y = horizonte + (alto - horizonte) * p;
          const x =
            centro + (entidad.carrilVisual - 1) * ancho * FACTOR_ANCHO_CARRIL * factorFov * p;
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
                transform: [{ scale: p }],
                opacity: Math.min(1, 0.28 + p * 1.15),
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
          />
        </View>

        {/* HUD Táctico V3 */}
        <View style={styles.hud} pointerEvents="box-none">
          <View
            style={[
              styles.hudTarjeta,
              {
                borderColor: estado.turboActivo
                  ? '#A3E635'
                  : vidaCritica
                    ? 'rgba(239, 68, 68, 0.7)'
                    : 'rgba(34, 197, 94, 0.35)',
              },
            ]}
          >
            <View style={styles.hudColumna}>
              <View style={styles.hudEtiquetaFila}>
                <TrendingUp size={11} color="#A3E635" />
                <Text style={styles.hudEtiqueta}>VELOCIDAD</Text>
              </View>
              <Text style={styles.hudValor}>
                {Math.round(estado.velocidad * 7.2)} <Text style={styles.hudUnidad}>KM/H</Text>
              </Text>
            </View>
            <View style={styles.hudSeparador} />
            <View style={styles.hudColumna}>
              <View style={styles.hudEtiquetaFila}>
                <Flag size={11} color="#22D3EE" />
                <Text style={styles.hudEtiqueta}>DISTANCIA</Text>
              </View>
              <Text style={styles.hudValor}>{formatearEntero(Math.round(estado.distancia))} m</Text>
            </View>
            <View style={styles.hudSeparador} />
            <View style={styles.hudColumna}>
              <View style={styles.hudEtiquetaFila}>
                <Clock size={11} color="#94A3B8" />
                <Text style={styles.hudEtiqueta}>TIEMPO</Text>
              </View>
              <Text style={styles.hudValor}>{formatearTiempo(estado.tiempo)}</Text>
            </View>

            <Pressable
              onPress={carrera.alternarEmisora}
              style={[styles.radioBoton, { borderColor: `${emisora.color}66` }]}
              accessibilityRole="button"
              accessibilityLabel="Cambiar Cyber-Radio"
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
                <Pause size={16} color="#F8FAFC" />
              </Pressable>
            )}
          </View>

          {/* Barra segmentada de Integridad / Vida con pulso crítico */}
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
                        idx < segVidaActivos ? colorVida : 'rgba(255, 255, 255, 0.1)',
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Barra segmentada de Turbo Overdrive */}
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
                          : 'rgba(255, 255, 255, 0.08)',
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Cinta de Fase de Dificultad + Escudos + Combo Near-Miss */}
          <View style={styles.indicadoresFila}>
            <View style={[styles.indicador, { borderColor: `${infoFase.color}66` }]}>
              <View style={[styles.puntoFase, { backgroundColor: infoFase.color }]} />
              <Text style={[styles.indicadorTexto, { color: infoFase.color }]}>
                {infoFase.codigo}
              </Text>
            </View>

            {estado.escudos > 0 && (
              <View style={[styles.indicador, { borderColor: '#A3E63566' }]}>
                <Shield size={11} color="#A3E635" />
                <Text style={[styles.indicadorTexto, { color: '#BEF264' }]}>
                  ESCUDO x{estado.escudos}
                </Text>
              </View>
            )}

            <View
              style={[
                styles.indicador,
                estado.multiplicador > 1 && styles.indicadorComboActivo,
              ]}
            >
              <Zap
                size={11}
                color={estado.multiplicador > 1 ? '#FDE047' : '#94A3B8'}
              />
              <Text
                style={[
                  styles.indicadorTexto,
                  { color: estado.multiplicador > 1 ? '#FDE047' : '#CBD5E1' },
                ]}
              >
                COMBO x{estado.multiplicador} ({estado.combo})
              </Text>
            </View>
          </View>
        </View>

        {/* Indicador flotante de eventos */}
        {carrera.aviso && (
          <View
            pointerEvents="none"
            style={[
              styles.aviso,
              {
                borderColor: carrera.aviso.color,
                backgroundColor: `${carrera.aviso.color}24`,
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
              <ChevronLeft size={32} color="#67E8F9" />
            </Pressable>
            <Pressable
              onPress={() => carrera.mover(1)}
              hitSlop={10}
              style={({ pressed }) => [styles.botonDireccion, pressed && styles.botonControlActivo]}
              accessibilityRole="button"
              accessibilityLabel="Carril derecho"
            >
              <ChevronRight size={32} color="#67E8F9" />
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
                size={20}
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
              <ArrowUp size={30} color="#A3E635" />
              <Text style={styles.botonSaltoTexto}>SALTO</Text>
            </Pressable>
          </View>
        </View>

        {/* Borde esmeralda de recuperación de integridad */}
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
            <Text style={styles.cuentaSubtitulo}>PUENTE METROPOLITANO LISTO</Text>
          </View>
        )}

        {/* Pausa */}
        {carrera.fase === 'pausa' && (
          <View style={styles.overlay}>
            <View style={styles.pausaPanel}>
              <Text style={styles.pausaTitulo}>PAUSA TÁCTICA</Text>
              <Text style={styles.pausaSubtitulo}>
                {infoFase.codigo} · {motoCfg.nombre}
              </Text>
              <Pressable
                onPress={carrera.reanudar}
                style={({ pressed }) => [styles.pausaContinuar, pressed && styles.botonPresionado]}
                accessibilityRole="button"
                accessibilityLabel="Continuar carrera"
              >
                <Play size={17} color="#04010B" fill="#04010B" />
                <Text style={styles.pausaContinuarTexto}>REANUDAR</Text>
              </Pressable>
              <Pressable
                onPress={carrera.salir}
                style={({ pressed }) => [styles.pausaSalir, pressed && styles.botonPresionado]}
                accessibilityRole="button"
                accessibilityLabel="Volver al garaje"
              >
                <Text style={styles.pausaSalirTexto}>VOLVER AL CYBER-GARAGE</Text>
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
  hud: { position: 'absolute', top: 8, left: 10, right: 10, zIndex: 300 },
  hudTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(5, 12, 10, 0.86)',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  hudColumna: { flex: 1, alignItems: 'center', gap: 1 },
  hudEtiquetaFila: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hudEtiqueta: { color: '#88B59A', fontSize: 7.5, fontWeight: '800', letterSpacing: 0.5 },
  hudValor: { color: '#F8FAFC', fontSize: 13.5, fontWeight: '900', fontFamily: 'monospace' },
  hudUnidad: { color: '#A3E635', fontSize: 8.5, fontWeight: '800' },
  hudSeparador: { width: 1, height: 24, backgroundColor: 'rgba(34, 197, 94, 0.22)' },
  radioBoton: {
    marginLeft: 5,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(8, 20, 14, 0.9)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausaBoton: {
    marginLeft: 5,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barraFila: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barraEtiqueta: {
    width: 34,
    fontSize: 9,
    fontWeight: '900',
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
  indicadoresFila: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  indicador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(5, 12, 10, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.28)',
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  puntoFase: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  indicadorComboActivo: {
    borderColor: 'rgba(253, 224, 71, 0.55)',
    backgroundColor: 'rgba(250, 204, 21, 0.12)',
  },
  indicadorTexto: {
    color: '#E2E8F0',
    fontSize: 8.5,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  aviso: {
    position: 'absolute',
    top: 132,
    alignSelf: 'center',
    borderWidth: 1.2,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    zIndex: 350,
  },
  avisoTexto: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6 },
  controles: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 250,
  },
  grupoDireccion: { flexDirection: 'row', gap: 12 },
  grupoAccionesDerecha: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  botonDireccion: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(5, 14, 12, 0.82)',
    borderWidth: 1.5,
    borderColor: 'rgba(34, 211, 238, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonControlActivo: {
    backgroundColor: 'rgba(34, 211, 238, 0.26)',
    transform: [{ scale: 0.93 }],
  },
  botonTurbo: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(5, 14, 12, 0.82)',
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
    fontSize: 8,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  botonSalto: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: 'rgba(5, 16, 11, 0.86)',
    borderWidth: 2,
    borderColor: '#A3E635',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  botonSaltoActivo: {
    backgroundColor: 'rgba(163, 230, 53, 0.25)',
    transform: [{ scale: 0.93 }],
  },
  botonSaltoTexto: { color: '#BEF264', fontSize: 8.5, fontWeight: '900', letterSpacing: 0.6 },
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
    backgroundColor: 'rgba(3, 8, 6, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 460,
  },
  cuentaCirculo: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 2,
    borderColor: '#A3E635',
    backgroundColor: 'rgba(5, 14, 10, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuentaTexto: { color: '#BEF264', fontSize: 64, fontWeight: '900', fontFamily: 'monospace' },
  cuentaSubtitulo: {
    color: '#9EC5B0',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginTop: 14,
  },
  pausaPanel: {
    width: '86%',
    maxWidth: 340,
    backgroundColor: '#08140E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.4)',
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  pausaTitulo: { color: '#F2FFF7', fontSize: 24, fontWeight: '900', letterSpacing: 0.8 },
  pausaSubtitulo: { color: '#88B59A', fontSize: 12, marginBottom: 4 },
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
  pausaContinuarTexto: { color: '#04010B', fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  pausaSalir: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    alignItems: 'center',
  },
  pausaSalirTexto: { color: '#FCA5A5', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  botonPresionado: { opacity: 0.82 },
});
