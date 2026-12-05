'use client';

import React, { useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, type Href } from 'expo-router';
import {
  AlertTriangle,
  Box,
  Building2,
  CalendarRange,
  ChartLine,
  ChevronRight,
  ClipboardCheck,
  Database,
  FlaskConical,
  House,
  LayoutDashboard,
  Network,
  Radar,
  RotateCcw,
  ShieldCheck,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import {
  useCumplimientoPhva,
  useEmpresaActiva,
  usePermisos,
  useRolInfo,
  useSstStore,
} from '@/stores/useSstStore';
import {
  colorHexNivelRiesgo,
  contarRiesgosPorNivel,
  peligrosDeEmpresa,
  resumirRequisitos,
  valorarPeligros,
} from '@/utils/calculos';
import { formatearEntero, formatearFecha, formatearPorcentaje } from '@/utils/formato';
import { NODOS_OPERATIVOS, ROLES } from '@/constants/normativa';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud, IndicadorRadialHud } from '@/components/ui/BarraSegmentadaHud';
import type { Rol } from '@/types/sst';

const ICONOS_NODO: Record<string, LucideIcon> = {
  LayoutDashboard,
  Box,
  Network,
  FlaskConical,
  Radar,
  CalendarRange,
  ChartLine,
  Database,
};

