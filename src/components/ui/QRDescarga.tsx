// Componente QR para la página web de SISGESST
// Muestra un modal/tarjeta con código QR apuntando a la URL de descarga del .apk
// Compatible con la paleta de SISGESST y listo para usar en la web (React Native Web compatible)

import { View, Text, TouchableOpacity, StyleSheet, Modal, Image, ActivityIndicator } from 'react-native';
import { useColorScheme } from 'nativewind';
import { Smartphone, Download, X, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react-native';
import { useState, useEffect } from 'react';
import * as Linking from 'expo-linking';

interface QRDescargaProps {
  /** URL directa del .apk (ej. GitHub Releases) */
  apkUrl: string;
  /** Versión de la app */
  version: string;
  /** Tamaño del QR en px */
  size?: number;
  /** Título personalizado */
  titulo?: string;
  /** Visible inicialmente */
  visible?: boolean;
  /** Callback al cerrar */
  onClose?: () => void;
  /** Callback al copiar enlace */
  onCopy?: (url: string) => void;
}

export function QRDescarga({
  apkUrl,
  version,
  size = 220,
  titulo = 'Descargar SISGESST Mobile',
  visible = true,
  onClose,
  onCopy,
}: QRDescargaProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [qrError, setQrError] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  // Generar QR 100% local con qrcode (zero-network)
  useEffect(() => {
    const generateQR = async () => {
      try {
        const QRCodeLib = await import('qrcode');
        const dataUrl = await QRCodeLib.toDataURL(apkUrl, {
          width: size,
          margin: 2,
          color: {
            dark: '#050B07',
            light: isDark ? '#0F1E14' : '#ECFDF5',
          },
          errorCorrectionLevel: 'M',
        });
        setQrDataUrl(dataUrl);
      } catch {
        setQrError(true);
      }
    };
    generateQR();
  }, [apkUrl, size, isDark]);

  const handleCopy = () => {
    if (onCopy) onCopy(apkUrl);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const handleOpenExternal = () => {
    if (typeof window !== 'undefined' && window.open) {
      window.open(apkUrl, '_blank');
    } else {
      Linking.openURL(apkUrl).catch(() => {});
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent={true} onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} onPress={onClose} activeOpacity={1} />
      <View style={[styles.modal, { width: size + 64 }]}>
        <View style={styles.header}>
          <Text style={styles.title}>{titulo}</Text>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
            <X size={24} color={isDark ? '#88B59A' : '#6B8E7A'} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={[styles.qrContainer, { backgroundColor: isDark ? '#050B07' : '#F2FFF7' }]}>
            {qrError ? (
              <View style={styles.qrError}>
                <AlertCircle size={48} color="#EF4444" />
                <Text style={styles.qrErrorText}>Error generando QR</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={() => setQrError(false)} activeOpacity={0.8}>
                  <Text style={styles.retryBtnText}>Reintentar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {qrDataUrl ? (
                  <Image
                    source={{ uri: qrDataUrl }}
                    style={[styles.qrImage, { width: size, height: size }]}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.qrLoading}>
                    <ActivityIndicator size="large" color="#22C55E" />
                    <Text style={styles.loadingText}>Generando código QR...</Text>
                  </View>
                )}
              </>
            )}
          </View>

          <View style={styles.info}>
            <View style={styles.versionRow}>
              <Smartphone size={18} color="#2DD4BF" style={{ marginRight: 8 }} />
              <Text style={styles.versionText}>SISGESST Mobile v{version}</Text>
            </View>
            <Text style={styles.descText}>
              Escanea con la cámara de tu Android para descargar el APK directamente.
              Requiere permitir "Instalar apps desconocidas" en ajustes.
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.copyBtn]}
              onPress={handleCopy}
              activeOpacity={0.9}
            >
              <Text style={styles.actionBtnText}>{copiado ? '¡Copiado!' : 'Copiar enlace APK'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.openBtn]}
              onPress={handleOpenExternal}
              activeOpacity={0.9}
            >
              <ExternalLink size={18} color="#050B07" style={{ marginRight: 6 }} />
              <Text style={styles.actionBtnText}>Abrir en navegador</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.installSteps}>
            <Text style={styles.stepsTitle}>Pasos de instalación:</Text>
            <View style={styles.stepsList}>
              {INSTALL_STEPS.map((step, i) => (
                <View key={i} style={styles.stepItem}>
                  <View style={styles.stepNumber}>{i + 1}</View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const INSTALL_STEPS = [
  'Toca "Descargar APK" o abre el enlace en el navegador.',
  'Si aparece aviso de seguridad, toca "Descargar de todos modos".',
  'Abre el archivo .apk descargado desde notificaciones o Archivos.',
  'Permite "Instalar apps desconocidas" para tu navegador/gestor.',
  'Toca "Instalar" y abre la app SISGESST.',
];

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(5,11,7,0.85)' },
  modal: { backgroundColor: '#0F1E14', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#1E3A2A', alignSelf: 'center', margin: 20, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { color: '#F2FFF7', fontSize: 18, fontWeight: '700' },
  closeBtn: { padding: 4 },
  content: { gap: 16 },
  qrContainer: { alignItems: 'center', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#1E3A2A' },
  qrImage: { borderRadius: 8 },
  qrLoading: { alignItems: 'center', gap: 10, padding: 20 },
  loadingText: { color: '#88B59A', fontSize: 12 },
  qrError: { alignItems: 'center', gap: 10, padding: 20 },
  qrErrorText: { color: '#EF4444', fontSize: 14, fontWeight: '600' },
  retryBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#22C55E', borderRadius: 8 },
  retryBtnText: { color: '#050B07', fontWeight: '700' },
  info: { gap: 8 },
  versionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  versionText: { color: '#F2FFF7', fontSize: 14, fontWeight: '700' },
  descText: { color: '#88B59A', fontSize: 11, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  copyBtn: { backgroundColor: '#22C55E' },
  openBtn: { backgroundColor: '#2DD4BF' },
  actionBtnText: { color: '#050B07', fontSize: 14, fontWeight: '700' },
  installSteps: { paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1E3A2A', gap: 8 },
  stepsTitle: { color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  stepsList: { gap: 8 },
  stepItem: { flexDirection: 'row', gap: 10 },
  stepNumber: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepText: { color: '#CCE8DC', fontSize: 12, flex: 1, lineHeight: 18 },
});