// Telemetría post-carrera V3 de F5 Ghost 3D:
// Muestra fase alcanzada, velocidad pico, núcleos vitales recolectados, Near-Miss, desglose y Top 5.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronRight,
  Clock,
  Flag,
  Flame,
  Gauge,
  Heart,
  HeartPulse,
  Medal,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react-native';
import { CATALOGO_MOTOS, FASES_DIFICULTAD } from '@/game/f5Ghost';
import { formatearEntero } from '@/utils/formato';
import type { EntradaRanking, ResultadoCarrera as Resultado } from './useCarrera';

interface Props {
  resultado: Resultado;
  ranking: EntradaRanking[];
  onRepetir: () => void;
  onMenu: () => void;
}

function formatearTiempo(segundos: number): string {
  const minutos = Math.floor(segundos / 60);
  const resto = Math.floor(segundos % 60);
  return `${minutos.toString().padStart(2, '0')}:${resto.toString().padStart(2, '0')}`;
}

export function ResultadoCarrera({ resultado, ranking, onRepetir, onMenu }: Props) {
  const { desglose, estado, nuevoRecord, posicionRanking } = resultado;
  const infoFase = FASES_DIFICULTAD[estado.faseDificultad] ?? FASES_DIFICULTAD[1];
  const motoNombre = CATALOGO_MOTOS[estado.motoId]?.nombre ?? 'Specter V4';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={[styles.badge, { borderColor: `${infoFase.color}66` }]}>
          <Text style={[styles.badgeTexto, { color: infoFase.color }]}>
            TELEMETRÍA FINAL · {infoFase.codigo} · {motoNombre.toUpperCase()}
          </Text>
        </View>

        <View style={[styles.iconoPrincipal, nuevoRecord ? styles.iconoExito : styles.iconoPodio]}>
          {nuevoRecord ? (
            <Trophy size={40} color="#FDE68A" />
          ) : (
            <Medal size={40} color="#A3E635" />
          )}
        </View>

        <Text style={styles.titulo}>
          {nuevoRecord ? '¡NUEVO RÉCORD METROPOLITANO!' : 'REPORTE DE TELEMETRÍA'}
        </Text>
        <Text style={styles.subtitulo}>
          Alcanzaste {infoFase.nombre} con velocidad punta de {Math.round(estado.velocidadPico * 7.2)} km/h.
        </Text>

        <Text style={styles.puntaje}>{formatearEntero(desglose.total)}</Text>
        <Text style={styles.puntajeEtiqueta}>PUNTOS TOTALES</Text>

        {posicionRanking != null && (
          <View style={styles.recordBadge}>
            <Trophy size={14} color="#FDE68A" />
            <Text style={styles.recordBadgeTexto}>
              {nuevoRecord ? '#1 LÍDER ABSOLUTO DEL PUENTE' : `PUESTO #${posicionRanking} EN EL TOP 5`}
            </Text>
          </View>
        )}

        <View style={styles.estadisticas}>
          <Estadistica
            icono={<Flag size={15} color="#A3E635" />}
            valor={`${formatearEntero(Math.round(estado.distancia))} m`}
            etiqueta="DISTANCIA"
          />
          <Estadistica
            icono={<Gauge size={15} color="#22D3EE" />}
            valor={`${Math.round(estado.velocidadPico * 7.2)} km/h`}
            etiqueta="VEL. PICO"
          />
          <Estadistica
            icono={<Clock size={15} color="#94A3B8" />}
            valor={formatearTiempo(estado.tiempo)}
            etiqueta="TIEMPO"
          />
          <Estadistica
            icono={<Flame size={15} color="#E879F9" />}
            valor={`${estado.roces}`}
            etiqueta="NEAR-MISS"
          />
          <Estadistica
            icono={<Heart size={15} color="#22C55E" />}
            valor={`${estado.recuperadores}`}
            etiqueta="NÚCLEOS VIDA"
          />
          <Estadistica
            icono={<Zap size={15} color="#F59E0B" />}
            valor={`x${estado.maxCombo}`}
            etiqueta="RACHA MÁX."
          />
          <Estadistica
            icono={<Zap size={15} color="#22D3EE" />}
            valor={`${estado.celdas}`}
            etiqueta="CELDAS TURBO"
          />
          <Estadistica
            icono={<HeartPulse size={15} color="#A3E635" />}
            valor={`${estado.aciertosBienestar}/${estado.preguntasBienestar}`}
            etiqueta="BIENESTAR SST"
          />
        </View>

        <View style={styles.desglose}>
          <Text style={styles.desgloseTitulo}>DESGLOSE DE PUNTUACIÓN</Text>
          <FilaDesglose etiqueta="Distancia recorrida" valor={desglose.distancia} />
          <FilaDesglose etiqueta="Bonos (Near-Miss, saltos y núcleos)" valor={desglose.bonos} />
          <FilaDesglose etiqueta="Supervivencia y roces tácticos" valor={desglose.tiempo} />
          <FilaDesglose etiqueta="Bono de racha y fase alcanzada" valor={desglose.vida} />
          <View style={styles.separador} />
          <View style={styles.filaTotal}>
            <Text style={styles.totalEtiqueta}>TOTAL</Text>
            <Text style={styles.totalValor}>{formatearEntero(desglose.total)} pts</Text>
          </View>
        </View>

        {ranking.length > 0 && (
          <View style={styles.desglose}>
            <Text style={styles.desgloseTitulo}>PODIO TOP 5</Text>
            {ranking.map((r, i) => (
              <View key={r.id} style={styles.filaDesglose}>
                <Text style={styles.desgloseEtiqueta}>
                  #{i + 1} · {formatearEntero(r.distancia)} m · F{r.fase ?? 1} ({r.fecha})
                </Text>
                <Text style={styles.desgloseValor}>{formatearEntero(r.puntos)} pts</Text>
              </View>
            ))}
          </View>
        )}

        <Pressable
          onPress={onRepetir}
          accessibilityRole="button"
          accessibilityLabel="Volver a correr"
          style={({ pressed }) => [styles.botonContenedor, pressed && styles.botonPresionado]}
        >
          <LinearGradient
            colors={['#BEF264', '#22C55E', '#22D3EE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.boton}
          >
            <RotateCcw size={18} color="#041008" />
            <Text style={styles.botonTexto}>VOLVER A CORRER</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={onMenu}
          accessibilityRole="button"
          accessibilityLabel="Ir al Cyber-Garage"
          style={({ pressed }) => [styles.botonSecundario, pressed && styles.botonPresionado]}
        >
          <Text style={styles.botonSecundarioTexto}>CYBER-GARAGE Y MENÚ</Text>
          <ChevronRight size={17} color="#9EC5B0" />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Estadistica({
  icono,
  valor,
  etiqueta,
}: {
  icono: React.ReactNode;
  valor: string;
  etiqueta: string;
}) {
  return (
    <View style={styles.estadistica}>
      {icono}
      <Text style={styles.estadisticaValor}>{valor}</Text>
      <Text style={styles.estadisticaEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

function FilaDesglose({ etiqueta, valor }: { etiqueta: string; valor: number }) {
  return (
    <View style={styles.filaDesglose}>
      <Text style={styles.desgloseEtiqueta}>{etiqueta}</Text>
      <Text style={styles.desgloseValor}>+{formatearEntero(valor)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040906' },
  contenido: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 34, alignItems: 'center' },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: '#09160F',
    borderWidth: 1,
    marginBottom: 14,
  },
  badgeTexto: { fontSize: 9.5, fontWeight: '900', letterSpacing: 0.7, fontFamily: 'monospace' },
  iconoPrincipal: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    marginBottom: 12,
  },
  iconoExito: { backgroundColor: 'rgba(245, 158, 11, 0.16)', borderColor: '#F59E0B' },
  iconoPodio: { backgroundColor: 'rgba(163, 230, 53, 0.14)', borderColor: '#A3E635' },
  titulo: { color: '#F8FAFC', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  subtitulo: {
    color: '#9EC5B0',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
    maxWidth: 340,
  },
  puntaje: { color: '#A3E635', fontSize: 42, fontWeight: '900', fontFamily: 'monospace' },
  puntajeEtiqueta: {
    color: '#88B59A',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  recordBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    borderWidth: 1,
    borderColor: '#F59E0B',
    marginBottom: 14,
  },
  recordBadgeTexto: { color: '#FDE68A', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  estadisticas: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  estadistica: {
    width: '23%',
    flexGrow: 1,
    minWidth: 78,
    backgroundColor: '#09160F',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    gap: 3,
  },
  estadisticaValor: { color: '#F8FAFC', fontSize: 13, fontWeight: '900', fontFamily: 'monospace' },
  estadisticaEtiqueta: { color: '#88B59A', fontSize: 8, fontWeight: '800', textAlign: 'center' },
  desglose: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#09160F',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    gap: 8,
    marginBottom: 12,
  },
  desgloseTitulo: { color: '#2DD4BF', fontSize: 10, fontWeight: '900', letterSpacing: 0.9 },
  filaDesglose: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  desgloseEtiqueta: { color: '#CCE8DC', fontSize: 12, flex: 1 },
  desgloseValor: { color: '#F8FAFC', fontSize: 12.5, fontWeight: '800', fontFamily: 'monospace' },
  separador: { height: 1, backgroundColor: 'rgba(34, 197, 94, 0.22)', marginVertical: 4 },
  filaTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalEtiqueta: { color: '#F8FAFC', fontSize: 13.5, fontWeight: '900' },
  totalValor: { color: '#A3E635', fontSize: 16, fontWeight: '900', fontFamily: 'monospace' },
  botonContenedor: {
    width: '100%',
    maxWidth: 520,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D9F99D',
    marginTop: 4,
  },
  botonPresionado: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 15,
  },
  botonTexto: { color: '#041008', fontSize: 14, fontWeight: '900', letterSpacing: 0.7 },
  botonSecundario: {
    width: '100%',
    maxWidth: 520,
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(136, 181, 154, 0.3)',
    backgroundColor: '#09160F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  botonSecundarioTexto: { color: '#CCE8DC', fontSize: 12, fontWeight: '800' },
});
