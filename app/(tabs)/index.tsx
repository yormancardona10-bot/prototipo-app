'use client';

import React from 'react';
import { View, ScrollView, Text, TouchableOpacity, RefreshControl, StyleSheet } from 'react-native';
import { useColorScheme } from 'nativewind';
import { ShieldCheck, AlertTriangle, TrendingUp, Users, Clock, Target, ChevronRight } from 'lucide-react-native';
import { useSstStore, useEmpresaActiva, usePermisos, useRolInfo } from '@/stores/useSstStore';
import { calcularPuntajePhva, clasificarSemaforo, resumirRequisitos, valorarPeligros, peligrosDeEmpresa, contarRiesgosPorNivel } from '@/utils/calculos';
import { formatearEntero, formatearPorcentaje } from '@/utils/formato';
import { NODOS_OPERATIVOS } from '@/constants/normativa';
import { useHaptics } from '@/composables/useHaptics';

export default function CentroControlScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { ligero, medio, exito } = useHaptics();

  const estado = useSstStore((s: any) => s.estado);
  const empresa = useEmpresaActiva();
  const permisos = usePermisos();
  const rolInfo = useRolInfo();

  const phva = calcularPuntajePhva(estado.evaluaciones, estado.estandares, estado.empresaActivaId);
  const semaforo = clasificarSemaforo(phva.puntaje);
  const resumenLegal = resumirRequisitos(
    estado.requisitosEmpresa.filter((r: any) => r.empresaId === estado.empresaActivaId).map((r: any) => ({ estado: r.estado }))
  );
  const peligros = peligrosDeEmpresa(estado, estado.empresaActivaId);
  const valorados = valorarPeligros(estado, peligros).sort((a, b) => b.nr - a.nr).slice(0, 5);
  const riesgos = contarRiesgosPorNivel(valorarPeligros(estado, peligros));
  const [refreshing, setRefreshing] = React.useState(false);

  const TONO_SEMAFORO = {
    aceptable: 'bg-riesgo-seguro',
    moderado: 'bg-riesgo-medio',
    critico: 'bg-riesgo-critico',
    'no-evaluable': 'bg-riesgo-info',
  };

  const onRefresh = async () => {
    setRefreshing(true);
    medio();
    await new Promise((r) => setTimeout(r, 500));
    exito();
    setRefreshing(false);
  };

  const KPIS = [
    {
      label: 'Cumplimiento PHVA',
      valor: phva.puntaje === null ? 'No evaluable' : formatearPorcentaje(phva.puntaje),
      icon: Target,
      color: semaforo.id === 'aceptable' ? 'text-riesgo-seguro' : semaforo.id === 'moderado' ? 'text-riesgo-medio' : 'text-riesgo-critico',
      nota: `${phva.cumple} de ${phva.evaluados} estándares`,
    },
    {
      label: 'Cumplimiento Legal',
      valor: formatearPorcentaje(resumenLegal.porcentaje),
      icon: ShieldCheck,
      color: 'text-riesgo-acento',
      nota: `${resumenLegal.cumple} de ${resumenLegal.aplicables} requisitos`,
    },
    {
      label: 'Riesgos Críticos (Nivel I)',
      valor: formatearEntero(riesgos.I),
      icon: AlertTriangle,
      color: 'text-riesgo-critico',
      nota: `${formatearEntero(riesgos.II)} en Nivel II`,
    },
    {
      label: 'Trabajadores',
      valor: formatearEntero(empresa?.trabajadores ?? 0),
      icon: Users,
      color: 'text-riesgo-info',
      nota: empresa?.ciudad ?? '—',
    },
  ];

  const NODOS_VISIBLES = NODOS_OPERATIVOS.filter((n) => permisos.secciones.includes(n.id as any));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <ShieldCheck size={28} color="#22C55E" />
          </View>
          <View>
            <Text style={styles.title}>SISGESST</Text>
            <Text style={styles.subtitle}>Centro de Mando SST</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Text style={[styles.rolBadge, { backgroundColor: isDark ? '#22C55E20' : '#22C55E15' }]}>
            {rolInfo?.nombre ?? estado.rol}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Indicadores Clave</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.kpisContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#22C55E']} />}
      >
        {KPIS.map((kpi, i) => (
          <TouchableOpacity
            key={kpi.label}
            style={styles.kpiCard}
            onPress={() => ligero()}
            activeOpacity={0.8}
          >
            <View style={styles.kpiIconContainer}>
              <kpi.icon size={24} color={isDark ? '#22C55E' : '#166534'} />
            </View>
            <View style={styles.kpiContent}>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
              <Text style={[styles.kpiValue, { color: isDark ? '#F2FFF7' : '#050B07' }]}>{kpi.valor}</Text>
              <Text style={styles.kpiNote}>{kpi.nota}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Semáforo PHVA</Text>
        <View style={styles.semaforoBadge}>
          <View style={[styles.semaforoDot, { backgroundColor: semaforo.color }]} />
          <Text style={styles.semaforoText}>{semaforo.etiqueta}</Text>
        </View>
      </View>

      <View style={[styles.progressContainer, { backgroundColor: isDark ? '#0F1E14' : '#F2FFF7' }]}>
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${phva.puntaje ?? 0}%`,
                backgroundColor: semaforo.id === 'aceptable' ? '#22C55E' : semaforo.id === 'moderado' ? '#F59E0B' : '#EF4444',
              },
            ]}
          />
        </View>
        <Text style={styles.progressNote}>
          {phva.puntaje === null ? 'Sin estándares aplicables' : `${formatearPorcentaje(phva.puntaje)} · ${semaforo.descripcion}`}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Nodos Operativos</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {NODOS_VISIBLES.map((nodo) => (
          <TouchableOpacity
            key={nodo.id}
            style={styles.nodoCard}
            onPress={() => {
              medio();
              // Navegación futura a cada módulo
            }}
            activeOpacity={0.8}
          >
            <View style={styles.nodoIconContainer}>
              <View style={{ backgroundColor: `${nodo.color}20`, padding: 8, borderRadius: 8 }}>
                <Text style={{ fontSize: 20 }}>{getIconEmoji(nodo.icono)}</Text>
              </View>
            </View>
            <View style={styles.nodoContent}>
              <View style={styles.nodoHeader}>
                <Text style={styles.nodoCodigo}>{nodo.codigo}</Text>
                <Text style={styles.nodoNombre}>{nodo.nombre}</Text>
              </View>
              <Text style={styles.nodoDesc}>{nodo.descripcion}</Text>
            </View>
            <ChevronRight size={20} color={isDark ? '#88B59A' : '#6B8E7A'} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {valorados.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Top 5 Riesgos Priorizados</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {valorados.map((v, i) => (
              <TouchableOpacity key={v.peligro.id} style={styles.riesgoCard} activeOpacity={0.8}>
                <View style={styles.riesgoHeader}>
                  <View style={styles.riesgoNumero}>{i + 1}</View>
                  <View style={styles.riesgoInfo}>
                    <Text style={styles.riesgoNombre}>{v.peligro.descripcion}</Text>
                    <Text style={styles.riesgoMeta}>{v.peligro.categoria} · ND {v.peligro.nd} NE {v.peligro.ne} NC {v.peligro.nc}</Text>
                  </View>
                  <View style={styles.riesgoMetricas}>
                    <Text style={styles.riesgoNP}>NP {v.np}</Text>
                    <Text style={styles.riesgoNR}>NR {formatearEntero(v.nr)}</Text>
                    <View style={[styles.riesgoNivel, { backgroundColor: getNivelColor(v.nivelId) }]}>
                      <Text style={styles.riesgoNivelText}>Nivel {v.nivelId}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>SISGESST Mobile · 100% Offline · {formatearFecha()}</Text>
      </View>
    </View>
  );
}

// Helpers
function getIconEmoji(iconName: string): string {
  const map: Record<string, string> = {
    LayoutDashboard: '📊',
    Box: '🏭',
    Network: '🔗',
    FlaskConical: '🧪',
    Radar: '📈',
    CalendarRange: '📅',
    ChartLine: '📉',
    Database: '🗄️',
  };
  return map[iconName] ?? '📋';
}

function getNivelColor(nivelId: string): string {
  const colors: Record<string, string> = {
    I: '#EF4444',
    II: '#F97316',
    III: '#F59E0B',
    IV: '#22C55E',
  };
  return colors[nivelId] ?? '#6B8E7A';
}

function formatearFecha(fecha = new Date()): string {
  return fecha.toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B07', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoContainer: { backgroundColor: '#22C55E20', padding: 10, borderRadius: 12 },
  title: { color: '#F2FFF7', fontSize: 20, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#88B59A', fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.1 },
  headerRight: { alignItems: 'flex-end' },
  rolBadge: { color: '#22C55E', fontSize: 10, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#22C55E' },
  sectionTitle: { color: '#F2FFF7', fontSize: 13, fontWeight: '700', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.1 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  semaforoBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: '#0F1E14' },
  semaforoDot: { width: 8, height: 8, borderRadius: 4 },
  semaforoText: { color: '#F2FFF7', fontSize: 11, fontWeight: '600' },
  kpisContainer: { paddingBottom: 8, gap: 10 },
  kpiCard: { width: 160, backgroundColor: '#0F1E14', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#1E3A2A' },
  kpiIconContainer: { marginBottom: 8 },
  kpiContent: { gap: 2 },
  kpiLabel: { color: '#88B59A', fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.08 },
  kpiValue: { fontSize: 20, fontWeight: '700', fontFamily: 'monospace' },
  kpiNote: { color: '#6B8E7A', fontSize: 9 },
  progressContainer: { borderRadius: 10, padding: 14, marginBottom: 20 },
  progressBarBg: { height: 6, backgroundColor: '#1E3A2A', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  progressNote: { color: '#88B59A', fontSize: 10, marginTop: 8, textAlign: 'center' },
  nodoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F1E14', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#1E3A2A', gap: 12 },
  nodoIconContainer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  nodoContent: { flex: 1, minWidth: 0 },
  nodoHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 2 },
  nodoCodigo: { color: '#2DD4BF', fontSize: 10, fontWeight: '700', fontFamily: 'monospace' },
  nodoNombre: { color: '#F2FFF7', fontSize: 14, fontWeight: '600' },
  nodoDesc: { color: '#88B59A', fontSize: 11 },
  riesgoCard: { backgroundColor: '#0F1E14', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#1E3A2A' },
  riesgoHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  riesgoNumero: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#22C55E20', alignItems: 'center', justifyContent: 'center' },
  riesgoInfo: { flex: 1, minWidth: 0 },
  riesgoNombre: { color: '#F2FFF7', fontSize: 13, fontWeight: '600' },
  riesgoMeta: { color: '#88B59A', fontSize: 9 },
  riesgoMetricas: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  riesgoNP: { color: '#2DD4BF', fontSize: 11, fontWeight: '600', fontFamily: 'monospace' },
  riesgoNR: { color: '#F59E0B', fontSize: 11, fontWeight: '600', fontFamily: 'monospace' },
  riesgoNivel: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  riesgoNivelText: { color: '#050B07', fontSize: 9, fontWeight: '700' },
  footer: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#1E3A2A', alignItems: 'center' },
  footerText: { color: '#6B8E7A', fontSize: 10 },
});