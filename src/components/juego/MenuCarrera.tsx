// Cyber-Garage & Menú V3 de F5 Ghost 3D:
// Previsualización sobre el puente metropolitano, comparativa visual de 4 estadísticas
// (Velocidad, Agilidad, Blindaje y Recarga Turbo), badge de bonos SST, briefing de 4 fases y Top 5.

import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Cpu,
  Flame,
  Gauge,
  Heart,
  Play,
  Radio,
  Shield,
  Trophy,
  Zap,
} from 'lucide-react-native';
import {
  CATALOGO_MOTOS,
  EMISORAS_RADIO,
  FASES_DIFICULTAD,
  type EmisoraRadioId,
  type MotoId,
} from '@/game/f5Ghost';
import { formatearEntero } from '@/utils/formato';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import { PistaNeon } from './PistaNeon';
import { MotoGhost } from './MotoGhost';
import type { EntradaRanking } from './useCarrera';
import type { BonosSst } from '@/utils/gamificacionSst';

interface Props {
  motoId: MotoId;
  emisoraId: EmisoraRadioId;
  record: number | null;
  ranking: EntradaRanking[];
  puntosAcumulados: number;
  bonosSst: BonosSst;
  onSeleccionarMoto: (id: MotoId) => void;
  onAlternarRadio: () => void;
  onIniciar: () => void;
}

const LISTA_MOTOS = Object.values(CATALOGO_MOTOS);
const LISTA_FASES = [
  FASES_DIFICULTAD[1],
  FASES_DIFICULTAD[2],
  FASES_DIFICULTAD[3],
  FASES_DIFICULTAD[4],
] as const;

