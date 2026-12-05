'use client';

import React, { useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, CheckCircle2, QrCode, Share2, XCircle } from 'lucide-react-native';
import { useCumplimientoPhva, useEmpresaActiva, useSstStore } from '@/stores/useSstStore';
import {
  colorHexNivelRiesgo,
  peligrosDeEmpresa,
  planControles,
  valorarPeligros,
} from '@/utils/calculos';
import { formatearEntero, formatearFecha, formatearPorcentaje } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import { SyncBridgeModal } from '@/components/sync/SyncBridgeModal';
import type { Estandar } from '@/types/sst';

export default function InformeScreen() {
  const { ligero, medio, exito } = useHaptics();
  const [syncVisible, setSyncVisible] = useState(false);

  const estado = useSstStore((s) => s.estado);
  const empresa = useEmpresaActiva();
  const phva = useCumplimientoPhva();
  const semaforo = phva.semaforo;

  const grupos = useMemo(() => {
    const evMap = new Map<string, string>(
      estado.evaluaciones
        .filter((e) => e.empresaId === estado.empresaActivaId)
        .map((e) => [e.estandarId, e.estado])
    );
    const cumple: Estandar[] = [];
    const noCumple: Estandar[] = [];
    for (const est of estado.estandares) {
      const st = evMap.get(est.id) ?? 'no-aplica';
      if (st === 'cumple') cumple.push(est);
      else if (st === 'no-cumple') noCumple.push(est);
    }
    return { cumple, noCumple };
  }, [estado.evaluaciones, estado.estandares, estado.empresaActivaId]);

  const topRiesgos = useMemo(
    () =>
      valorarPeligros(estado, peligrosDeEmpresa(estado, estado.empresaActivaId))
        .sort((a, b) => b.nr - a.nr)
        .slice(0, 3),
    [estado]
  );

  const compartirInforme = async () => {
    const lineas = [
      `INFORME EJECUTIVO SG-SST · ${empresa?.nombre ?? '—'} (NIT ${empresa?.nit ?? '—'})`,
      `Fecha: ${formatearFecha()}`,
      `Res. 0312/2019: ${phva.puntaje === null ? 'No evaluable' : formatearPorcentaje(phva.puntaje)} · ${semaforo.etiqueta}`,
      ...phva.porFase.map(
        (f) => `  - ${f.nombre} (${f.pesoReferencia}%): ${f.puntaje === null ? 'N/A' : `${Math.round(f.puntaje)}%`}`
      ),
      `Estándares: ${grupos.cumple.length} cumplen · ${grupos.noCumple.length} no cumplen`,
      'Top riesgos GTC-45:',
      ...topRiesgos.map((v) => `  - [Nivel ${v.nivelId} · NR ${v.nr}] ${v.peligro.descripcion}`),
    ];
    try {
      await Share.share({ title: 'Informe Ejecutivo SISGESST', message: lineas.join('\n') });
      exito();
    } catch {
      ligero();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => { ligero(); router.back(); }} activeOpacity={0.8}>
            <ArrowLeft size={20} color="#A3E635" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerContext}>INFORME EJECUTIVO · RES. 0312</Text>
            <Text style={styles.title}>Listo para auditoría</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{formatearFecha()}</Text>
          </View>
        </View>

        <View style={styles.acciones}>
          <TouchableOpacity style={[styles.accion, styles.accionPrimaria]} onPress={compartirInforme} activeOpacity={0.85}>
            <Share2 size={15} color="#050B07" />
            <Text style={styles.accionPrimariaTxt}>Compartir informe</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accion} onPress={() => { medio(); setSyncVisible(true); }} activeOpacity={0.85}>
            <QrCode size={15} color="#A3E635" />
            <Text style={styles.accionTxt}>Sync QR</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{empresa?.nombre ?? '—'}</Text>
          <View style={styles.gridMeta}>
            <Meta etiqueta="NIT" valor={empresa?.nit} />
            <Meta etiqueta="Ciudad" valor={empresa?.ciudad} />
            <Meta etiqueta="Sector" valor={empresa?.sector} />
            <Meta etiqueta="Trabajadores" valor={String(empresa?.trabajadores ?? '—')} />
          </View>
          <Text style={styles.respText}>Responsable SST: {empresa?.responsableSst}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Puntaje oficial y dictamen</Text>
            <View style={[styles.semaforoTag, { backgroundColor: semaforo.hex }]}>
              <Text style={styles.semaforoTagText}>{semaforo.etiqueta}</Text>
            </View>
          </View>
          <Text style={styles.scoreText}>{phva.puntaje === null ? 'No evaluable' : formatearPorcentaje(phva.puntaje)}</Text>
          <Text style={styles.descText}>{semaforo.descripcion}</Text>
          <BarraSegmentadaHud porcentaje={phva.puntaje ?? 0} color={semaforo.hex} segmentos={16} alto={7} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Desglose por ciclo PHVA</Text>
          {phva.porFase.map((f) => {
            const pct = f.puntaje ?? 0;
            const hex = pct >= 85 ? '#22C55E' : pct >= 60 ? '#F59E0B' : '#EF4444';
            return (
              <View key={f.fase} style={{ gap: 5 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.faseNombre}>{f.nombre} · peso {f.pesoReferencia}%</Text>
                  <Text style={[styles.faseValor, { color: hex }]}>{f.puntaje === null ? 'N/A' : `${Math.round(pct)}%`}</Text>
                </View>
                <BarraSegmentadaHud porcentaje={pct} color={hex} segmentos={14} alto={6} />
                <Text style={styles.descText}>{f.cumplidos}/{f.estandares} estándares cumplidos</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top riesgos críticos GTC-45 y controles</Text>
          {topRiesgos.length === 0 && <Text style={styles.descText}>Sin peligros valorados.</Text>}
          {topRiesgos.map((v) => {
            const hex = colorHexNivelRiesgo(v.nivelId);
            const controles = planControles('I', v.peligro.categoria);
            return (
              <View key={v.peligro.id} style={[styles.riesgo, { borderLeftColor: hex }]}>
                <View style={styles.rowBetween}>
                  <Text style={styles.riesgoTitulo}>{v.peligro.descripcion}</Text>
                  <Text style={[styles.faseValor, { color: hex }]}>Nivel {v.nivelId}</Text>
                </View>
                <Text style={styles.descText}>
                  ND {v.peligro.nd} × NE {v.peligro.ne} × NC {v.peligro.nc} → NR {formatearEntero(v.nr)}
                </Text>
                {controles.map((c) => (
                  <Text key={c.tipo} style={styles.control}>
                    <Text style={{ color: '#A3E635', fontWeight: '800' }}>{c.nombre}: </Text>
                    {c.medida}
                  </Text>
                ))}
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: '#22C55E' }]}>Cumplidos ({grupos.cumple.length})</Text>
            <CheckCircle2 size={18} color="#22C55E" />
          </View>
          {grupos.cumple.map((e) => (
            <View key={e.id} style={styles.estItem}>
              <Text style={styles.estCod}>{e.codigo}</Text>
              <Text style={styles.estNom}>{e.nombre}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: '#EF4444' }]}>No cumplidos ({grupos.noCumple.length})</Text>
            <XCircle size={18} color="#EF4444" />
          </View>
          {grupos.noCumple.map((e) => (
            <View key={e.id} style={styles.estItem}>
              <Text style={[styles.estCod, { color: '#EF4444' }]}>{e.codigo}</Text>
              <Text style={styles.estNom}>{e.nombre}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <SyncBridgeModal visible={syncVisible} onCerrar={() => setSyncVisible(false)} />
    </SafeAreaView>
  );
}

function Meta({ etiqueta, valor }: { etiqueta: string; valor?: string }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLab}>{etiqueta}</Text>
      <Text style={styles.metaVal}>{valor ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { backgroundColor: '#0F1E14', padding: 10, borderRadius: 11, borderWidth: 1, borderColor: '#1E3A2A' },
  headerContext: { color: '#2DD4BF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.6 },
  title: { color: '#F2FFF7', fontSize: 20, fontWeight: '800' },
  badge: { backgroundColor: '#22C55E20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#22C55E' },
  badgeText: { color: '#22C55E', fontSize: 11, fontWeight: '600' },
  acciones: { flexDirection: 'row', gap: 10 },
  accion: { flex: 1, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', paddingVertical: 11, borderRadius: 11, borderWidth: 1, borderColor: '#A3E63566', backgroundColor: '#0B1710' },
  accionPrimaria: { backgroundColor: '#A3E635', borderColor: '#A3E635' },
  accionPrimariaTxt: { color: '#050B07', fontSize: 12.5, fontWeight: '900' },
  accionTxt: { color: '#ECFCCB', fontSize: 12.5, fontWeight: '800' },
  card: { backgroundColor: '#0F1E14', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E3A2A', gap: 10 },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '700' },
  gridMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metaItem: { minWidth: '45%' },
  metaLab: { color: '#88B59A', fontSize: 10, textTransform: 'uppercase' },
  metaVal: { color: '#F2FFF7', fontSize: 12, fontWeight: '600' },
  respText: { color: '#2DD4BF', fontSize: 11, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  semaforoTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  semaforoTagText: { color: '#050B07', fontSize: 11, fontWeight: '800' },
  scoreText: { color: '#F2FFF7', fontSize: 32, fontWeight: '800', fontFamily: 'monospace' },
  descText: { color: '#88B59A', fontSize: 11 },
  faseNombre: { color: '#E2F1E8', fontSize: 12.5, fontWeight: '700' },
  faseValor: { fontSize: 13, fontWeight: '900', fontFamily: 'monospace' },
  riesgo: { backgroundColor: '#060E09', borderRadius: 10, padding: 11, borderLeftWidth: 3.5, gap: 5 },
  riesgoTitulo: { flex: 1, color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  control: { color: '#CCE8DC', fontSize: 11, lineHeight: 15 },
  estItem: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#050B07', padding: 8, borderRadius: 6 },
  estCod: { color: '#22C55E', fontSize: 10, fontWeight: '700', fontFamily: 'monospace' },
  estNom: { color: '#F2FFF7', fontSize: 12, flex: 1 },
});
