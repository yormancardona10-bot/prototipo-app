// Tarjeta HUD flotante de una zona de planta: peligros activos GTC-45, Inspección Rápida
// y Simulador What-If (simularMitigacionGtc45) aplicado al peligro más crítico.

import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ClipboardList, FlaskConical, ShieldAlert, X } from 'lucide-react-native';
import type { ZonaPlanta } from '@/data/zonasPlanta';
import type { RiesgoZona } from '@/utils/riesgoZonas';
import {
  colorHexNivelRiesgo,
  planControles,
  simularMitigacionGtc45,
} from '@/utils/calculos';
import { formatearEntero } from '@/utils/formato';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import type { TipoControl } from '@/types/sst';

interface Props {
  zona: ZonaPlanta;
  riesgo: RiesgoZona;
  onCerrar: () => void;
  onInspeccionRapida: () => void;
  onMedir: (tipo: TipoControl | null) => void;
}

export function TarjetaZonaHud({ zona, riesgo, onCerrar, onInspeccionRapida, onMedir }: Props) {
  const [verWhatIf, setVerWhatIf] = useState(false);
  const [control, setControl] = useState<TipoControl | null>(null);

  const principal = riesgo.peligros[0];
  const controles = useMemo(
    () => planControles('I', principal?.peligro.categoria),
    [principal?.peligro.categoria]
  );
  const sim = useMemo(
    () =>
      principal
        ? simularMitigacionGtc45(principal.peligro.nd, principal.peligro.ne, principal.peligro.nc, control)
        : null,
    [principal, control]
  );

  const elegir = (tipo: TipoControl) => {
    const nuevo = control === tipo ? null : tipo;
    setControl(nuevo);
    onMedir(nuevo);
  };

  return (
    <View style={[styles.tarjeta, { borderColor: `${riesgo.color}88` }]}>
      <View style={styles.fila}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.etiqueta, { color: riesgo.color }]}>{riesgo.etiqueta.toUpperCase()}</Text>
          <Text style={styles.titulo}>{zona.nombre}</Text>
          <Text style={styles.desc}>{zona.descripcion}</Text>
        </View>
        <TouchableOpacity onPress={onCerrar} style={styles.cerrar} accessibilityLabel="Cerrar tarjeta de zona">
          <X size={16} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {riesgo.peligros.length === 0 ? (
        <Text style={styles.vacio}>No hay peligros GTC-45 valorados en esta zona para la empresa activa.</Text>
      ) : (
        <View style={{ gap: 6 }}>
          {riesgo.peligros.slice(0, 4).map((v) => {
            const hex = colorHexNivelRiesgo(v.nivelId);
            return (
              <View key={v.peligro.id} style={[styles.peligro, { borderLeftColor: hex }]}>
                <ShieldAlert size={13} color={hex} />
                <Text style={styles.peligroTxt} numberOfLines={2}>{v.peligro.descripcion}</Text>
                <Text style={[styles.nr, { color: hex }]}>NR {formatearEntero(v.nr)}</Text>
              </View>
            );
          })}
          {riesgo.peligros.length > 4 && (
            <Text style={styles.mas}>+{riesgo.peligros.length - 4} peligros más</Text>
          )}
        </View>
      )}

      <View style={styles.acciones}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimario]} onPress={onInspeccionRapida} activeOpacity={0.85}>
          <ClipboardList size={14} color="#050B07" />
          <Text style={styles.btnPrimarioTxt}>Inspección rápida</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, verWhatIf && styles.btnActivo]}
          onPress={() => setVerWhatIf((v) => !v)}
          disabled={!principal}
          activeOpacity={0.85}
        >
          <FlaskConical size={14} color={principal ? '#A3E635' : '#475569'} />
          <Text style={[styles.btnTxt, !principal && { color: '#475569' }]}>What-If</Text>
        </TouchableOpacity>
      </View>

      {verWhatIf && principal && sim && (
        <View style={styles.whatIf}>
          <Text style={styles.whatIfTitulo} numberOfLines={1}>
            Punto crítico: {principal.peligro.descripcion}
          </Text>
          <View style={styles.chips}>
            {controles.map((c) => (
              <TouchableOpacity
                key={c.tipo}
                style={[styles.chip, control === c.tipo && styles.chipActivo]}
                onPress={() => elegir(c.tipo)}
              >
                <Text style={[styles.chipTxt, control === c.tipo && { color: '#050B07' }]}>
                  {c.nombre.replace(/^\d\. /, '')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.fila}>
            <Text style={styles.nrBase}>NR {formatearEntero(sim.base.nr)}</Text>
            <Text style={styles.flecha}>→</Text>
            <Text style={[styles.nrBase, { color: colorHexNivelRiesgo(sim.residual.nivel.id) }]}>
              NR {formatearEntero(sim.residual.nr)} (Nivel {sim.residual.nivel.id})
            </Text>
          </View>
          <BarraSegmentadaHud
            porcentaje={sim.reduccionPct}
            color={colorHexNivelRiesgo(sim.residual.nivel.id)}
            segmentos={14}
            alto={6}
          />
          <Text style={styles.desc}>Reducción proyectada: {sim.reduccionPct}%</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: 'rgba(7, 19, 12, 0.96)',
    borderRadius: 16,
    borderWidth: 1.3,
    padding: 14,
    gap: 10,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  etiqueta: { fontSize: 9.5, fontWeight: '900', letterSpacing: 0.6 },
  titulo: { color: '#F2FFF7', fontSize: 17, fontWeight: '800' },
  desc: { color: '#88B59A', fontSize: 11 },
  cerrar: { padding: 6 },
  vacio: { color: '#9EC5B0', fontSize: 12 },
  peligro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#060E09',
    padding: 9,
    borderRadius: 9,
    borderLeftWidth: 3,
  },
  peligroTxt: { flex: 1, color: '#E2F1E8', fontSize: 12 },
  nr: { fontSize: 11, fontWeight: '900', fontFamily: 'monospace' },
  mas: { color: '#6B8E7A', fontSize: 10.5 },
  acciones: { flexDirection: 'row', gap: 8 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    backgroundColor: '#050B07',
  },
  btnPrimario: { backgroundColor: '#A3E635', borderColor: '#A3E635' },
  btnPrimarioTxt: { color: '#050B07', fontSize: 12, fontWeight: '900' },
  btnActivo: { borderColor: '#A3E635', backgroundColor: 'rgba(163, 230, 53, 0.14)' },
  btnTxt: { color: '#ECFCCB', fontSize: 12, fontWeight: '800' },
  whatIf: { backgroundColor: '#060E09', borderRadius: 11, padding: 11, gap: 8, borderWidth: 1, borderColor: '#1B3526' },
  whatIfTitulo: { color: '#CCE8DC', fontSize: 11, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#1E3A2A', backgroundColor: '#050B07' },
  chipActivo: { backgroundColor: '#A3E635', borderColor: '#A3E635' },
  chipTxt: { color: '#A7C4B5', fontSize: 10.5, fontWeight: '800' },
  nrBase: { color: '#F2FFF7', fontSize: 13, fontWeight: '900', fontFamily: 'monospace' },
  flecha: { color: '#88B59A', fontSize: 14 },
});
