'use client';

import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, type Href } from 'expo-router';
import { ArrowLeft, CheckCircle2, CircleSlash, ClipboardCheck, XCircle } from 'lucide-react-native';
import { useCumplimientoPhva, usePermisos, useSstStore } from '@/stores/useSstStore';
import { formatearEntero, formatearPorcentaje } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud, IndicadorRadialHud } from '@/components/ui/BarraSegmentadaHud';
import type { EstadoEstandar, FasePhva } from '@/types/sst';

type FiltroPhva = 'todos' | 'pendientes' | FasePhva;

export default function PhvaScreen() {
  const { ligero, medio, exito, advertencia } = useHaptics();

  const estado = useSstStore((s) => s.estado);
  const despachar = useSstStore((s) => s.despachar);
  const permisos = usePermisos();
  const phva = useCumplimientoPhva();

  const [filtro, setFiltro] = useState<FiltroPhva>('todos');

  const cambiarEstadoEstandar = (estandarId: string, nuevoEstado: EstadoEstandar) => {
    if (!permisos.editarEstandares) {
      advertencia();
      Alert.alert('Modo solo lectura', 'Activa el rol Coordinador para calificar estándares.');
      return;
    }
    const ev = estado.evaluaciones.find(
      (e) => e.empresaId === estado.empresaActivaId && e.estandarId === estandarId
    );
    if (ev) {
      despachar({ tipo: 'marcarEstandar', evaluacionId: ev.id, estado: nuevoEstado });
      if (nuevoEstado === 'cumple') exito();
      else if (nuevoEstado === 'no-cumple') advertencia();
      else medio();
    }
  };

  const estandaresFiltrados = useMemo(() => {
    return estado.estandares.filter((est) => {
      if (filtro === 'todos') return true;
      if (filtro === 'pendientes') {
        const ev = estado.evaluaciones.find(
          (e) => e.empresaId === estado.empresaActivaId && e.estandarId === est.id
        );
        return ev?.estado === 'no-cumple';
      }
      return est.fase === filtro;
    });
  }, [estado.estandares, estado.evaluaciones, estado.empresaActivaId, filtro]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              ligero();
              router.back();
            }}
            activeOpacity={0.8}
          >
            <ArrowLeft size={20} color="#A3E635" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerContext}>N-05 · RESOLUCIÓN 0312 DE 2019</Text>
            <Text style={styles.title}>Autoevaluación PHVA</Text>
          </View>
          <TouchableOpacity
            style={styles.reportBtn}
            onPress={() => {
              medio();
              router.push('/informe' as Href);
            }}
            activeOpacity={0.85}
          >
            <ClipboardCheck size={15} color="#050B07" />
            <Text style={styles.reportBtnText}>Acta</Text>
          </TouchableOpacity>
        </View>

        {/* Card Puntaje Global Ponderado */}
        <View style={styles.card}>
          <View style={styles.scoreRow}>
            <IndicadorRadialHud
              porcentaje={phva.puntaje}
              color={phva.semaforo.hex}
              tamano={88}
              subtitulo="GLOBAL"
            />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>Puntaje Oficial</Text>
                <View style={[styles.semaforoTag, { backgroundColor: phva.semaforo.hex }]}>
                  <Text style={styles.semaforoTagText}>{phva.semaforo.etiqueta}</Text>
                </View>
              </View>
              <Text style={styles.metaText}>
                {phva.cumple} Cumplen · {phva.noCumple} No cumplen · {phva.noAplica} N/A
              </Text>
              <Text style={styles.metaSubText}>
                Peso aplicable: {formatearEntero(phva.pesoAplicable)} pts · Obtenido:{' '}
                {phva.puntaje === null ? '—' : formatearPorcentaje(phva.puntaje)}
              </Text>
              <BarraSegmentadaHud
                porcentaje={phva.puntaje ?? 0}
                color={phva.semaforo.hex}
                segmentos={14}
                alto={7}
              />
            </View>
          </View>
        </View>

        {/* Fases PHVA Oficiales (25% / 60% / 5% / 10%) */}
        <Text style={styles.sectionTitle}>Ciclo PHVA (Ponderación Oficial)</Text>
        <View style={styles.fasesGrid}>
          {phva.porFase.map((f) => {
            const pct = f.puntaje ?? 0;
            const hexFase = pct >= 85 ? '#22C55E' : pct >= 60 ? '#F59E0B' : '#EF4444';
            const activo = filtro === f.fase;
            return (
              <TouchableOpacity
                key={f.fase}
                style={[styles.faseCard, activo && { borderColor: '#A3E635' }]}
                onPress={() => {
                  ligero();
                  setFiltro(activo ? 'todos' : f.fase);
                }}
                activeOpacity={0.85}
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.faseNombre}>{f.nombre}</Text>
                  <Text style={styles.fasePeso}>Peso {f.pesoReferencia}%</Text>
                </View>
                <Text style={[styles.fasePuntaje, { color: hexFase }]}>
                  {f.puntaje === null ? 'N/A' : `${Math.round(f.puntaje)}%`}
                </Text>
                <BarraSegmentadaHud porcentaje={pct} color={hexFase} segmentos={8} alto={5} />
                <Text style={styles.faseMeta}>
                  {f.cumplidos}/{f.estandares} estándares ({f.pesoAplicable} pts)
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Filtros rápidos */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtrosFila}>
          {(
            [
              { id: 'todos', label: `Todos (${estado.estandares.length})` },
              { id: 'pendientes', label: `Brechas (${phva.noCumple})` },
              { id: 'planear', label: 'Planear' },
              { id: 'hacer', label: 'Hacer' },
              { id: 'verificar', label: 'Verificar' },
              { id: 'actuar', label: 'Actuar' },
            ] as const
          ).map((chip) => {
            const sel = filtro === chip.id;
            return (
              <TouchableOpacity
                key={chip.id}
                style={[styles.filtroChip, sel && styles.filtroChipActivo]}
                onPress={() => {
                  ligero();
                  setFiltro(chip.id);
                }}
              >
                <Text style={[styles.filtroTexto, sel && styles.filtroTextoActivo]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Lista de Estándares Mínimos */}
        <View style={styles.estandaresList}>
          {estandaresFiltrados.map((est) => {
            const ev = estado.evaluaciones.find(
              (e) => e.empresaId === estado.empresaActivaId && e.estandarId === est.id
            );
            const estEstado: EstadoEstandar = ev?.estado ?? 'no-aplica';

            return (
              <View key={est.id} style={styles.estandarItem}>
                <View style={styles.rowBetween}>
                  <View style={styles.codigoBadge}>
                    <Text style={styles.codigoText}>
                      {est.codigo} · {est.fase.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.pesoText}>{est.peso} pts</Text>
                </View>

                <Text style={styles.estandarNombre}>{est.nombre}</Text>
                <Text style={styles.estandarDesc}>{est.descripcion}</Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, estEstado === 'cumple' && styles.btnCumpleActive]}
                    onPress={() => cambiarEstadoEstandar(est.id, 'cumple')}
                  >
                    <CheckCircle2 size={14} color={estEstado === 'cumple' ? '#22C55E' : '#88B59A'} />
                    <Text style={[styles.actionText, estEstado === 'cumple' && styles.textCumpleActive]}>
                      Cumple
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, estEstado === 'no-cumple' && styles.btnNoCumpleActive]}
                    onPress={() => cambiarEstadoEstandar(est.id, 'no-cumple')}
                  >
                    <XCircle size={14} color={estEstado === 'no-cumple' ? '#EF4444' : '#88B59A'} />
                    <Text style={[styles.actionText, estEstado === 'no-cumple' && styles.textNoCumpleActive]}>
                      No cumple
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, estEstado === 'no-aplica' && styles.btnNoAplicaActive]}
                    onPress={() => cambiarEstadoEstandar(est.id, 'no-aplica')}
                  >
                    <CircleSlash size={14} color={estEstado === 'no-aplica' ? '#38BDF8' : '#88B59A'} />
                    <Text style={[styles.actionText, estEstado === 'no-aplica' && styles.textNoAplicaActive]}>
                      No aplica
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    backgroundColor: '#0F1E14',
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  headerContext: { color: '#2DD4BF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.6 },
  title: { color: '#F2FFF7', fontSize: 20, fontWeight: '800' },
  reportBtn: {
    backgroundColor: '#A3E635',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  reportBtnText: { color: '#050B07', fontSize: 12, fontWeight: '900' },
  card: {
    backgroundColor: '#0D1B13',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  semaforoTag: { paddingHorizontal: 9, paddingVertical: 3.5, borderRadius: 999 },
  semaforoTagText: { color: '#050B07', fontSize: 10, fontWeight: '900' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  metaText: { color: '#CCE8DC', fontSize: 11, fontWeight: '600' },
  metaSubText: { color: '#88B59A', fontSize: 10 },
  sectionTitle: {
    color: '#F2FFF7',
    fontSize: 12.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  fasesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  faseCard: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: '#0D1B13',
    borderRadius: 13,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 6,
  },
  faseNombre: { color: '#2DD4BF', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  fasePeso: { color: '#88B59A', fontSize: 9.5, fontWeight: '700' },
  fasePuntaje: { fontSize: 21, fontWeight: '900', fontFamily: 'monospace' },
  faseMeta: { color: '#88B59A', fontSize: 10 },
  filtrosFila: { gap: 7 },
  filtroChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#0D1B13',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  filtroChipActivo: {
    borderColor: '#A3E635',
    backgroundColor: 'rgba(163, 230, 53, 0.16)',
  },
  filtroTexto: { color: '#88B59A', fontSize: 11, fontWeight: '700' },
  filtroTextoActivo: { color: '#ECFCCB', fontWeight: '800' },
  estandaresList: { gap: 10 },
  estandarItem: {
    backgroundColor: '#0D1B13',
    borderRadius: 13,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  codigoBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  codigoText: { color: '#A3E635', fontSize: 10.5, fontWeight: '800', fontFamily: 'monospace' },
  pesoText: { color: '#F59E0B', fontSize: 11, fontWeight: '800', fontFamily: 'monospace' },
  estandarNombre: { color: '#F2FFF7', fontSize: 14, fontWeight: '700' },
  estandarDesc: { color: '#88B59A', fontSize: 11.5, lineHeight: 16 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  btnCumpleActive: { backgroundColor: 'rgba(34, 197, 94, 0.18)', borderColor: '#22C55E' },
  btnNoCumpleActive: { backgroundColor: 'rgba(239, 68, 68, 0.18)', borderColor: '#EF4444' },
  btnNoAplicaActive: { backgroundColor: 'rgba(56, 189, 248, 0.18)', borderColor: '#38BDF8' },
  actionText: { color: '#88B59A', fontSize: 11, fontWeight: '700' },
  textCumpleActive: { color: '#22C55E', fontWeight: '800' },
  textNoCumpleActive: { color: '#EF4444', fontWeight: '800' },
  textNoAplicaActive: { color: '#38BDF8', fontWeight: '800' },
});
