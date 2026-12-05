// Pausa de bienestar: aparece tras un impacto y detiene la carrera.
// Acertar recupera vida y suma puntos; fallar solo muestra la explicación.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  HeartPulse,
  Lightbulb,
} from 'lucide-react-native';
import { formatearEntero } from '@/utils/formato';
import type {
  PreguntaBienestar as Pregunta,
  RespuestaBienestar,
} from '@/data/bienestarJuego';

interface Props {
  pregunta: Pregunta;
  respuesta: RespuestaBienestar | null;
  dano: number;
  vidaActual: number;
  onResponder: (indice: number) => void;
  onContinuar: () => void;
}

const LETRAS = ['A', 'B', 'C'];

export function PreguntaBienestar({
  pregunta,
  respuesta,
  dano,
  vidaActual,
  onResponder,
  onContinuar,
}: Props) {
  const contestada = respuesta != null;

  return (
    <View style={styles.overlay}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tarjeta}>
          <LinearGradient
            colors={['rgba(34, 197, 94, 0.16)', 'rgba(4, 1, 11, 0)']}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <View style={styles.badge}>
            <HeartPulse size={13} color="#22C55E" />
            <Text style={styles.badgeTexto}>PAUSA DE BIENESTAR</Text>
          </View>

          <Text style={styles.titulo}>Cuida tu vida</Text>
          <Text style={styles.descripcion}>
            Recibiste <Text style={styles.dano}>-{dano} de vida</Text> y te queda{' '}
            <Text style={styles.vida}>{vidaActual} %</Text>. Acierta y recuperas{' '}
            <Text style={styles.vida}>+15</Text>.
          </Text>

          <View style={styles.preguntaCaja}>
            <Text style={styles.pregunta}>{pregunta.pregunta}</Text>
          </View>

          <View style={styles.opciones}>
            {pregunta.opciones.map((opcion, indice) => {
              const esCorrecta = indice === pregunta.correcta;
              const esSeleccionada = respuesta?.indice === indice;
              const mostrarCorrecta = contestada && esCorrecta;
              const mostrarIncorrecta = contestada && esSeleccionada && !esCorrecta;

              return (
                <Pressable
                  key={opcion}
                  onPress={contestada ? undefined : () => onResponder(indice)}
                  disabled={contestada}
                  style={({ pressed }) => [
                    styles.opcion,
                    mostrarCorrecta && styles.opcionCorrecta,
                    mostrarIncorrecta && styles.opcionIncorrecta,
                    contestada && !mostrarCorrecta && !mostrarIncorrecta && styles.opcionApagada,
                    pressed && !contestada && styles.opcionPresionada,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Opción ${LETRAS[indice]}: ${opcion}`}
                  accessibilityState={{ selected: esSeleccionada, disabled: contestada }}
                >
                  <View
                    style={[
                      styles.letra,
                      mostrarCorrecta && styles.letraCorrecta,
                      mostrarIncorrecta && styles.letraIncorrecta,
                    ]}
                  >
                    <Text
                      style={[
                        styles.letraTexto,
                        (mostrarCorrecta || mostrarIncorrecta) && styles.letraTextoActiva,
                      ]}
                    >
                      {LETRAS[indice]}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.opcionTexto,
                      (mostrarCorrecta || mostrarIncorrecta) && styles.opcionTextoActiva,
                    ]}
                  >
                    {opcion}
                  </Text>
                  {mostrarCorrecta && <CircleCheck size={18} color="#22C55E" />}
                  {mostrarIncorrecta && <CircleX size={18} color="#EF4444" />}
                </Pressable>
              );
            })}
          </View>

          {respuesta && (
            <View
              style={[
                styles.feedback,
                respuesta.correcta ? styles.feedbackBien : styles.feedbackMal,
              ]}
            >
              <View style={styles.feedbackFila}>
                {respuesta.correcta ? (
                  <CircleCheck size={17} color="#22C55E" />
                ) : (
                  <CircleX size={17} color="#EF4444" />
                )}
                <Text
                  style={[
                    styles.feedbackTitulo,
                    { color: respuesta.correcta ? '#22C55E' : '#EF4444' },
                  ]}
                >
                  {respuesta.correcta
                    ? `¡CORRECTO! ${respuesta.vida > 0 ? `+${respuesta.vida} VIDA` : 'VIDA AL MÁXIMO'} · +${formatearEntero(respuesta.puntos)} PTS`
                    : 'RESPUESTA INCORRECTA'}
                </Text>
              </View>

              {!respuesta.correcta && (
                <Text style={styles.respuestaCorrecta}>
                  La respuesta correcta era: {pregunta.opciones[pregunta.correcta]}
                </Text>
              )}

              <View style={styles.explicacionFila}>
                <Lightbulb size={14} color="#FDE68A" />
                <Text style={styles.explicacion}>{pregunta.explicacion}</Text>
              </View>
            </View>
          )}

          {respuesta ? (
            <Pressable
              onPress={onContinuar}
              style={({ pressed }) => [styles.botonContenedor, pressed && styles.botonPresionado]}
              accessibilityRole="button"
              accessibilityLabel="Continuar la carrera"
            >
              <LinearGradient
                colors={['#22D3EE', '#22C55E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.boton}
              >
                <Text style={styles.botonTexto}>CONTINUAR CARRERA</Text>
                <ArrowRight size={18} color="#04010B" />
              </LinearGradient>
            </Pressable>
          ) : (
            <Text style={styles.nota}>La carrera está en pausa mientras respondes.</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(4, 1, 11, 0.94)',
    zIndex: 600,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  tarjeta: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.45)',
    backgroundColor: 'rgba(10, 20, 14, 0.98)',
    padding: 18,
    gap: 12,
    overflow: 'hidden',
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.4)',
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeTexto: {
    color: '#86EFAC',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  titulo: {
    color: '#F0FDF4',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  descripcion: {
    color: '#B6C8BE',
    fontSize: 12,
    lineHeight: 18,
  },
  dano: { color: '#FCA5A5', fontWeight: '800' },
  vida: { color: '#86EFAC', fontWeight: '900' },
  preguntaCaja: {
    borderLeftWidth: 3,
    borderLeftColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.07)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 11,
  },
  pregunta: {
    color: '#F0FDF4',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
  },
  opciones: { gap: 8 },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  opcionCorrecta: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
  },
  opcionIncorrecta: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  opcionApagada: { opacity: 0.55 },
  opcionPresionada: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    transform: [{ scale: 0.99 }],
  },
  letra: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(148, 163, 184, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.3)',
  },
  letraCorrecta: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  letraIncorrecta: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  letraTexto: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '900',
  },
  letraTextoActiva: { color: '#04010B' },
  opcionTexto: {
    flex: 1,
    color: '#D7E3DC',
    fontSize: 11.5,
    lineHeight: 16,
  },
  opcionTextoActiva: { color: '#F0FDF4', fontWeight: '700' },
  feedback: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    gap: 7,
  },
  feedbackBien: {
    borderColor: 'rgba(34, 197, 94, 0.45)',
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
  },
  feedbackMal: {
    borderColor: 'rgba(239, 68, 68, 0.45)',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  feedbackFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  feedbackTitulo: {
    flex: 1,
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  respuestaCorrecta: {
    color: '#FCA5A5',
    fontSize: 10.5,
    lineHeight: 15,
    fontWeight: '700',
  },
  explicacionFila: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  explicacion: {
    flex: 1,
    color: '#C7D2CB',
    fontSize: 10.5,
    lineHeight: 15,
  },
  botonContenedor: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 2,
  },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  botonTexto: {
    color: '#04010B',
    fontSize: 12.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  botonPresionado: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  nota: {
    color: '#6B7F91',
    fontSize: 9.5,
    textAlign: 'center',
  },
});
