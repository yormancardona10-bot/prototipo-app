'use client';

import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, CircleSlash, Search, XCircle } from 'lucide-react-native';
import { usePermisos, useSstStore } from '@/stores/useSstStore';
import {
  actividadesDeProceso,
  peligrosDeTarea,
  procesosDeEmpresa,
  requisitosDeEmpresaDetalle,
  resumirRequisitos,
  tareasDeActividad,
} from '@/utils/calculos';
import { formatearPorcentaje, normalizar } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import { EncabezadoMatrix, TarjetaHairlineMatrix } from '@/components/ui/ComponentesMatrixUi';
import type { EstadoRequisito } from '@/types/sst';

export default function ProcesosScreen() {
  const { ligero, medio, exito, advertencia } = useHaptics();
  const estado = useSstStore((s) => s.estado);
  const despachar = useSstStore((s) => s.despachar);
  const permisos = usePermisos();

  const [procesoId, setProcesoId] = useState<string | null>(null);
  const [actividadId, setActividadId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'todos' | EstadoRequisito>('todos');

  const procesos = useMemo(() => procesosDeEmpresa(estado, estado.empresaActivaId), [estado]);
  const actividades = useMemo(
    () => (procesoId ? actividadesDeProceso(estado, procesoId) : []),
    [estado, procesoId]
  );
  const tareas = useMemo(
    () => (actividadId ? tareasDeActividad(estado, actividadId) : []),
    [estado, actividadId]
  );

  const requisitos = useMemo(
    () => requisitosDeEmpresaDetalle(estado, estado.empresaActivaId),
    [estado]
  );
  const resumenLegal = useMemo(
    () => resumirRequisitos(requisitos.map((r) => r.pivote)),
    [requisitos]
  );

  const requisitosFiltrados = useMemo(() => {
    const txt = normalizar(busqueda);
    return requisitos.filter(({ pivote, requisito }) => {
      if (filtroEstado !== 'todos' && pivote.estado !== filtroEstado) return false;
      if (!txt) return true;
      return (
        normalizar(requisito.codigo).includes(txt) ||
        normalizar(requisito.norma).includes(txt) ||
        normalizar(requisito.descripcion).includes(txt)
      );
    });
  }, [requisitos, busqueda, filtroEstado]);

  const cambiarEstadoRequisito = (pivoteId: string, nuevoEstado: EstadoRequisito) => {
    if (!permisos.editarRequisitos) {
      advertencia();
      Alert.alert('Solo lectura', 'Activa el rol Coordinador para actualizar requisitos legales.');
      return;
    }
    despachar({ tipo: 'marcarRequisito', requisitoEmpresaId: pivoteId, estado: nuevoEstado });
    exito();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <EncabezadoMatrix
          contexto="N-03 · PROCESOS Y MATRIZ LEGAL"
          titulo="Mapa Operativo"
          derecha={
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{formatearPorcentaje(resumenLegal.porcentaje)}</Text>
            </View>
          }
        />

        <TarjetaHairlineMatrix colorAcento="#2DD4BF">
          <Text style={styles.cardTitle}>Explorador Jerárquico de Procesos</Text>
          <Text style={styles.cardSubtitle}>
            Selecciona proceso → actividad → tareas y peligros vinculados
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {procesos.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.chip, procesoId === p.id && styles.chipActive]}
                onPress={() => {
                  setProcesoId(p.id);
                  setActividadId(null);
                  ligero();
                }}
              >
                <Text style={[styles.chipText, procesoId === p.id && styles.chipTextActive]}>
                  {p.nombre}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {actividades.length > 0 && (
            <View style={{ gap: 8, marginTop: 4 }}>
              <Text style={styles.subTitle}>Actividades ({actividades.length})</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {actividades.map((a) => (
                  <TouchableOpacity
                    key={a.id}
                    style={[styles.chip, actividadId === a.id && styles.chipActive]}
                    onPress={() => {
                      setActividadId(a.id);
                      ligero();
                    }}
                  >
                    <Text style={[styles.chipText, actividadId === a.id && styles.chipTextActive]}>
                      {a.nombre}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {tareas.length > 0 && (
            <View style={{ gap: 8, marginTop: 4 }}>
              <Text style={styles.subTitle}>Tareas y Peligros ({tareas.length})</Text>
              {tareas.map((t) => {
                const peligrosT = peligrosDeTarea(estado, t.id);
                return (
                  <View key={t.id} style={styles.tareaBox}>
                    <Text style={styles.tareaNombre}>{t.nombre}</Text>
                    <Text style={styles.tareaDesc}>
                      {t.descripcion} · {t.frecuencia}
                    </Text>
                    {peligrosT.map((p) => (
                      <View key={p.id} style={styles.peligroTag}>
                        <Text style={styles.peligroTagText}>
                          {p.categoria.toUpperCase()}: {p.descripcion} (NR {p.nd * p.ne * p.nc})
                        </Text>
                      </View>
                    ))}
                  </View>
                );
              })}
            </View>
          )}
        </TarjetaHairlineMatrix>

        <TarjetaHairlineMatrix colorAcento="#A3E635">
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Matriz Legal ({requisitosFiltrados.length})</Text>
            <Text style={styles.kpiText}>
              {resumenLegal.cumple}/{resumenLegal.aplicables} cumplen
            </Text>
          </View>
          <BarraSegmentadaHud
            porcentaje={resumenLegal.porcentaje}
            color="#22C55E"
            segmentos={14}
            alto={6}
          />

          <View style={styles.searchBox}>
            <Search size={16} color="#88B59A" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar norma, artículo o requisito..."
              placeholderTextColor="#6B8E7A"
              value={busqueda}
              onChangeText={setBusqueda}
            />
          </View>

          <View style={styles.filterRow}>
            {(['todos', 'cumple', 'no-cumple', 'no-aplica'] as const).map((st) => (
              <TouchableOpacity
                key={st}
                style={[styles.filterChip, filtroEstado === st && styles.filterChipActive]}
                onPress={() => {
                  setFiltroEstado(st);
                  medio();
                }}
              >
                <Text style={[styles.filterText, filtroEstado === st && styles.filterTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ gap: 10 }}>
            {requisitosFiltrados.map(({ pivote, requisito }) => (
              <View key={pivote.id} style={styles.reqItem}>
                <View style={styles.rowBetween}>
                  <View style={styles.normaBadge}>
                    <Text style={styles.normaText}>
                      {requisito.norma} · {requisito.articulo}
                    </Text>
                  </View>
                  <Text style={styles.codigoText}>{requisito.codigo}</Text>
                </View>

                <Text style={styles.reqDesc}>{requisito.descripcion}</Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, pivote.estado === 'cumple' && styles.btnCumpleActive]}
                    onPress={() => cambiarEstadoRequisito(pivote.id, 'cumple')}
                  >
                    <CheckCircle2 size={14} color={pivote.estado === 'cumple' ? '#22C55E' : '#88B59A'} />
                    <Text style={[styles.actionText, pivote.estado === 'cumple' && styles.textCumpleActive]}>
                      Cumple
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, pivote.estado === 'no-cumple' && styles.btnNoCumpleActive]}
                    onPress={() => cambiarEstadoRequisito(pivote.id, 'no-cumple')}
                  >
                    <XCircle size={14} color={pivote.estado === 'no-cumple' ? '#EF4444' : '#88B59A'} />
                    <Text style={[styles.actionText, pivote.estado === 'no-cumple' && styles.textNoCumpleActive]}>
                      No cumple
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, pivote.estado === 'no-aplica' && styles.btnNoAplicaActive]}
                    onPress={() => cambiarEstadoRequisito(pivote.id, 'no-aplica')}
                  >
                    <CircleSlash size={14} color={pivote.estado === 'no-aplica' ? '#38BDF8' : '#88B59A'} />
                    <Text style={[styles.actionText, pivote.estado === 'no-aplica' && styles.textNoAplicaActive]}>
                      N/A
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </TarjetaHairlineMatrix>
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
  badgeText: { color: '#A3E635', fontSize: 11, fontWeight: '800', fontFamily: 'monospace' },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  cardSubtitle: { color: '#88B59A', fontSize: 11 },
  subTitle: { color: '#2DD4BF', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  kpiText: { color: '#A3E635', fontSize: 11.5, fontWeight: '800', fontFamily: 'monospace' },
  chip: {
    backgroundColor: '#050B07',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  chipActive: { backgroundColor: 'rgba(163, 230, 53, 0.16)', borderColor: '#A3E635' },
  chipText: { color: '#88B59A', fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: '#ECFCCB', fontWeight: '800' },
  tareaBox: {
    backgroundColor: '#050B07',
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 4,
  },
  tareaNombre: { color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  tareaDesc: { color: '#88B59A', fontSize: 10.5 },
  peligroTag: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    padding: 6,
    borderRadius: 6,
    marginTop: 3,
  },
  peligroTagText: { color: '#FDE68A', fontSize: 10.5, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, height: 40, color: '#F2FFF7', fontSize: 13 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filterChip: {
    backgroundColor: '#050B07',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  filterChipActive: { backgroundColor: 'rgba(45, 212, 191, 0.16)', borderColor: '#2DD4BF' },
  filterText: { color: '#88B59A', fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  filterTextActive: { color: '#2DD4BF', fontWeight: '800' },
  reqItem: {
    backgroundColor: '#050B07',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 8,
  },
  normaBadge: {
    backgroundColor: 'rgba(45, 212, 191, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexShrink: 1,
  },
  normaText: { color: '#2DD4BF', fontSize: 10, fontWeight: '800' },
  codigoText: { color: '#88B59A', fontSize: 10, fontFamily: 'monospace' },
  reqDesc: { color: '#E2F1E8', fontSize: 12, lineHeight: 17 },
  actionsRow: { flexDirection: 'row', gap: 7 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#09160F',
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
