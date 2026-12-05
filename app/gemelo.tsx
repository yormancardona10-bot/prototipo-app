'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, MapPin, Plus } from 'lucide-react-native';
import { useEmpresaActiva, useSstStore } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import { ZONAS_PLANTA, type ZonaPrincipalId } from '@/data/zonasPlanta';
import { calcularRiesgoPorZona } from '@/utils/riesgoZonas';
import { PlantaIsometrica3D } from '@/components/gemelo/PlantaIsometrica3D';
import { TarjetaZonaHud } from '@/components/gemelo/TarjetaZonaHud';
import type { PinInspeccion3D, TipoControl } from '@/types/sst';

export default function GemeloScreen() {
  const { ligero, medio, exito, advertencia, pesado } = useHaptics();
  const { width } = useWindowDimensions();

  const estado = useSstStore((s) => s.estado);
  const despachar = useSstStore((s) => s.despachar);
  const empresa = useEmpresaActiva();

  const [zonaActiva, setZonaActiva] = useState<ZonaPrincipalId>('maquinaria');
  const [tarjetaAbierta, setTarjetaAbierta] = useState(true);
  const [titulo, setTitulo] = useState('');
  const [observacion, setObservacion] = useState('');
  const [severidad, setSeveridad] = useState<'alta' | 'media' | 'baja'>('alta');

  const riesgos = useMemo(() => calcularRiesgoPorZona(estado), [estado]);
  const zona = ZONAS_PLANTA.find((z) => z.id === zonaActiva) ?? ZONAS_PLANTA[0];
  const riesgoZona = riesgos[zona.id];

  const pines = useMemo(
    () => (estado.pines3d ?? []).filter((p) => p.empresaId === estado.empresaActivaId),
    [estado.pines3d, estado.empresaActivaId]
  );
  const zonasCriticas = ZONAS_PLANTA.filter((z) => riesgos[z.id].critica).length;

  const seleccionarZona = useCallback(
    (id: ZonaPrincipalId) => {
      setZonaActiva(id);
      setTarjetaAbierta(true);
      if (riesgos[id].critica) pesado();
      else ligero();
    },
    [riesgos, ligero, pesado]
  );

  const simular = (tipo: TipoControl | null) => {
    const principal = riesgoZona.peligros[0];
    if (!principal) return;
    despachar({ tipo: 'simularControl3d', peligroId: principal.peligro.id, control: tipo });
    medio();
  };

  const agregarPin = () => {
    if (titulo.trim().length < 3 || observacion.trim().length < 5) {
      advertencia();
      Alert.alert('Campos requeridos', 'Ingresa título y observación del hallazgo.');
      return;
    }
    const nuevoPin: PinInspeccion3D = {
      id: `pin-${Date.now()}`,
      empresaId: estado.empresaActivaId,
      zonaId: zonaActiva,
      titulo: titulo.trim(),
      observacion: observacion.trim(),
      severidad,
      posicion: [0, 1, 0],
      autorRol: estado.rol,
      fecha: new Date().toISOString(),
    };
    despachar({ tipo: 'agregarPin3d', pin: nuevoPin });
    exito();
    setTitulo('');
    setObservacion('');
  };

  const anchoEscena = Math.min(width - 32, 560);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => { ligero(); router.back(); }} activeOpacity={0.8}>
            <ArrowLeft size={20} color="#A3E635" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerContext}>N-02 · GEMELO DIGITAL 3D</Text>
            <Text style={styles.title}>Planta Industrial</Text>
          </View>
          <View style={[styles.badge, zonasCriticas > 0 && styles.badgeAlerta]}>
            <Text style={[styles.badgeText, zonasCriticas > 0 && { color: '#FCA5A5' }]}>
              {zonasCriticas > 0 ? `${zonasCriticas} zonas críticas` : 'Planta estable'}
            </Text>
          </View>
        </View>

        <Text style={styles.empresa}>{empresa?.nombre ?? '—'} · Auras en vivo según matriz GTC-45</Text>

        <PlantaIsometrica3D
          ancho={anchoEscena}
          riesgos={riesgos}
          zonaActiva={zonaActiva}
          onSeleccionar={seleccionarZona}
        />

        <View style={styles.leyenda}>
          {[
            { c: '#22C55E', t: 'Aceptable' },
            { c: '#F59E0B', t: 'Mejorable' },
            { c: '#EF4444', t: 'No aceptable' },
          ].map((l) => (
            <View key={l.t} style={styles.leyendaItem}>
              <View style={[styles.leyendaDot, { backgroundColor: l.c }]} />
              <Text style={styles.leyendaTxt}>{l.t}</Text>
            </View>
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selector}>
          {ZONAS_PLANTA.map((z) => {
            const r = riesgos[z.id];
            const activa = z.id === zonaActiva;
            return (
              <TouchableOpacity
                key={z.id}
                style={[styles.zonaChip, { borderColor: activa ? r.color : '#1E3A2A' }, activa && { backgroundColor: `${r.color}18` }]}
                onPress={() => seleccionarZona(z.id)}
                activeOpacity={0.85}
              >
                <View style={[styles.zonaDot, { backgroundColor: r.color }]} />
                <Text style={[styles.zonaChipTxt, activa && { color: '#F2FFF7' }]}>{z.nombre}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {tarjetaAbierta && (
          <TarjetaZonaHud
            key={zona.id}
            zona={zona}
            riesgo={riesgoZona}
            onCerrar={() => setTarjetaAbierta(false)}
            onInspeccionRapida={() => { medio(); router.push('/inspeccion' as never); }}
            onMedir={simular}
          />
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Registrar pin en {zona.nombre}</Text>
          <TextInput style={styles.input} placeholder="Título del hallazgo" placeholderTextColor="#6B8E7A" value={titulo} onChangeText={setTitulo} />
          <TextInput style={[styles.input, { minHeight: 60 }]} placeholder="Observación detallada" placeholderTextColor="#6B8E7A" value={observacion} onChangeText={setObservacion} multiline />
          <View style={styles.severidadRow}>
            {(['alta', 'media', 'baja'] as const).map((s) => (
              <TouchableOpacity key={s} style={[styles.sevChip, severidad === s && styles.sevChipActive]} onPress={() => { setSeveridad(s); ligero(); }}>
                <Text style={[styles.sevText, severidad === s && styles.sevTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={agregarPin} activeOpacity={0.8}>
            <Plus size={16} color="#050B07" />
            <Text style={styles.saveText}>Guardar pin de inspección</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Pines registrados ({pines.length})</Text>
        <View style={styles.pinesList}>
          {pines.map((p) => (
            <View key={p.id} style={styles.pinCard}>
              <View style={styles.rowBetween}>
                <View style={styles.pinZona}>
                  <MapPin size={12} color="#2DD4BF" />
                  <Text style={styles.pinZonaText}>{ZONAS_PLANTA.find((z) => z.id === p.zonaId)?.nombre ?? p.zonaId}</Text>
                </View>
                <Text style={styles.pinSev}>Severidad: {p.severidad}</Text>
              </View>
              <Text style={styles.pinTitulo}>{p.titulo}</Text>
              <Text style={styles.pinObs}>{p.observacion}</Text>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => { despachar({ tipo: 'eliminarPin3d', pinId: p.id }); exito(); }}>
                <Text style={styles.deleteText}>Eliminar pin</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 14, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%' },
  backBtn: { backgroundColor: '#0F1E14', padding: 10, borderRadius: 11, borderWidth: 1, borderColor: '#1E3A2A' },
  headerContext: { color: '#2DD4BF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.6 },
  title: { color: '#F2FFF7', fontSize: 20, fontWeight: '800' },
  badge: { backgroundColor: 'rgba(34, 197, 94, 0.14)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: '#22C55E' },
  badgeAlerta: { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: '#EF4444' },
  badgeText: { color: '#A3E635', fontSize: 10.5, fontWeight: '800' },
  empresa: { alignSelf: 'flex-start', color: '#88B59A', fontSize: 11 },
  leyenda: { flexDirection: 'row', gap: 14 },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  leyendaDot: { width: 8, height: 8, borderRadius: 4 },
  leyendaTxt: { color: '#A7C4B5', fontSize: 10.5, fontWeight: '700' },
  selector: { gap: 8 },
  zonaChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 999, borderWidth: 1.2, backgroundColor: '#0B1710' },
  zonaDot: { width: 8, height: 8, borderRadius: 4 },
  zonaChipTxt: { color: '#88B59A', fontSize: 11.5, fontWeight: '800' },
  card: { width: '100%', backgroundColor: '#0D1B13', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E3A2A', gap: 10 },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '700' },
  input: { backgroundColor: '#050B07', borderWidth: 1, borderColor: '#1E3A2A', borderRadius: 8, padding: 10, color: '#F2FFF7', fontSize: 13 },
  severidadRow: { flexDirection: 'row', gap: 8 },
  sevChip: { flex: 1, backgroundColor: '#050B07', paddingVertical: 8, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#1E3A2A' },
  sevChipActive: { backgroundColor: '#EF444420', borderColor: '#EF4444' },
  sevText: { color: '#88B59A', fontSize: 11, textTransform: 'capitalize' },
  sevTextActive: { color: '#EF4444', fontWeight: '700' },
  saveBtn: { backgroundColor: '#A3E635', paddingVertical: 12, borderRadius: 8, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  saveText: { color: '#050B07', fontSize: 13, fontWeight: '800' },
  sectionTitle: { alignSelf: 'flex-start', color: '#F2FFF7', fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  pinesList: { width: '100%', gap: 10 },
  pinCard: { backgroundColor: '#0F1E14', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#1E3A2A', gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pinZona: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pinZonaText: { color: '#2DD4BF', fontSize: 11, fontWeight: '700' },
  pinSev: { color: '#F59E0B', fontSize: 10 },
  pinTitulo: { color: '#F2FFF7', fontSize: 13, fontWeight: '600' },
  pinObs: { color: '#88B59A', fontSize: 11 },
  deleteBtn: { alignSelf: 'flex-end', marginTop: 4 },
  deleteText: { color: '#EF4444', fontSize: 10, fontWeight: '600' },
});