export default function CentroControlScreen() {
  const { ligero, medio, exito, advertencia } = useHaptics();

  const estado = useSstStore((s) => s.estado);
  const hallazgos = useSstStore((s) => s.hallazgos);
  const despachar = useSstStore((s) => s.despachar);
  const restaurarDemo = useSstStore((s) => s.restaurarDemo);
  const empresa = useEmpresaActiva();
  const permisos = usePermisos();
  const rolInfo = useRolInfo();
  const phva = useCumplimientoPhva();

  const [refreshing, setRefreshing] = useState(false);

  const resumenLegal = useMemo(
    () =>
      resumirRequisitos(
        estado.requisitosEmpresa
          .filter((r) => r.empresaId === estado.empresaActivaId)
          .map((r) => ({ estado: r.estado }))
      ),
    [estado.requisitosEmpresa, estado.empresaActivaId]
  );

  const { valoradosTop, riesgos } = useMemo(() => {
    const peligros = peligrosDeEmpresa(estado, estado.empresaActivaId);
    const todosValorados = valorarPeligros(estado, peligros);
    return {
      valoradosTop: todosValorados.slice(0, 5),
      riesgos: contarRiesgosPorNivel(todosValorados),
    };
  }, [estado]);

  const hallazgosPendientes = useMemo(
    () => hallazgos.filter((h) => h.empresaId === estado.empresaActivaId && !h.resuelto).length,
    [hallazgos, estado.empresaActivaId]
  );

  const onRefresh = async () => {
    setRefreshing(true);
    medio();
    await new Promise((r) => setTimeout(r, 380));
    exito();
    setRefreshing(false);
  };

  const confirmarRestaurar = () => {
    advertencia();
    Alert.alert(
      'Restaurar datos demo',
      'Se restablecerán estándares, matriz GTC-45, pines 3D y hallazgos locales a su estado limpio inicial.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          style: 'destructive',
          onPress: async () => {
            await restaurarDemo();
            exito();
          },
        },
      ]
    );
  };

  const KPIS = [
    {
      label: 'Cumplimiento PHVA',
      valor: phva.puntaje === null ? 'N/A' : formatearPorcentaje(phva.puntaje),
      pct: phva.puntaje ?? 0,
      icon: Target,
      hex: phva.semaforo.hex,
      nota: `${phva.cumple}/${phva.evaluados} estándares`,
      ruta: '/phva',
    },
    {
      label: 'Matriz Legal',
      valor: formatearPorcentaje(resumenLegal.porcentaje),
      pct: resumenLegal.porcentaje,
      icon: ShieldCheck,
      hex: '#2DD4BF',
      nota: `${resumenLegal.cumple}/${resumenLegal.aplicables} requisitos`,
      ruta: '/procesos',
    },
    {
      label: 'Riesgos Críticos (I)',
      valor: formatearEntero(riesgos.I),
      pct: Math.min(100, riesgos.I * 20),
      icon: AlertTriangle,
      hex: riesgos.I > 0 ? '#EF4444' : '#22C55E',
      nota: `${formatearEntero(riesgos.II)} en Nivel II`,
      ruta: '/gtc45',
    },
    {
      label: 'Cola de Campo',
      valor: formatearEntero(hallazgosPendientes),
      pct: Math.min(100, hallazgosPendientes * 25),
      icon: ClipboardCheck,
      hex: hallazgosPendientes > 0 ? '#F59E0B' : '#22C55E',
      nota: `${empresa?.trabajadores ?? 0} trabajadores`,
      ruta: '/inspeccion',
    },
  ];

  const NODOS_VISIBLES = NODOS_OPERATIVOS.filter((n) =>
    (permisos.secciones as readonly string[]).includes(n.id)
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#A3E635" colors={['#22C55E']} />
        }
      >
        {/* Cabecera HUD */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logoContainer}>
              <ShieldCheck size={24} color="#A3E635" />
            </View>
            <View>
              <Text style={styles.headerTag}>N-01 · TELEMETRÍA TÁCTICA</Text>
              <Text style={styles.title}>Centro de Mando</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={confirmarRestaurar}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Restaurar datos demo"
            >
              <RotateCcw size={15} color="#F59E0B" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.homeBtn}
              onPress={() => {
                ligero();
                router.navigate('/');
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Volver a la portada"
            >
              <House size={14} color="#A3E635" />
              <Text style={styles.homeBtnTexto}>PORTADA</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Selector de Empresa y Rol en vivo */}
        <View style={styles.selectorPanel}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {estado.empresas.map((emp) => {
              const activa = emp.id === estado.empresaActivaId;
              return (
                <TouchableOpacity
                  key={emp.id}
                  style={[styles.empChip, activa && styles.empChipActive]}
                  onPress={() => {
                    ligero();
                    despachar({ tipo: 'cambiarEmpresa', empresaId: emp.id });
                  }}
                  activeOpacity={0.85}
                >
                  <Building2 size={12} color={activa ? '#A3E635' : '#88B59A'} />
                  <Text style={[styles.empChipText, activa && styles.empChipTextActive]}>
                    {emp.nombre}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.rolesRow}>
            {ROLES.map((r) => {
              const activo = estado.rol === r.id;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.rolChip, activo && styles.rolChipActivo]}
                  onPress={() => {
                    medio();
                    despachar({ tipo: 'cambiarRol', rol: r.id as Rol });
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.rolChipTexto, activo && styles.rolChipTextoActivo]}>
                    {r.nombre.replace(' SST', '')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Tarjeta Radial Res. 0312 PHVA */}
        <TouchableOpacity
          style={styles.phvaHeroCard}
          onPress={() => {
            medio();
            router.push('/phva' as Href);
          }}
          activeOpacity={0.9}
        >
          <View style={styles.phvaHeroTop}>
            <IndicadorRadialHud
              porcentaje={phva.puntaje}
              color={phva.semaforo.hex}
              subtitulo="0312"
            />
            <View style={styles.phvaHeroInfo}>
              <View style={styles.rowBetween}>
                <Text style={styles.phvaHeroTitle}>Estándares Mínimos</Text>
                <View style={[styles.semaforoBadge, { borderColor: phva.semaforo.hex, backgroundColor: `${phva.semaforo.hex}20` }]}>
                  <View style={[styles.semaforoDot, { backgroundColor: phva.semaforo.hex }]} />
                  <Text style={[styles.semaforoText, { color: phva.semaforo.hex }]}>
                    {phva.semaforo.etiqueta}
                  </Text>
                </View>
              </View>
              <Text style={styles.phvaHeroDesc}>{phva.semaforo.descripcion}</Text>
              <Text style={styles.phvaHeroMeta}>
                Rol activo: {rolInfo?.nombre ?? estado.rol} · NIT {empresa?.nit ?? '—'}
              </Text>
            </View>
          </View>

          <View style={styles.fasesMiniGrid}>
            {phva.porFase.map((f) => (
              <View key={f.fase} style={styles.faseMiniItem}>
                <View style={styles.rowBetween}>
                  <Text style={styles.faseMiniLabel}>{f.nombre}</Text>
                  <Text style={styles.faseMiniVal}>
                    {f.puntaje === null ? '—' : `${Math.round(f.puntaje)}%`}
                  </Text>
                </View>
                <BarraSegmentadaHud
                  porcentaje={f.puntaje ?? 0}
                  segmentos={8}
                  alto={5}
                  color={
                    (f.puntaje ?? 0) >= 85
                      ? '#22C55E'
                      : (f.puntaje ?? 0) >= 60
                        ? '#F59E0B'
                        : '#EF4444'
                  }
                />
              </View>
            ))}
          </View>
        </TouchableOpacity>

        {/* Tarjetas KPI con barras segmentadas de precisión */}
        <Text style={styles.sectionTitle}>Telemetría Clave</Text>
        <View style={styles.kpisGrid}>
          {KPIS.map((kpi) => {
            const Icono = kpi.icon;
            return (
              <TouchableOpacity
                key={kpi.label}
                style={styles.kpiCard}
                onPress={() => {
                  ligero();
                  router.push(kpi.ruta as Href);
                }}
                activeOpacity={0.85}
              >
                <View style={styles.rowBetween}>
                  <View style={[styles.kpiIconBox, { backgroundColor: `${kpi.hex}18`, borderColor: `${kpi.hex}50` }]}>
                    <Icono size={16} color={kpi.hex} />
                  </View>
                  <ChevronRight size={14} color="#6B8E7A" />
                </View>
                <Text style={styles.kpiValue}>{kpi.valor}</Text>
                <Text style={styles.kpiLabel} numberOfLines={1}>{kpi.label}</Text>
                <BarraSegmentadaHud porcentaje={kpi.pct} color={kpi.hex} segmentos={10} alto={5} />
                <Text style={styles.kpiNote} numberOfLines={1}>{kpi.nota}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Nodos Operativos */}
        <Text style={styles.sectionTitle}>Nodos Operativos ({NODOS_VISIBLES.length})</Text>
        <View style={{ gap: 9 }}>
          {NODOS_VISIBLES.map((nodo) => {
            const IconoNodo = ICONOS_NODO[nodo.icono] ?? LayoutDashboard;
            return (
              <TouchableOpacity
                key={nodo.id}
                style={styles.nodoCard}
                onPress={() => {
                  medio();
                  const mapRutas: Record<string, string> = {
                    panel: '/panel',
                    gemelo: '/gemelo',
                    procesos: '/procesos',
                    gtc45: '/gtc45',
                    phva: '/phva',
                    cronograma: '/cronograma',
                    indicadores: '/indicadores',
                    catalogos: '/catalogos',
                  };
                  const dest = mapRutas[nodo.id];
                  if (dest && dest !== '/panel') router.push(dest as Href);
                }}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.nodoIconContainer,
                    { backgroundColor: `${nodo.color}1C`, borderColor: `${nodo.color}55` },
                  ]}
                >
                  <IconoNodo size={20} color={nodo.color} />
                </View>
                <View style={styles.nodoContent}>
                  <View style={styles.nodoHeader}>
                    <Text style={[styles.nodoCodigo, { color: nodo.color }]}>{nodo.codigo}</Text>
                    <Text style={styles.nodoNombre}>{nodo.nombre}</Text>
                  </View>
                  <Text style={styles.nodoDesc}>{nodo.descripcion}</Text>
                </View>
                <ChevronRight size={18} color="#88B59A" />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Top 5 Riesgos Priorizados */}
        {valoradosTop.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Top 5 Riesgos Priorizados (GTC-45)</Text>
              <TouchableOpacity onPress={() => { ligero(); router.push('/gtc45' as Href); }}>
                <Text style={styles.linkText}>Abrir matriz →</Text>
              </TouchableOpacity>
            </View>
            <View style={{ gap: 8 }}>
              {valoradosTop.map((v, i) => {
                const hex = colorHexNivelRiesgo(v.nivelId);
                return (
                  <TouchableOpacity
                    key={v.peligro.id}
                    style={[styles.riesgoCard, { borderLeftColor: hex }]}
                    onPress={() => {
                      ligero();
                      router.push('/gtc45' as Href);
                    }}
                    activeOpacity={0.85}
                  >
                    <View style={styles.riesgoHeader}>
                      <View style={[styles.riesgoNumero, { backgroundColor: `${hex}22` }]}>
                        <Text style={[styles.riesgoNumeroText, { color: hex }]}>{i + 1}</Text>
                      </View>
                      <View style={styles.riesgoInfo}>
                        <Text style={styles.riesgoNombre}>{v.peligro.descripcion}</Text>
                        <Text style={styles.riesgoMeta}>
                          {v.peligro.categoria.toUpperCase()} · ND {v.peligro.nd} × NE {v.peligro.ne} × NC {v.peligro.nc}
                        </Text>
                      </View>
                      <View style={styles.riesgoMetricas}>
                        <Text style={styles.riesgoNR}>NR {formatearEntero(v.nr)}</Text>
                        <View style={[styles.riesgoNivel, { backgroundColor: hex }]}>
                          <Text style={styles.riesgoNivelText}>Nivel {v.nivelId}</Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <Users size={12} color="#6B8E7A" />
          <Text style={styles.footerText}>
            {empresa?.nombre ?? 'SISGESST'} · 100 % Offline · {formatearFecha()}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoContainer: {
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
  },
  headerTag: { color: '#2DD4BF', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  title: { color: '#F2FFF7', fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
  },
  homeBtnTexto: { color: '#A3E635', fontSize: 9.5, fontWeight: '900', letterSpacing: 0.5 },
  selectorPanel: {
    backgroundColor: '#0B1710',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1B3526',
    gap: 8,
    marginBottom: 14,
  },
  chipsRow: { gap: 8 },
  empChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  empChipActive: {
    borderColor: '#A3E635',
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
  },
  empChipText: { color: '#88B59A', fontSize: 11, fontWeight: '600' },
  empChipTextActive: { color: '#ECFCCB', fontWeight: '800' },
  rolesRow: { flexDirection: 'row', gap: 6 },
  rolChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
    alignItems: 'center',
  },
  rolChipActivo: {
    backgroundColor: 'rgba(34, 197, 94, 0.18)',
    borderColor: '#22C55E',
  },
  rolChipTexto: { color: '#88B59A', fontSize: 10.5, fontWeight: '700' },
  rolChipTextoActivo: { color: '#22C55E', fontWeight: '800' },
  phvaHeroCard: {
    backgroundColor: '#0D1B13',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#21422F',
    gap: 14,
    marginBottom: 18,
  },
  phvaHeroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  phvaHeroInfo: { flex: 1, gap: 4 },
  phvaHeroTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  phvaHeroDesc: { color: '#B4D2C1', fontSize: 11.5, lineHeight: 16 },
  phvaHeroMeta: { color: '#6B8E7A', fontSize: 10, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  semaforoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  semaforoDot: { width: 6, height: 6, borderRadius: 3 },
  semaforoText: { fontSize: 9.5, fontWeight: '800' },
  fasesMiniGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  faseMiniItem: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#060D09',
    borderRadius: 10,
    padding: 8,
    gap: 5,
    borderWidth: 1,
    borderColor: '#183022',
  },
  faseMiniLabel: { color: '#9EC5B0', fontSize: 10, fontWeight: '700' },
  faseMiniVal: { color: '#F2FFF7', fontSize: 11, fontWeight: '800', fontFamily: 'monospace' },
  sectionTitle: {
    color: '#F2FFF7',
    fontSize: 12.5,
    fontWeight: '800',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  linkText: { color: '#A3E635', fontSize: 11, fontWeight: '800', marginBottom: 10 },
  kpisGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  kpiCard: {
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: '#0D1B13',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 6,
  },
  kpiIconBox: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: { color: '#F2FFF7', fontSize: 20, fontWeight: '900', fontFamily: 'monospace' },
  kpiLabel: { color: '#A7C4B5', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  kpiNote: { color: '#6B8E7A', fontSize: 9.5 },
  nodoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1B13',
    borderRadius: 13,
    padding: 13,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 12,
  },
  nodoIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodoContent: { flex: 1, minWidth: 0 },
  nodoHeader: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 2 },
  nodoCodigo: { fontSize: 10, fontWeight: '800', fontFamily: 'monospace' },
  nodoNombre: { color: '#F2FFF7', fontSize: 14, fontWeight: '700' },
  nodoDesc: { color: '#88B59A', fontSize: 11 },
  riesgoCard: {
    backgroundColor: '#0D1B13',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    borderLeftWidth: 3.5,
  },
  riesgoHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  riesgoNumero: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  riesgoNumeroText: { fontSize: 11, fontWeight: '900', fontFamily: 'monospace' },
  riesgoInfo: { flex: 1, minWidth: 0, gap: 2 },
  riesgoNombre: { color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  riesgoMeta: { color: '#88B59A', fontSize: 9.5 },
  riesgoMetricas: { alignItems: 'flex-end', gap: 4 },
  riesgoNR: { color: '#FDE68A', fontSize: 11, fontWeight: '800', fontFamily: 'monospace' },
  riesgoNivel: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  riesgoNivelText: { color: '#050B07', fontSize: 9, fontWeight: '900' },
  footer: {
    marginTop: 22,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#1E3A2A',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: { color: '#6B8E7A', fontSize: 10.5 },
});
