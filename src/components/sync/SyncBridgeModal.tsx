// Modal táctico del Puente de Sincronización Offline: QR compacto, JSON firmado e importación.

import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import { Download, FileJson, QrCode, Share2, ShieldCheck, X } from 'lucide-react-native';
import { useSstStore } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import { crearResumenQr, firmarPaquete, validarPaqueteImportado } from '@/utils/syncBridge';

type Modo = 'qr' | 'json' | 'importar';

interface Props {
  visible: boolean;
  onCerrar: () => void;
}

export function SyncBridgeModal({ visible, onCerrar }: Props) {
  const { ligero, exito, advertencia } = useHaptics();
  const estado = useSstStore((s) => s.estado);
  const hallazgos = useSstStore((s) => s.hallazgos);
  const generarPaqueteSync = useSstStore((s) => s.generarPaqueteSync);
  const marcarColaExportada = useSstStore((s) => s.marcarColaExportada);
  const despachar = useSstStore((s) => s.despachar);

  const [modo, setModo] = useState<Modo>('qr');
  const [textoImport, setTextoImport] = useState('');
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);

  // El paquete se recalcula solo mientras el modal está visible.
  const paquete = useMemo(
    () => (visible ? firmarPaquete(generarPaqueteSync(), estado) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, estado, hallazgos]
  );
  const resumenQr = useMemo(() => (paquete ? crearResumenQr(paquete) : ''), [paquete]);
  const json = useMemo(() => (paquete ? JSON.stringify(paquete, null, 2) : ''), [paquete]);

  const cambiarModo = (m: Modo) => {
    ligero();
    setModo(m);
    setMensaje(null);
  };

  const compartir = async () => {
    if (!paquete) return;
    try {
      await Share.share({ title: 'SISGESST Sync', message: JSON.stringify(paquete) });
      await marcarColaExportada();
      exito();
    } catch {
      advertencia();
    }
  };

  const importar = () => {
    const r = validarPaqueteImportado(textoImport.trim());
    if (!r.ok) {
      advertencia();
      setMensaje({ ok: false, texto: r.error });
      return;
    }
    const { cuerpo } = r.paquete;
    if (cuerpo.empresaActiva.id !== estado.empresaActivaId) {
      advertencia();
      setMensaje({
        ok: false,
        texto: `El paquete pertenece a «${cuerpo.empresaActiva.nombre}». Activa esa empresa antes de importar.`,
      });
      return;
    }
    let aplicados = 0;
    for (const item of cuerpo.evaluacionesEstandar) {
      const ev = estado.evaluaciones.find(
        (e) => e.empresaId === estado.empresaActivaId && e.estandarId === item.estandarId
      );
      if (ev && ev.estado !== item.estado) {
        despachar({ tipo: 'marcarEstandar', evaluacionId: ev.id, estado: item.estado });
        aplicados += 1;
      }
    }
    exito();
    setMensaje({ ok: true, texto: `Importación verificada (checksum OK). ${aplicados} estándares actualizados.` });
    setTextoImport('');
  };

  const TABS: Array<{ id: Modo; label: string; Icono: typeof QrCode }> = [
    { id: 'qr', label: 'QR', Icono: QrCode },
    { id: 'json', label: 'JSON', Icono: FileJson },
    { id: 'importar', label: 'Importar', Icono: Download },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <SafeAreaView style={styles.panel} edges={['bottom']}>
          <View style={styles.fila}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tag}>PUENTE OFFLINE · SIN INTERNET</Text>
              <Text style={styles.titulo}>Sincronización App ↔ Web</Text>
            </View>
            <TouchableOpacity onPress={onCerrar} style={styles.cerrar} accessibilityLabel="Cerrar sincronización">
              <X size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            {TABS.map(({ id, label, Icono }) => (
              <TouchableOpacity key={id} style={[styles.tab, modo === id && styles.tabActivo]} onPress={() => cambiarModo(id)}>
                <Icono size={14} color={modo === id ? '#050B07' : '#88B59A'} />
                <Text style={[styles.tabTxt, modo === id && { color: '#050B07' }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView contentContainerStyle={{ gap: 12 }} showsVerticalScrollIndicator={false}>
            {modo === 'qr' && paquete && (
              <View style={styles.centro}>
                <View style={styles.qrCaja}>
                  <QRCode value={resumenQr} size={210} backgroundColor="#FFFFFF" color="#050B07" ecl="L" />
                </View>
                <Text style={styles.ayuda}>
                  Resumen compacto: empresa, cumplimiento PHVA ({paquete.cuerpo.resumenPhva.puntajeGlobal ?? '—'}%) y hallazgos críticos.
                  Escanéalo desde el prototipo web.
                </Text>
                <View style={styles.firma}>
                  <ShieldCheck size={13} color="#A3E635" />
                  <Text style={styles.firmaTxt}>checksum {paquete.firma.checksum} · {paquete.firma.firmadoEn.slice(0, 19)}</Text>
                </View>
              </View>
            )}

            {modo === 'json' && paquete && (
              <>
                <ScrollView style={styles.jsonCaja} nestedScrollEnabled>
                  <Text style={styles.jsonTxt}>{json}</Text>
                </ScrollView>
                <TouchableOpacity style={styles.primario} onPress={compartir} activeOpacity={0.9}>
                  <Share2 size={16} color="#050B07" />
                  <Text style={styles.primarioTxt}>Compartir paquete firmado</Text>
                </TouchableOpacity>
              </>
            )}

            {modo === 'importar' && (
              <>
                <Text style={styles.ayuda}>
                  Pega el JSON firmado generado por la web o por otro dispositivo. Se valida el checksum antes de actualizar los estándares.
                </Text>
                <TextInput
                  style={styles.entrada}
                  multiline
                  value={textoImport}
                  onChangeText={setTextoImport}
                  placeholder='{"cuerpo":{...},"firma":{...}}'
                  placeholderTextColor="#6B8E7A"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={[styles.primario, textoImport.trim().length === 0 && { opacity: 0.45 }]}
                  onPress={importar}
                  disabled={textoImport.trim().length === 0}
                  activeOpacity={0.9}
                >
                  <Download size={16} color="#050B07" />
                  <Text style={styles.primarioTxt}>Validar e importar</Text>
                </TouchableOpacity>
              </>
            )}

            {mensaje && (
              <Text style={[styles.mensaje, { color: mensaje.ok ? '#A3E635' : '#FCA5A5', borderColor: mensaje.ok ? '#A3E635' : '#EF4444' }]}>
                {mensaje.texto}
              </Text>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'flex-end' },
  panel: {
    backgroundColor: '#08130C',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1.5,
    borderColor: '#22C55E66',
    padding: 18,
    maxHeight: '88%',
    gap: 12,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { color: '#2DD4BF', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  titulo: { color: '#F2FFF7', fontSize: 17, fontWeight: '800' },
  cerrar: { padding: 6 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: '#1E3A2A', backgroundColor: '#050B07' },
  tabActivo: { backgroundColor: '#A3E635', borderColor: '#A3E635' },
  tabTxt: { color: '#88B59A', fontSize: 12, fontWeight: '800' },
  centro: { alignItems: 'center', gap: 12 },
  qrCaja: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 14 },
  ayuda: { color: '#9EC5B0', fontSize: 11.5, lineHeight: 16, textAlign: 'center' },
  firma: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  firmaTxt: { color: '#A3E635', fontSize: 10, fontFamily: 'monospace' },
  jsonCaja: { backgroundColor: '#030805', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#1B3526', maxHeight: 300 },
  jsonTxt: { color: '#A3E635', fontSize: 10, fontFamily: 'monospace', lineHeight: 14 },
  primario: { backgroundColor: '#A3E635', paddingVertical: 13, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  primarioTxt: { color: '#050B07', fontSize: 14, fontWeight: '900' },
  entrada: { minHeight: 140, backgroundColor: '#030805', borderRadius: 12, borderWidth: 1, borderColor: '#1E3A2A', padding: 12, color: '#F2FFF7', fontSize: 11, fontFamily: 'monospace', textAlignVertical: 'top' },
  mensaje: { fontSize: 12, fontWeight: '700', borderWidth: 1, borderRadius: 10, padding: 10 },
});