export function MenuCarrera({
  motoId,
  emisoraId,
  record,
  ranking,
  puntosAcumulados,
  bonosSst,
  onSeleccionarMoto,
  onAlternarRadio,
  onIniciar,
}: Props) {
  const { width } = useWindowDimensions();
  const anchoMax = Math.min(width - 32, 540);
  const motoBase = CATALOGO_MOTOS[motoId] ?? CATALOGO_MOTOS.specter;
  const motoActual = bonosSst.pinturaNeon
    ? { ...motoBase, colorPrimario: '#A3E635', colorSecundario: '#2DD4BF' }
    : motoBase;
  const emisora = EMISORAS_RADIO.find((e) => e.id === emisoraId) ?? EMISORAS_RADIO[0];

  const barrasGarage = [
    { etiqueta: 'Velocidad Punta', valor: motoBase.stats.velocidad, color: '#A3E635' },
    { etiqueta: 'Agilidad Lateral', valor: motoBase.stats.agilidad, color: '#22D3EE' },
    { etiqueta: 'Blindaje Estructural', valor: motoBase.stats.blindaje, color: '#22C55E' },
    {
      etiqueta: 'Recarga Turbo',
      valor: Math.min(100, motoBase.stats.recargaTurbo + (bonosSst.nitroPlus ? 12 : 0)),
      color: '#E879F9',
    },
  ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topBar, { width: anchoMax }]}>
          <View style={styles.chip}>
            <Cpu size={13} color="#A3E635" />
            <Text style={styles.chipTexto}>CYBER-GARAGE · MODO INFINITO V3</Text>
          </View>

          <Pressable
            onPress={onAlternarRadio}
            style={[styles.radioChip, { borderColor: `${emisora.color}66` }]}
            accessibilityRole="button"
            accessibilityLabel="Cambiar emisora Cyber-Radio"
          >
            <Radio size={13} color={emisora.color} />
            <Text style={[styles.radioTexto, { color: emisora.color }]}>
              {emisora.nombre}
            </Text>
          </Pressable>
        </View>

        <View style={{ width: anchoMax, marginBottom: 12 }}>
          <Text style={styles.titulo}>F5 GHOST 3D</Text>
          <Text style={styles.subtitulo}>
            PUENTE METROPOLITANO · 4 FASES PROGRESIVAS · CERO LÁSERES
          </Text>
        </View>

        {/* Escaparate 3D de la moto seleccionada */}
        <View style={[styles.preview, { width: anchoMax }]}>
          <PistaNeon
            ancho={anchoMax}
            alto={192}
            distancia={38}
            tiempo={3.2}
            velocidad={motoActual.velocidadMax}
            bpmRadio={emisora.bpm}
          />
          <View style={styles.previewMoto}>
            <MotoGhost
              ancho={114}
              alto={100}
              escala={0.96}
              colorPrimario={motoActual.colorPrimario}
              colorSecundario={motoActual.colorSecundario}
              rpm={0.82}
            />
          </View>
          <View style={styles.previewBadge}>
            <Text style={[styles.previewTexto, { color: motoActual.colorPrimario }]}>
              {motoActual.nombre.toUpperCase()} · {Math.round(motoActual.velocidadMax * 7.2)} KM/H
            </Text>
          </View>
        </View>

        {/* Badge discreto de bono activo por cultura preventiva SST */}
        <View
          style={[
            styles.badgeSst,
            {
              width: anchoMax,
              borderColor:
                bonosSst.creditos > 0 ? 'rgba(163, 230, 53, 0.5)' : 'rgba(136, 181, 154, 0.25)',
            },
          ]}
        >
          <Shield size={15} color={bonosSst.creditos > 0 ? '#A3E635' : '#6B8E7A'} />
          <View style={{ flex: 1 }}>
            <Text style={styles.badgeSstTitulo}>
              Bono Cultura SST · {bonosSst.creditos} Créditos Overdrive
            </Text>
            <Text style={styles.badgeSstDetalle}>
              {bonosSst.creditos === 0
                ? 'Completa inspecciones, mitiga riesgos GTC-45 o sube Res. 0312 para activar sobrecargas.'
                : [
                    bonosSst.pinturaNeon ? 'Librea Matrix Neón' : null,
                    bonosSst.nitroPlus ? 'Sobrecarga Nitro+' : null,
                    bonosSst.escudosIniciales > 0
                      ? `Escudo Inicial x${motoId === 'titan' ? 2 : 1}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Acumulando telemetría para el primer desbloqueo (30 cr).'}
            </Text>
          </View>
        </View>

        {/* Tarjeta Cyber-Garage con comparativa visual de estadísticas */}
        <View style={[styles.tarjeta, { width: anchoMax }]}>
          <View style={styles.filaEntre}>
            <Text style={styles.tarjetaTitulo}>SELECCIÓN DE CHASIS & TELEMETRÍA</Text>
            <Gauge size={14} color={motoActual.colorPrimario} />
          </View>

          <View style={styles.motosFila}>
            {LISTA_MOTOS.map((m) => {
              const activa = m.id === motoId;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => onSeleccionarMoto(m.id)}
                  style={[
                    styles.motoCard,
                    {
                      borderColor: activa ? m.colorPrimario : 'rgba(136, 181, 154, 0.22)',
                      backgroundColor: activa ? `${m.colorPrimario}16` : '#050C09',
                    },
                  ]}
                >
                  <View style={[styles.motoDot, { backgroundColor: m.colorPrimario }]} />
                  <Text style={styles.motoNombre} numberOfLines={1}>
                    {m.nombre}
                  </Text>
                  <Text style={styles.motoSub}>{m.vidaMaxima} HP</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.motoRol}>{motoActual.rol}</Text>

          <View style={{ gap: 8, marginTop: 2 }}>
            {barrasGarage.map((stat) => (
              <View key={stat.etiqueta} style={{ gap: 4 }}>
                <View style={styles.filaEntre}>
                  <Text style={styles.statEtiqueta}>{stat.etiqueta}</Text>
                  <Text style={[styles.statValor, { color: stat.color }]}>{stat.valor}/100</Text>
                </View>
                <BarraSegmentadaHud
                  porcentaje={stat.valor}
                  color={stat.color}
                  segmentos={14}
                  alto={6}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Briefing de Progresión en 4 Fases + Recuperador Vital */}
        <View style={[styles.tarjeta, { width: anchoMax }]}>
          <Text style={styles.tarjetaTitulo}>PROTOCOLO DE TRÁFICO & NÚCLEO VITAL</Text>
          <View style={styles.fasesGrid}>
            {LISTA_FASES.map((f) => (
              <View key={f.numero} style={[styles.faseBox, { borderColor: `${f.color}44` }]}>
                <Text style={[styles.faseCodigo, { color: f.color }]}>{f.codigo}</Text>
                <Text style={styles.faseNombre}>{f.nombre}</Text>
              </View>
            ))}
          </View>

          <View style={styles.itemVitalFila}>
            <Heart size={16} color="#22C55E" fill="#22C55E" />
            <Text style={styles.itemVitalTexto}>
              <Text style={{ color: '#A3E635', fontWeight: '800' }}>Núcleo Recuperador: </Text>
              restaura +30 % de integridad (o +1 escudo si estás al 100 %). Aparece más seguido bajo 65 % de vida.
            </Text>
          </View>
          <View style={styles.itemVitalFila}>
            <Flame size={16} color="#E879F9" />
            <Text style={styles.itemVitalTexto}>
              <Text style={{ color: '#F0ABFC', fontWeight: '800' }}>Drones Interceptores: </Text>
              observa sus luces direccionales ámbar 0.8 s antes de cambiar de carril y encadena Near-Miss (x2..x5).
            </Text>
          </View>
        </View>

        {/* Récord y Puntos SST */}
        <View style={[styles.recordFila, { width: anchoMax }]}>
          <View style={styles.recordCaja}>
            <Trophy size={17} color="#F59E0B" />
            <Text style={styles.recordValor}>
              {record == null ? '—' : formatearEntero(record)}
            </Text>
            <Text style={styles.recordEtiqueta}>MEJOR MARCA</Text>
          </View>
          <View style={styles.recordCaja}>
            <Zap size={17} color="#22D3EE" />
            <Text style={styles.recordValor}>{formatearEntero(puntosAcumulados)}</Text>
            <Text style={styles.recordEtiqueta}>PUNTOS SST</Text>
          </View>
        </View>

        {/* Ranking Top 5 */}
        <View style={[styles.tarjeta, { width: anchoMax }]}>
          <View style={styles.filaEntre}>
            <Text style={styles.tarjetaTitulo}>RANKING TOP 5 · PILOTOS</Text>
            <Trophy size={14} color="#F59E0B" />
          </View>
          {ranking.length === 0 ? (
            <Text style={styles.sinRankingTexto}>
              Sin registros aún. Inicia la carrera para marcar el primer récord en el puente metropolitano.
            </Text>
          ) : (
            ranking.map((item, idx) => (
              <View
                key={item.id}
                style={[styles.rankingFila, idx < ranking.length - 1 && styles.rankingBorde]}
              >
                <View style={styles.rankingIzq}>
                  <Text
                    style={[
                      styles.rankingPos,
                      {
                        color:
                          idx === 0
                            ? '#F59E0B'
                            : idx === 1
                              ? '#E2E8F0'
                              : idx === 2
                                ? '#FB923C'
                                : '#22D3EE',
                      },
                    ]}
                  >
                    #{idx + 1}
                  </Text>
                  <View>
                    <Text style={styles.rankingPts}>{formatearEntero(item.puntos)} pts</Text>
                    <Text style={styles.rankingDetalle}>
                      {formatearEntero(item.distancia)} m · F{item.fase ?? 1}
                      {item.moto ? ` · ${item.moto}` : ''}
                    </Text>
                  </View>
                </View>
                <Text style={styles.rankingFecha}>{item.fecha}</Text>
              </View>
            ))
          )}
        </View>

        <Pressable
          onPress={onIniciar}
          accessibilityRole="button"
          accessibilityLabel="Desplegar moto al puente"
          style={({ pressed }) => [
            styles.botonContenedor,
            { width: anchoMax },
            pressed && styles.botonPresionado,
          ]}
        >
          <LinearGradient
            colors={['#BEF264', '#22C55E', '#22D3EE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.boton}
          >
            <Play size={20} color="#041008" fill="#041008" />
            <Text style={styles.botonTexto}>DESPLEGAR AL PUENTE</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040906' },
  contenido: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 36, alignItems: 'center' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.38)',
    backgroundColor: 'rgba(11, 27, 18, 0.85)',
  },
  chipTexto: { color: '#BEF264', fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  radioChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
    backgroundColor: '#07120C',
  },
  radioTexto: { fontSize: 9.5, fontWeight: '800' },
  titulo: { color: '#F8FAFC', fontSize: 30, fontWeight: '900', letterSpacing: 0.8 },
  subtitulo: {
    color: '#2DD4BF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 2,
  },
  preview: {
    height: 192,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.38)',
    marginBottom: 12,
  },
  previewMoto: { position: 'absolute', left: 0, right: 0, bottom: 8, alignItems: 'center' },
  previewBadge: {
    position: 'absolute',
    top: 10,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(4, 10, 7, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.38)',
  },
  previewTexto: { fontSize: 9.5, fontWeight: '900', letterSpacing: 0.5, fontFamily: 'monospace' },
  badgeSst: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: '#09160F',
    marginBottom: 12,
  },
  badgeSstTitulo: { color: '#ECFCCB', fontSize: 11.5, fontWeight: '900' },
  badgeSstDetalle: { color: '#9EC5B0', fontSize: 10.5, lineHeight: 15, marginTop: 1 },
  tarjeta: {
    backgroundColor: '#09160F',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.25)',
    gap: 10,
    marginBottom: 12,
  },
  filaEntre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tarjetaTitulo: { color: '#2DD4BF', fontSize: 10, fontWeight: '900', letterSpacing: 0.9 },
  motosFila: { flexDirection: 'row', gap: 8 },
  motoCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1.2,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 3,
  },
  motoDot: { width: 9, height: 9, borderRadius: 5 },
  motoNombre: { color: '#F8FAFC', fontSize: 11.5, fontWeight: '800' },
  motoSub: { color: '#88B59A', fontSize: 9.5, fontFamily: 'monospace' },
  motoRol: { color: '#CCE8DC', fontSize: 11, textAlign: 'center' },
  statEtiqueta: { color: '#A7C4B5', fontSize: 10.5, fontWeight: '700' },
  statValor: { fontSize: 10.5, fontWeight: '900', fontFamily: 'monospace' },
  fasesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  faseBox: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#050C08',
    borderRadius: 10,
    padding: 9,
    borderWidth: 1,
    gap: 2,
  },
  faseCodigo: { fontSize: 9, fontWeight: '900', fontFamily: 'monospace' },
  faseNombre: { color: '#E2F1E8', fontSize: 11, fontWeight: '700' },
  itemVitalFila: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  itemVitalTexto: { flex: 1, color: '#9EC5B0', fontSize: 11, lineHeight: 15 },
  recordFila: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  recordCaja: {
    flex: 1,
    backgroundColor: '#09160F',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.24)',
    gap: 3,
  },
  recordValor: { color: '#F8FAFC', fontSize: 19, fontWeight: '900', fontFamily: 'monospace' },
  recordEtiqueta: { color: '#88B59A', fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  sinRankingTexto: { color: '#88B59A', fontSize: 11.5, lineHeight: 16 },
  rankingFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  rankingBorde: { borderBottomWidth: 1, borderBottomColor: 'rgba(34, 197, 94, 0.14)' },
  rankingIzq: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rankingPos: { fontSize: 14, fontWeight: '900', width: 26, fontFamily: 'monospace' },
  rankingPts: { color: '#F8FAFC', fontSize: 13.5, fontWeight: '800' },
  rankingDetalle: { color: '#88B59A', fontSize: 10.5 },
  rankingFecha: { color: '#6B8E7A', fontSize: 10.5 },
  botonContenedor: { borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#D9F99D' },
  botonPresionado: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
  },
  botonTexto: { color: '#041008', fontSize: 14, fontWeight: '900', letterSpacing: 0.7 },
});
