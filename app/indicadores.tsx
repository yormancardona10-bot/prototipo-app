'use client';

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSstStore } from '@/stores/useSstStore';
import { calcularIndicadores, registrosDeEmpresa } from '@/utils/calculos';
import { FACTOR_INDICADORES } from '@/constants/normativa';
import { formatearEntero, formatearNumero, formatearPorcentaje } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import { EncabezadoMatrix, TarjetaHairlineMatrix } from '@/components/ui/ComponentesMatrixUi';

export default function IndicadoresScreen() {
  const { medio } = useHaptics();
  const estado = useSstStore((s) => s.estado);
  const [periodo, setPeriodo] = useState<'12' | '6' | 'anual'>('12');

  const todosRegistros = useMemo(
    () => registrosDeEmpresa(estado, estado.empresaActivaId),
    [estado]
  );

  const registrosFiltrados = useMemo(() => {
    if (periodo === '6') return todosRegistros.slice(-6);
    if (periodo === 'anual') {
      const anioMax = todosRegistros[todosRegistros.length - 1]?.anio;
      return anioMax ? todosRegistros.filter((r) => r.anio === anioMax) : todosRegistros;
    }
    return todosRegistros.slice(-12);
  }, [todosRegistros, periodo]);

  const indicadores = useMemo(
    () => calcularIndicadores(registrosFiltrados),
    [registrosFiltrados]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <EncabezadoMatrix
          contexto="N-07 · INDICADORES DE PROCESO Y RESULTADO"
          titulo="Evidencia SST"
          derecha={
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{registrosFiltrados.length} meses</Text>
            </View>
          }
        />

        <View style={styles.periodoRow}>
          {(
            [
              { id: '12', label: 'Últimos 12m' },
              { id: '6', label: 'Últimos 6m' },
              { id: 'anual', label: 'Año activo' },
            ] as const
          ).map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.periodoChip, periodo === p.id && styles.periodoChipActive]}
              onPress={() => {
                setPeriodo(p.id);
                medio();
              }}
            >
              <Text style={[styles.periodoText, periodo === p.id && styles.periodoTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ gap: 10 }}>
          <TarjetaHairlineMatrix colorAcento="#22C55E">
            <Text style={styles.kpiLabel}>Índice de Frecuencia (IF)</Text>
            <Text style={styles.kpiValue}>
              {indicadores.actual.frecuencia !== null
                ? formatearNumero(indicadores.actual.frecuencia, 2)
                : '—'}
            </Text>
            <BarraSegmentadaHud
              porcentaje={Math.min(100, (indicadores.actual.frecuencia ?? 0) * 5)}
              color="#22C55E"
              segmentos={12}
              alto={5}
            />
            <Text style={styles.kpiSub}>
              Accidentes por cada {formatearEntero(FACTOR_INDICADORES)} HH trabajadas
            </Text>
          </TarjetaHairlineMatrix>

          <TarjetaHairlineMatrix colorAcento="#F59E0B">
            <Text style={styles.kpiLabel}>Índice de Severidad (IS)</Text>
            <Text style={[styles.kpiValue, { color: '#F59E0B' }]}>
              {indicadores.actual.severidad !== null
                ? formatearNumero(indicadores.actual.severidad, 2)
                : '—'}
            </Text>
            <BarraSegmentadaHud
              porcentaje={Math.min(100, (indicadores.actual.severidad ?? 0) * 1.5)}
              color="#F59E0B"
              segmentos={12}
              alto={5}
            />
            <Text style={styles.kpiSub}>
              Días perdidos por cada {formatearEntero(FACTOR_INDICADORES)} HH trabajadas
            </Text>
          </TarjetaHairlineMatrix>

          <TarjetaHairlineMatrix colorAcento="#38BDF8">
            <Text style={styles.kpiLabel}>Ausentismo Laboral (IA)</Text>
            <Text style={[styles.kpiValue, { color: '#38BDF8' }]}>
              {formatearPorcentaje(indicadores.actual.ausentismo)}
            </Text>
            <BarraSegmentadaHud
              porcentaje={Math.min(100, indicadores.actual.ausentismo * 10)}
              color="#38BDF8"
              segmentos={12}
              alto={5}
            />
            <Text style={styles.kpiSub}>Días de ausencia / días programados</Text>
          </TarjetaHairlineMatrix>
        </View>

        <Text style={styles.sectionTitle}>Serie Mensual ({indicadores.serie.length})</Text>
        <View style={{ gap: 9 }}>
          {indicadores.serie.map((s) => (
            <TarjetaHairlineMatrix key={s.mes}>
              <View style={styles.rowBetween}>
                <View style={styles.mesBadge}>
                  <Text style={styles.mesText}>{s.etiqueta.toUpperCase()}</Text>
                </View>
                <Text style={styles.hhText}>{formatearEntero(s.horasHombre)} HH</Text>
              </View>
              <View style={styles.metricsRow}>
                <View style={styles.metricBox}>
                  <Text style={styles.metricVal}>{s.accidentes}</Text>
                  <Text style={styles.metricLab}>Accidentes</Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={[styles.metricVal, { color: '#F59E0B' }]}>{s.diasPerdidos}</Text>
                  <Text style={styles.metricLab}>Días perdidos</Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={[styles.metricVal, { color: '#38BDF8' }]}>{s.diasAusencia}</Text>
                  <Text style={styles.metricLab}>Ausencias</Text>
                </View>
              </View>
            </TarjetaHairlineMatrix>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 14 },
  badge: {
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
  },
  badgeText: { color: '#A3E635', fontSize: 11, fontWeight: '800' },
  periodoRow: { flexDirection: 'row', gap: 8 },
  periodoChip: {
    flex: 1,
    backgroundColor: '#09160F',
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.22)',
  },
  periodoChipActive: { backgroundColor: 'rgba(163, 230, 53, 0.16)', borderColor: '#A3E635' },
  periodoText: { color: '#88B59A', fontSize: 11.5, fontWeight: '700' },
  periodoTextActive: { color: '#ECFCCB', fontWeight: '800' },
  kpiLabel: { color: '#9EC5B0', fontSize: 10.5, textTransform: 'uppercase', fontWeight: '800', letterSpacing: 0.6 },
  kpiValue: { color: '#22C55E', fontSize: 28, fontWeight: '900', fontFamily: 'monospace' },
  kpiSub: { color: '#6B8E7A', fontSize: 10.5 },
  sectionTitle: {
    color: '#F2FFF7',
    fontSize: 12.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mesBadge: { backgroundColor: 'rgba(45, 212, 191, 0.16)', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 6 },
  mesText: { color: '#2DD4BF', fontSize: 10.5, fontWeight: '800', fontFamily: 'monospace' },
  hhText: { color: '#88B59A', fontSize: 11, fontFamily: 'monospace' },
  metricsRow: { flexDirection: 'row', gap: 8 },
  metricBox: {
    flex: 1,
    backgroundColor: '#050B07',
    padding: 9,
    borderRadius: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  metricVal: { color: '#22C55E', fontSize: 16, fontWeight: '900', fontFamily: 'monospace' },
  metricLab: { color: '#88B59A', fontSize: 9.5, marginTop: 2 },
});
