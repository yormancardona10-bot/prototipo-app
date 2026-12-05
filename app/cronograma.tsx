'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Save } from 'lucide-react-native';
import { usePermisos, useSstStore } from '@/stores/useSstStore';
import {
  filasCronogramaDeEmpresa,
  resumirCronograma,
  siguienteEstadoCelda,
} from '@/utils/calculos';
import { MESES } from '@/constants/normativa';
import { formatearPorcentaje } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import {
  BotonResorteMatrix,
  EncabezadoMatrix,
  TarjetaHairlineMatrix,
} from '@/components/ui/ComponentesMatrixUi';
import type { EstadoCelda, FilaCronograma, Mes } from '@/types/sst';

export default function CronogramaScreen() {
  const { ligero, exito, advertencia } = useHaptics();
  const estado = useSstStore((s) => s.estado);
  const despachar = useSstStore((s) => s.despachar);
  const permisos = usePermisos();

  const filasGuardadas = useMemo(
    () => filasCronogramaDeEmpresa(estado, estado.empresaActivaId),
    [estado]
  );

  const [filas, setFilas] = useState<FilaCronograma[]>(filasGuardadas);
  useEffect(() => {
    setFilas(filasGuardadas);
  }, [filasGuardadas]);

  const resumen = useMemo(() => resumirCronograma(filas), [filas]);

  const alternarCelda = (filaId: string, mesId: Mes) => {
    if (!permisos.editarCronograma) {
      advertencia();
      Alert.alert('Solo lectura', 'Tu rol actual no permite modificar el cronograma.');
      return;
    }
    setFilas((prev) =>
      prev.map((f) => {
        if (f.id !== filaId) return f;
        const siguiente = siguienteEstadoCelda(f.meses[mesId]);
        return { ...f, meses: { ...f.meses, [mesId]: siguiente } };
      })
    );
    ligero();
  };

  const guardarCambios = () => {
    if (!permisos.editarCronograma) return;
    despachar({ tipo: 'guardarCronograma', filas });
    exito();
    Alert.alert('Cronograma guardado', 'El plan anual quedó persistido localmente.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <EncabezadoMatrix
          contexto="N-06 · CRONOGRAMA ANUAL SST"
          titulo="Plan de Trabajo"
          derecha={
            <BotonResorteMatrix
              texto="Guardar"
              icono={<Save size={14} color="#041008" />}
              compacto
              deshabilitado={!permisos.editarCronograma}
              onPress={guardarCambios}
            />
          }
        />

        <TarjetaHairlineMatrix colorAcento="#A3E635">
          <Text style={styles.cardTitle}>Ejecución Anual Consolidada</Text>
          <View style={styles.kpiRow}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiValue}>{formatearPorcentaje(resumen.porcentajeEjecucion)}</Text>
              <Text style={styles.kpiLabel}>Ejecución</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={[styles.kpiValue, { color: '#EF4444' }]}>
                {formatearPorcentaje(resumen.porcentajeAtraso)}
              </Text>
              <Text style={styles.kpiLabel}>Atraso</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={[styles.kpiValue, { color: '#2DD4BF' }]}>{resumen.programadas}</Text>
              <Text style={styles.kpiLabel}>Programadas</Text>
            </View>
          </View>
          <BarraSegmentadaHud
            porcentaje={resumen.porcentajeEjecucion}
            color="#22C55E"
            segmentos={14}
            alto={7}
          />
        </TarjetaHairlineMatrix>

        <Text style={styles.sectionTitle}>Actividades Programadas ({filas.length})</Text>
        <View style={{ gap: 10 }}>
          {filas.map((fila) => (
            <TarjetaHairlineMatrix key={fila.id}>
              <Text style={styles.filaNombre}>{fila.nombre}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingVertical: 2 }}
              >
                {MESES.map((m) => {
                  const st = fila.meses[m.id];
                  return (
                    <TouchableOpacity
                      key={m.id}
                      style={[styles.celda, getCeldaStyle(st)]}
                      onPress={() => alternarCelda(fila.id, m.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.celdaMes}>{m.corto}</Text>
                      <Text style={[styles.celdaSymbol, getSymbolStyle(st)]}>
                        {getCeldaSimbolo(st)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </TarjetaHairlineMatrix>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getCeldaSimbolo(st: EstadoCelda): string {
  if (st === 'planeado') return 'P';
  if (st === 'ejecutado') return '✓';
  if (st === 'atrasado') return '!';
  return '·';
}

function getCeldaStyle(st: EstadoCelda): ViewStyle {
  if (st === 'planeado') return { backgroundColor: '#38BDF820', borderColor: '#38BDF8' };
  if (st === 'ejecutado') return { backgroundColor: '#22C55E20', borderColor: '#22C55E' };
  if (st === 'atrasado') return { backgroundColor: '#EF444420', borderColor: '#EF4444' };
  return { backgroundColor: '#050B07', borderColor: '#1E3A2A' };
}

function getSymbolStyle(st: EstadoCelda): TextStyle {
  if (st === 'planeado') return { color: '#38BDF8', fontWeight: '900' };
  if (st === 'ejecutado') return { color: '#22C55E', fontWeight: '900' };
  if (st === 'atrasado') return { color: '#EF4444', fontWeight: '900' };
  return { color: '#88B59A' };
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 14 },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiBox: {
    flex: 1,
    backgroundColor: '#050B07',
    borderRadius: 11,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 2,
  },
  kpiValue: { color: '#22C55E', fontSize: 18, fontWeight: '900', fontFamily: 'monospace' },
  kpiLabel: { color: '#88B59A', fontSize: 9.5, fontWeight: '700', textTransform: 'uppercase' },
  sectionTitle: {
    color: '#F2FFF7',
    fontSize: 12.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  filaNombre: { color: '#F2FFF7', fontSize: 13.5, fontWeight: '700' },
  celda: {
    width: 44,
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  celdaMes: { color: '#88B59A', fontSize: 9.5, fontWeight: '700' },
  celdaSymbol: { fontSize: 14, fontFamily: 'monospace' },
});
