'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { useEmpresaActiva, usePermisos, useSstStore } from '@/stores/useSstStore';
import {
  calcularRiesgo,
  clasificarAceptabilidadGtc45,
  colorHexNivelRiesgo,
  peligrosDeEmpresa,
  planControles,
  simularMitigacionGtc45,
  valorarPeligros,
} from '@/utils/calculos';
import {
  ESCALA_PROBABILIDAD,
  NIVELES_CONSECUENCIA,
  NIVELES_DEFICIENCIA,
  NIVELES_EXPOSICION,
} from '@/constants/normativa';
import { formatearEntero } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import type { CategoriaPeligro, Peligro, TipoControl } from '@/types/sst';

export default function Gtc45Screen() {
  const { ligero, medio, pesado, exito, advertencia } = useHaptics();

  const estado = useSstStore((s) => s.estado);
  const despachar = useSstStore((s) => s.despachar);
  const empresa = useEmpresaActiva();
  const permisos = usePermisos();

  const [nd, setNd] = useState(6);
  const [ne, setNe] = useState(3);
  const [nc, setNc] = useState(25);
  const [categoriaSim, setCategoriaSim] = useState<CategoriaPeligro>('mecanico');
  const [peligroSeleccionadoId, setPeligroSeleccionadoId] = useState<string | null>(null);
  const [controlWhatIf, setControlWhatIf] = useState<TipoControl | null>(null);
  const [soloCriticos, setSoloCriticos] = useState(false);

  const peligros = useMemo(
    () => peligrosDeEmpresa(estado, estado.empresaActivaId),
    [estado]
  );
  const valorados = useMemo(
    () => valorarPeligros(estado, peligros),
    [estado, peligros]
  );

  const valoradosFiltrados = useMemo(
    () => (soloCriticos ? valorados.filter((v) => v.nivelId === 'I' || v.nivelId === 'II') : valorados),
    [valorados, soloCriticos]
  );

  const riesgo = useMemo(() => calcularRiesgo(nd, ne, nc), [nd, ne, nc]);
  const aceptabilidad = useMemo(
    () => clasificarAceptabilidadGtc45(riesgo.nivel.id),
    [riesgo.nivel.id]
  );
  const controles = useMemo(
    () => planControles(riesgo.nivel.id, categoriaSim),
    [riesgo.nivel.id, categoriaSim]
  );
  const whatIf = useMemo(
    () => simularMitigacionGtc45(nd, ne, nc, controlWhatIf),
    [nd, ne, nc, controlWhatIf]
  );

  // Alerta háptica automática cuando el cálculo entra en Nivel I (No Aceptable Crítico)
  const nivelPrevioRef = useRef(riesgo.nivel.id);
  useEffect(() => {
    if (riesgo.nivel.id !== nivelPrevioRef.current) {
      if (riesgo.nivel.id === 'I') {
        pesado();
      } else if (riesgo.nivel.id === 'IV') {
        exito();
      }
      nivelPrevioRef.current = riesgo.nivel.id;
    }
  }, [riesgo.nivel.id, pesado, exito]);

  const cargarPeligro = (p: Peligro) => {
    setNd(p.nd);
    setNe(p.ne);
    setNc(p.nc);
    setCategoriaSim(p.categoria);
    setPeligroSeleccionadoId(p.id);
    setControlWhatIf(null);
    medio();
  };

  const guardarValoracionEnMatriz = () => {
    if (!peligroSeleccionadoId) return;
    if (!permisos.editarEstandares) {
      advertencia();
      Alert.alert('Modo solo lectura', 'Cambia al rol Coordinador para actualizar la matriz GTC-45.');
      return;
    }
    despachar({
      tipo: 'actualizarPeligroGtc45',
      peligroId: peligroSeleccionadoId,
      nd,
      ne,
      nc,
    });
    exito();
    Alert.alert('Matriz actualizada', 'La nueva valoración ND × NE × NC quedó guardada localmente.');
  };

  const hexBase = colorHexNivelRiesgo(riesgo.nivel.id);
  const hexResidual = colorHexNivelRiesgo(whatIf.residual.nivel.id);
  const pctSeveridad = Math.min(100, Math.round((riesgo.nr / 1200) * 100));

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
            <Text style={styles.headerContext}>N-04 · MATRIZ DE RIESGOS</Text>
            <Text style={styles.title}>Laboratorio GTC-45</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {empresa?.nombre ?? '—'}
            </Text>
          </View>
        </View>

        {/* Alerta automática de aceptabilidad en tiempo real */}
        <View
          style={[
            styles.alertaBanner,
            {
              borderColor: `${aceptabilidad.hex}75`,
              backgroundColor: `${aceptabilidad.hex}16`,
            },
          ]}
        >
          {aceptabilidad.alertaCritica ? (
            <AlertTriangle size={20} color={aceptabilidad.hex} />
          ) : (
            <ShieldCheck size={20} color={aceptabilidad.hex} />
          )}
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.alertaTitulo, { color: aceptabilidad.hex }]}>
              {aceptabilidad.etiqueta.toUpperCase()}
            </Text>
            <Text style={styles.alertaDirectriz}>{aceptabilidad.directriz}</Text>
          </View>
        </View>

        {/* Simulador Reactivo NP = ND × NE y NR = NP × NC */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.cardTitle}>Cálculo Reactivo GTC-45</Text>
              <Text style={styles.cardSubtitle}>NP = ND × NE · NR = NP × NC</Text>
            </View>
            {peligroSeleccionadoId && (
              <TouchableOpacity
                style={styles.saveMiniBtn}
                onPress={guardarValoracionEnMatriz}
                activeOpacity={0.85}
              >
                <Save size={13} color="#050B07" />
                <Text style={styles.saveMiniBtnText}>Guardar en Matriz</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.riskDisplay}>
            <View style={[styles.riskLevelBadge, { backgroundColor: hexBase }]}>
              <Text style={styles.riskLevelText}>Nivel {riesgo.nivel.id}</Text>
              <Text style={styles.riskPlazoText}>{riesgo.nivel.plazo}</Text>
            </View>
            <View style={styles.riskMetrics}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>NP</Text>
                <Text style={styles.metricValue}>{riesgo.np}</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>NR</Text>
                <Text style={[styles.metricValue, { color: hexBase }]}>
                  {formatearEntero(riesgo.nr)}
                </Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Prob.</Text>
                <Text style={styles.metricProb}>
                  {ESCALA_PROBABILIDAD[riesgo.probabilidad].etiqueta}
                </Text>
              </View>
            </View>
          </View>

          <BarraSegmentadaHud porcentaje={pctSeveridad} color={hexBase} segmentos={16} alto={7} />

          {/* Selectores ND, NE, NC */}
          <View style={styles.selectorGroup}>
            <Text style={styles.selectorLabel}>ND — Nivel de Deficiencia ({nd})</Text>
            <View style={styles.optionsRow}>
              {NIVELES_DEFICIENCIA.map((item) => (
                <TouchableOpacity
                  key={item.valor}
                  style={[styles.chipOption, nd === item.valor && styles.chipOptionActive]}
                  onPress={() => {
                    setNd(item.valor);
                    ligero();
                  }}
                >
                  <Text style={[styles.chipText, nd === item.valor && styles.chipTextActive]}>
                    {item.etiqueta} ({item.valor})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.selectorGroup}>
            <Text style={styles.selectorLabel}>NE — Nivel de Exposición ({ne})</Text>
            <View style={styles.optionsRow}>
              {NIVELES_EXPOSICION.map((item) => (
                <TouchableOpacity
                  key={item.valor}
                  style={[styles.chipOption, ne === item.valor && styles.chipOptionActive]}
                  onPress={() => {
                    setNe(item.valor);
                    ligero();
                  }}
                >
                  <Text style={[styles.chipText, ne === item.valor && styles.chipTextActive]}>
                    {item.etiqueta} ({item.valor})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.selectorGroup}>
            <Text style={styles.selectorLabel}>NC — Nivel de Consecuencia ({nc})</Text>
            <View style={styles.optionsRow}>
              {NIVELES_CONSECUENCIA.map((item) => (
                <TouchableOpacity
                  key={item.valor}
                  style={[styles.chipOption, nc === item.valor && styles.chipOptionActive]}
                  onPress={() => {
                    setNc(item.valor);
                    ligero();
                  }}
                >
                  <Text style={[styles.chipText, nc === item.valor && styles.chipTextActive]}>
                    {item.etiqueta} ({item.valor})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Jerarquía Completa de 5 Controles + Simulación What-If */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Jerarquía GTC-45 & Simulador What-If</Text>
              <Text style={styles.cardSubtitle}>
                Toca una barrera para proyectar la reducción del Nivel de Riesgo residual
              </Text>
            </View>
            <Sparkles size={16} color="#A3E635" />
          </View>

          {controlWhatIf && (
            <View style={[styles.whatIfBox, { borderColor: hexResidual }]}>
              <CheckCircle2 size={18} color={hexResidual} />
              <View style={{ flex: 1 }}>
                <Text style={styles.whatIfTitle}>
                  Riesgo Residual: NR {formatearEntero(whatIf.residual.nr)} (Nivel{' '}
                  {whatIf.residual.nivel.id})
                </Text>
                <Text style={[styles.whatIfSub, { color: hexResidual }]}>
                  Reducción proyectada del {whatIf.reduccionPct}% frente a NR {formatearEntero(riesgo.nr)}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setControlWhatIf(null)}>
                <Text style={styles.limpiarText}>Quitar</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.controlesList}>
            {controles.map((c) => {
              const activo = controlWhatIf === c.tipo;
              return (
                <TouchableOpacity
                  key={c.tipo}
                  style={[styles.controlItem, activo && styles.controlItemActivo]}
                  onPress={() => {
                    medio();
                    setControlWhatIf(activo ? null : c.tipo);
                  }}
                  activeOpacity={0.85}
                >
                  <View style={styles.rowBetween}>
                    <View style={[styles.controlBadge, activo && styles.controlBadgeActivo]}>
                      <Text style={[styles.controlBadgeText, activo && styles.controlBadgeTextActivo]}>
                        {c.nombre}
                      </Text>
                    </View>
                    <Text style={styles.eficaciaText}>Eficacia ~{c.eficaciaPct}%</Text>
                  </View>
                  <Text style={styles.controlMedida}>{c.medida}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Lista de Peligros de la Empresa */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>
              Peligros de Empresa ({valoradosFiltrados.length})
            </Text>
            <TouchableOpacity
              style={[styles.filterBtn, soloCriticos && styles.filterBtnActive]}
              onPress={() => {
                setSoloCriticos(!soloCriticos);
                ligero();
              }}
            >
              <Text style={[styles.filterBtnText, soloCriticos && styles.filterBtnTextActive]}>
                {soloCriticos ? 'Niveles I–II' : 'Todos'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.peligrosList}>
            {valoradosFiltrados.map((v) => {
              const hex = colorHexNivelRiesgo(v.nivelId);
              const seleccionado = peligroSeleccionadoId === v.peligro.id;
              return (
                <TouchableOpacity
                  key={v.peligro.id}
                  style={[
                    styles.peligroItem,
                    { borderLeftColor: hex },
                    seleccionado && styles.peligroSeleccionado,
                  ]}
                  onPress={() => cargarPeligro(v.peligro)}
                  activeOpacity={0.85}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.peligroDesc}>{v.peligro.descripcion}</Text>
                    <View style={[styles.nivelTag, { backgroundColor: hex }]}>
                      <Text style={styles.nivelTagText}>Nivel {v.nivelId}</Text>
                    </View>
                  </View>
                  <Text style={styles.peligroMeta}>
                    {v.peligro.categoria.toUpperCase()} · ND {v.peligro.nd} × NE {v.peligro.ne} × NC{' '}
                    {v.peligro.nc} → NR {formatearEntero(v.nr)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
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
  headerContext: { color: '#2DD4BF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7 },
  title: { color: '#F2FFF7', fontSize: 20, fontWeight: '800' },
  badge: {
    maxWidth: 130,
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#22C55E',
  },
  badgeText: { color: '#A3E635', fontSize: 10.5, fontWeight: '700' },
  alertaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1.2,
  },
  alertaTitulo: { fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  alertaDirectriz: { color: '#E2F1E8', fontSize: 11.5, lineHeight: 16 },
  card: {
    backgroundColor: '#0D1B13',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 12,
  },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  cardSubtitle: { color: '#88B59A', fontSize: 11, marginTop: 1 },
  saveMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#A3E635',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  saveMiniBtnText: { color: '#050B07', fontSize: 10.5, fontWeight: '900' },
  riskDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    backgroundColor: '#050B07',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  riskLevelBadge: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  riskLevelText: { color: '#050B07', fontSize: 15, fontWeight: '900' },
  riskPlazoText: { color: '#050B07', fontSize: 8.5, fontWeight: '800' },
  riskMetrics: { flexDirection: 'row', gap: 14 },
  metric: { alignItems: 'center' },
  metricLabel: { color: '#88B59A', fontSize: 9, fontWeight: '700', textTransform: 'uppercase' },
  metricValue: { color: '#F2FFF7', fontSize: 19, fontWeight: '900', fontFamily: 'monospace' },
  metricProb: { color: '#2DD4BF', fontSize: 13, fontWeight: '800', marginTop: 3 },
  selectorGroup: { gap: 6 },
  selectorLabel: { color: '#E2F1E8', fontSize: 12, fontWeight: '700' },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chipOption: {
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  chipOptionActive: {
    backgroundColor: 'rgba(163, 230, 53, 0.16)',
    borderColor: '#A3E635',
  },
  chipText: { color: '#88B59A', fontSize: 11, fontWeight: '600' },
  chipTextActive: { color: '#ECFCCB', fontWeight: '800' },
  whatIfBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 11,
    borderWidth: 1.2,
    backgroundColor: '#060E09',
  },
  whatIfTitle: { color: '#F2FFF7', fontSize: 12.5, fontWeight: '800' },
  whatIfSub: { fontSize: 11, fontWeight: '700', marginTop: 1 },
  limpiarText: { color: '#94A3B8', fontSize: 10.5, fontWeight: '700' },
  controlesList: { gap: 8 },
  controlItem: {
    backgroundColor: '#060E09',
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1B3526',
    gap: 5,
  },
  controlItemActivo: {
    borderColor: '#A3E635',
    backgroundColor: 'rgba(163, 230, 53, 0.1)',
  },
  controlBadge: {
    backgroundColor: 'rgba(45, 212, 191, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  controlBadgeActivo: {
    backgroundColor: '#A3E635',
  },
  controlBadgeText: { color: '#2DD4BF', fontSize: 10.5, fontWeight: '800' },
  controlBadgeTextActivo: { color: '#050B07' },
  eficaciaText: { color: '#A3E635', fontSize: 10, fontWeight: '800', fontFamily: 'monospace' },
  controlMedida: { color: '#CCE8DC', fontSize: 11.5, lineHeight: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  filterBtn: {
    backgroundColor: '#050B07',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  filterBtnActive: { backgroundColor: 'rgba(239, 68, 68, 0.18)', borderColor: '#EF4444' },
  filterBtnText: { color: '#88B59A', fontSize: 11, fontWeight: '700' },
  filterBtnTextActive: { color: '#EF4444', fontWeight: '800' },
  peligrosList: { gap: 8 },
  peligroItem: {
    backgroundColor: '#060E09',
    padding: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#1B3526',
    borderLeftWidth: 3.5,
    gap: 4,
  },
  peligroSeleccionado: {
    borderColor: '#A3E635',
    backgroundColor: 'rgba(163, 230, 53, 0.08)',
  },
  peligroDesc: { color: '#F2FFF7', fontSize: 13, fontWeight: '700', flex: 1 },
  nivelTag: { paddingHorizontal: 8, paddingVertical: 2.5, borderRadius: 6 },
  nivelTagText: { color: '#050B07', fontSize: 9.5, fontWeight: '900' },
  peligroMeta: { color: '#88B59A', fontSize: 10.5 },
});
