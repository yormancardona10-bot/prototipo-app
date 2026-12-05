'use client';

import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileJson,
  Save,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import { useEmpresaActiva, useSstStore } from '@/stores/useSstStore';
import {
  ESCALA_PROBABILIDAD,
  NIVELES_CONSECUENCIA,
  NIVELES_DEFICIENCIA,
  NIVELES_EXPOSICION,
} from '@/constants/normativa';
import {
  calcularRiesgo,
  clasificarAceptabilidadGtc45,
  colorHexNivelRiesgo,
  planControles,
} from '@/utils/calculos';
import { formatearEntero } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import type { CategoriaPeligro, HallazgoCampo } from '@/types/sst';

const CATEGORIAS: { value: CategoriaPeligro; label: string; icon: string }[] = [
  { value: 'mecanico', label: 'Mecánico', icon: '⚙️' },
  { value: 'electrico', label: 'Eléctrico', icon: '⚡' },
  { value: 'fisico', label: 'Físico', icon: '🌡️' },
  { value: 'quimico', label: 'Químico', icon: '🧪' },
  { value: 'biologico', label: 'Biológico', icon: '🦠' },
  { value: 'ergonomico', label: 'Ergonómico', icon: '🧍' },
  { value: 'psicosocial', label: 'Psicosocial', icon: '🧠' },
  { value: 'locativo', label: 'Locativo', icon: '🏗️' },
  { value: 'publico', label: 'Público', icon: '👥' },
  { value: 'transito', label: 'Tránsito', icon: '🚛' },
];

const PLANTILLAS_RAPIDAS = [
  {
    titulo: 'Prensa sin guarda',
    categoria: 'mecanico' as CategoriaPeligro,
    descripcion: 'Falta guarda física interbloqueada en zona de troquelado de prensa hidráulica.',
    ubicacion: 'Planta Corte · Línea 2, Prensa #3',
    nd: 10,
    ne: 3,
    nc: 60,
  },
  {
    titulo: 'Tablero sin LOTO',
    categoria: 'electrico' as CategoriaPeligro,
    descripcion: 'Gabinete de media tensión sin candado de bloqueo/etiquetado ni señalización de arco.',
    ubicacion: 'Subestación Principal · Celda B',
    nd: 6,
    ne: 3,
    nc: 60,
  },
  {
    titulo: 'Pasillo obstruido',
    categoria: 'locativo' as CategoriaPeligro,
    descripcion: 'Estibas invaden ruta de evacuación y gabinete contra incendios.',
    ubicacion: 'Bodega Logística · Pasillo Norte',
    nd: 6,
    ne: 2,
    nc: 25,
  },
];

const SEVERIDADES = [
  { value: 'critica', label: 'Crítica', color: '#EF4444', desc: 'Nivel I · Intervención ya' },
  { value: 'alta', label: 'Alta', color: '#F97316', desc: 'Nivel II · Urgente' },
  { value: 'media', label: 'Media', color: '#F59E0B', desc: 'Nivel III · Mejorable' },
  { value: 'baja', label: 'Baja', color: '#22C55E', desc: 'Nivel IV · Seguimiento' },
] as const;

const NODOS = [
  { id: 'gtc45', label: 'N-04 Laboratorio GTC-45' },
  { id: 'gemelo', label: 'N-02 Gemelo Digital 3D' },
  { id: 'procesos', label: 'N-03 Procesos y Matriz Legal' },
  { id: 'phva', label: 'N-05 Autoevaluación 0312' },
  { id: 'cronograma', label: 'N-06 Cronograma Anual' },
];

export default function InspeccionScreen() {
  const { ligero, medio, pesado, exito, advertencia } = useHaptics();

  const estado = useSstStore((s) => s.estado);
  const hallazgos = useSstStore((s) => s.hallazgos);
  const agregarHallazgo = useSstStore((s) => s.agregarHallazgo);
  const resolverHallazgo = useSstStore((s) => s.resolverHallazgo);
  const eliminarHallazgo = useSstStore((s) => s.eliminarHallazgo);
  const generarPaqueteSync = useSstStore((s) => s.generarPaqueteSync);
  const marcarColaExportada = useSstStore((s) => s.marcarColaExportada);
  const empresa = useEmpresaActiva();

  const [form, setForm] = useState({
    nodoId: 'gtc45',
    categoria: 'mecanico' as CategoriaPeligro,
    descripcion: '',
    ubicacion: '',
    severidad: 'alta' as 'critica' | 'alta' | 'media' | 'baja',
    nd: 6,
    ne: 3,
    nc: 25,
  });

  const [errores, setErrores] = useState<{ descripcion?: string; ubicacion?: string }>({});
  const [showNivelND, setShowNivelND] = useState(false);
  const [showNivelNE, setShowNivelNE] = useState(false);
  const [showNivelNC, setShowNivelNC] = useState(false);
  const [modalSyncVisible, setModalSyncVisible] = useState(false);

  const riesgo = useMemo(() => calcularRiesgo(form.nd, form.ne, form.nc), [form.nd, form.ne, form.nc]);
  const hexRiesgo = colorHexNivelRiesgo(riesgo.nivel.id);
  const aceptabilidad = useMemo(() => clasificarAceptabilidadGtc45(riesgo.nivel.id), [riesgo.nivel.id]);
  const controlesSugeridos = useMemo(
    () => planControles(riesgo.nivel.id, form.categoria),
    [riesgo.nivel.id, form.categoria]
  );

  const colaEmpresa = useMemo(
    () => hallazgos.filter((h) => h.empresaId === estado.empresaActivaId),
    [hallazgos, estado.empresaActivaId]
  );

  const jsonPreview = useMemo(
    () => (modalSyncVisible ? JSON.stringify(generarPaqueteSync(), null, 2) : ''),
    [modalSyncVisible, generarPaqueteSync]
  );

  const aplicarPlantilla = (tpl: (typeof PLANTILLAS_RAPIDAS)[number]) => {
    const r = calcularRiesgo(tpl.nd, tpl.ne, tpl.nc);
    const sevAuto =
      r.nivel.id === 'I' ? 'critica' : r.nivel.id === 'II' ? 'alta' : r.nivel.id === 'III' ? 'media' : 'baja';
    setForm({
      ...form,
      categoria: tpl.categoria,
      descripcion: tpl.descripcion,
      ubicacion: tpl.ubicacion,
      nd: tpl.nd,
      ne: tpl.ne,
      nc: tpl.nc,
      severidad: sevAuto,
    });
    setErrores({});
    medio();
  };

  const validarFormulario = () => {
    const nuevosErrores: { descripcion?: string; ubicacion?: string } = {};
    if (form.descripcion.trim().length < 10) {
      nuevosErrores.descripcion = 'Describe el hallazgo con al menos 10 caracteres.';
    }
    if (form.ubicacion.trim().length < 4) {
      nuevosErrores.ubicacion = 'Indica el área, línea o equipo exacto.';
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async () => {
    if (!validarFormulario()) {
      advertencia();
      return;
    }

    const ahora = new Date().toISOString();
    const controlTop = controlesSugeridos[0]?.tipo ?? 'ingenieria';
    const hallazgo: HallazgoCampo = {
      id: `hall-${Date.now()}`,
      empresaId: estado.empresaActivaId,
      nodoId: form.nodoId,
      categoria: form.categoria,
      descripcion: form.descripcion.trim(),
      ubicacion: form.ubicacion.trim(),
      severidad: form.severidad,
      fecha: ahora,
      actualizadoEn: ahora,
      resuelto: false,
      nd: form.nd,
      ne: form.ne,
      nc: form.nc,
      np: riesgo.np,
      nr: riesgo.nr,
      nivelRiesgo: riesgo.nivel.id,
      controlSugerido: controlTop,
      estadoSync: 'pendiente',
    };

    try {
      await agregarHallazgo(hallazgo);
      if (riesgo.nivel.id === 'I') pesado();
      else exito();
      setForm({ ...form, descripcion: '', ubicacion: '' });
      setErrores({});
    } catch {
      advertencia();
      Alert.alert('Error de almacenamiento', 'No se pudo escribir en la cola local.');
    }
  };

  const compartirPaqueteWeb = async () => {
    try {
      const paquete = JSON.stringify(generarPaqueteSync(), null, 2);
      await Share.share({
        title: `SISGESST Sync · ${empresa?.nombre ?? 'Campo'}`,
        message: paquete,
      });
      await marcarColaExportada();
      exito();
    } catch {
      advertencia();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTag}>OPERACIÓN OFFLINE-FIRST</Text>
              <Text style={styles.title}>Inspección en Campo</Text>
            </View>
            <TouchableOpacity
              style={styles.syncBtn}
              onPress={() => {
                medio();
                setModalSyncVisible(true);
              }}
              activeOpacity={0.85}
            >
              <FileJson size={15} color="#A3E635" />
              <Text style={styles.syncBtnText}>Sync Web ({colaEmpresa.length})</Text>
            </TouchableOpacity>
          </View>

          {/* Valoración GTC-45 en vivo */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Valoración GTC-45 en Sitio</Text>
            <Text style={styles.cardSubtitle}>{aceptabilidad.etiqueta}</Text>

            <View style={styles.riskDisplay}>
              <View style={[styles.riskLevelBadge, { backgroundColor: hexRiesgo }]}>
                <Text style={styles.riskLevelText}>Nivel {riesgo.nivel.id}</Text>
              </View>
              <View style={styles.riskMetrics}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>NP</Text>
                  <Text style={styles.metricValue}>{riesgo.np}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>NR</Text>
                  <Text style={[styles.metricValue, { color: hexRiesgo }]}>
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

            <BarraSegmentadaHud
              porcentaje={Math.min(100, (riesgo.nr / 1200) * 100)}
              color={hexRiesgo}
              segmentos={14}
              alto={6}
            />

            {controlesSugeridos[0] && (
              <View style={styles.sugerenciaBox}>
                <Sparkles size={14} color="#2DD4BF" />
                <Text style={styles.sugerenciaText}>
                  Control prioritario ({controlesSugeridos[0].nombre}): {controlesSugeridos[0].medida}
                </Text>
              </View>
            )}

            <View style={styles.sliders}>
              <NivelSelector
                label="ND — Deficiencia"
                value={form.nd}
                opciones={NIVELES_DEFICIENCIA as unknown as { valor: number; etiqueta: string; descripcion: string }[]}
                onChange={(v) => {
                  setForm({ ...form, nd: v });
                  ligero();
                }}
                show={showNivelND}
                onToggle={() => {
                  setShowNivelND(!showNivelND);
                  ligero();
                }}
                color="#A3E635"
              />
              <NivelSelector
                label="NE — Exposición"
                value={form.ne}
                opciones={NIVELES_EXPOSICION as unknown as { valor: number; etiqueta: string; descripcion: string }[]}
                onChange={(v) => {
                  setForm({ ...form, ne: v });
                  ligero();
                }}
                show={showNivelNE}
                onToggle={() => {
                  setShowNivelNE(!showNivelNE);
                  ligero();
                }}
                color="#2DD4BF"
              />
              <NivelSelector
                label="NC — Consecuencia"
                value={form.nc}
                opciones={NIVELES_CONSECUENCIA as unknown as { valor: number; etiqueta: string; descripcion: string }[]}
                onChange={(v) => {
                  setForm({ ...form, nc: v });
                  ligero();
                }}
                show={showNivelNC}
                onToggle={() => {
                  setShowNivelNC(!showNivelNC);
                  ligero();
                }}
                color="#F59E0B"
              />
            </View>
          </View>

          {/* Formulario estricto de Hallazgo */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Registro de Hallazgo</Text>
              <Text style={styles.empresaPill}>{empresa?.nombre ?? '—'}</Text>
            </View>

            {/* Plantillas rápidas de campo */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tplRow}>
              {PLANTILLAS_RAPIDAS.map((tpl) => (
                <TouchableOpacity
                  key={tpl.titulo}
                  style={styles.tplChip}
                  onPress={() => aplicarPlantilla(tpl)}
                >
                  <Text style={styles.tplChipText}>⚡ {tpl.titulo}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <SelectField
              label="Nodo Operativo Destino"
              value={NODOS.find((n) => n.id === form.nodoId)?.label ?? 'Seleccionar'}
              options={NODOS.map((n) => ({ label: n.label, value: n.id }))}
              selected={form.nodoId}
              onSelect={(v) => {
                setForm({ ...form, nodoId: v });
                ligero();
              }}
            />

            <SelectField
              label="Categoría de Peligro GTC-45"
              value={CATEGORIAS.find((c) => c.value === form.categoria)?.label ?? 'Seleccionar'}
              options={CATEGORIAS.map((c) => ({ label: `${c.icon} ${c.label}`, value: c.value }))}
              selected={form.categoria}
              onSelect={(v) => {
                setForm({ ...form, categoria: v as CategoriaPeligro });
                ligero();
              }}
            />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Descripción técnica del hallazgo *</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline, errores.descripcion && styles.inputError]}
                placeholder="Ej. Falta de guarda física en prensa hidráulica #3"
                placeholderTextColor="#6B8E7A"
                value={form.descripcion}
                onChangeText={(v) => {
                  setForm({ ...form, descripcion: v });
                  if (errores.descripcion) setErrores({ ...errores, descripcion: undefined });
                }}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
              {errores.descripcion && <Text style={styles.errorText}>{errores.descripcion}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Ubicación exacta / activo *</Text>
              <TextInput
                style={[styles.input, errores.ubicacion && styles.inputError]}
                placeholder="Ej. Planta 2 · Zona de corte · Prensa #3"
                placeholderTextColor="#6B8E7A"
                value={form.ubicacion}
                onChangeText={(v) => {
                  setForm({ ...form, ubicacion: v });
                  if (errores.ubicacion) setErrores({ ...errores, ubicacion: undefined });
                }}
              />
              {errores.ubicacion && <Text style={styles.errorText}>{errores.ubicacion}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Severidad de intervención</Text>
              <View style={styles.severidadGrid}>
                {SEVERIDADES.map((s) => (
                  <TouchableOpacity
                    key={s.value}
                    style={[
                      styles.severidadBtn,
                      {
                        borderColor: form.severidad === s.value ? s.color : '#1E3A2A',
                        backgroundColor: form.severidad === s.value ? `${s.color}20` : '#050B07',
                      },
                    ]}
                    onPress={() => {
                      setForm({ ...form, severidad: s.value });
                      medio();
                    }}
                  >
                    <View style={[styles.severidadDot, { backgroundColor: s.color }]} />
                    <Text style={styles.severidadLabel}>{s.label}</Text>
                    <Text style={styles.severidadDesc}>{s.desc}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} activeOpacity={0.9}>
              <Save size={18} color="#050B07" />
              <Text style={styles.saveBtnText}>Encolar Hallazgo Offline</Text>
            </TouchableOpacity>
          </View>

          {/* Cola Local de Sincronización Offline-First */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <ClipboardList size={17} color="#A3E635" />
                <Text style={styles.cardTitle}>Cola Local ({colaEmpresa.length})</Text>
              </View>
              {colaEmpresa.length > 0 && (
                <TouchableOpacity onPress={compartirPaqueteWeb}>
                  <Text style={styles.exportLink}>Exportar JSON →</Text>
                </TouchableOpacity>
              )}
            </View>

            {colaEmpresa.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Sin hallazgos pendientes en cola</Text>
                <Text style={styles.emptySub}>
                  Usa una plantilla rápida arriba para simular una inspección en segundos o registra un hallazgo nuevo.
                </Text>
                <View style={styles.emptyActions}>
                  {PLANTILLAS_RAPIDAS.slice(0, 2).map((tpl) => (
                    <TouchableOpacity
                      key={tpl.titulo}
                      style={styles.emptyBtn}
                      onPress={() => aplicarPlantilla(tpl)}
                    >
                      <Text style={styles.emptyBtnText}>Cargar «{tpl.titulo}»</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              <View style={{ gap: 9 }}>
                {colaEmpresa.map((item) => {
                  const hex = item.nivelRiesgo ? colorHexNivelRiesgo(item.nivelRiesgo) : '#F59E0B';
                  const hora = new Date(item.fecha).toLocaleTimeString('es-CO', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.colaItem,
                        { borderLeftColor: item.resuelto ? '#22C55E' : hex },
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <View style={styles.colaMetaTop}>
                          <Clock size={11} color="#88B59A" />
                          <Text style={styles.colaFecha}>{hora}</Text>
                          {item.nr != null && (
                            <Text style={[styles.colaNr, { color: hex }]}>
                              NR {item.nr} ({item.nivelRiesgo})
                            </Text>
                          )}
                        </View>
                        <View
                          style={[
                            styles.syncTag,
                            item.estadoSync === 'exportado' && styles.syncTagExportado,
                          ]}
                        >
                          <Text style={styles.syncTagText}>
                            {item.estadoSync === 'exportado' ? 'EXPORTADO' : 'PENDIENTE SYNC'}
                          </Text>
                        </View>
                      </View>

                      <Text
                        style={[
                          styles.colaDesc,
                          item.resuelto && { textDecorationLine: 'line-through', opacity: 0.65 },
                        ]}
                      >
                        {item.descripcion}
                      </Text>
                      <Text style={styles.colaUbicacion}>📍 {item.ubicacion}</Text>

                      <View style={styles.colaActions}>
                        <TouchableOpacity
                          style={[styles.colaBtn, item.resuelto && styles.colaBtnResuelto]}
                          onPress={async () => {
                            await resolverHallazgo(item.id);
                            exito();
                          }}
                        >
                          <CheckCircle2 size={13} color={item.resuelto ? '#22C55E' : '#A7C4B5'} />
                          <Text style={styles.colaBtnText}>
                            {item.resuelto ? 'Cerrado' : 'Marcar cerrado'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.deleteIconBtn}
                          onPress={async () => {
                            medio();
                            await eliminarHallazgo(item.id);
                          }}
                        >
                          <Trash2 size={14} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>

        {/* Modal de Vista Rápida JSON para Sincronizar con SISGESST Web */}
        <Modal
          visible={modalSyncVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalSyncVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalPanel}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.modalTag}>PAQUETE OFFLINE-FIRST</Text>
                  <Text style={styles.modalTitle}>Sincronización SISGESST Web</Text>
                </View>
                <TouchableOpacity onPress={() => setModalSyncVisible(false)} style={styles.closeBtn}>
                  <X size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.jsonBox}>
                <Text style={styles.jsonText}>{jsonPreview}</Text>
              </ScrollView>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={compartirPaqueteWeb}
                activeOpacity={0.9}
              >
                <Share2 size={17} color="#050B07" />
                <Text style={styles.saveBtnText}>Compartir / Exportar Paquete JSON</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function NivelSelector({
  label,
  value,
  opciones,
  onChange,
  show,
  onToggle,
  color,
}: {
  label: string;
  value: number;
  opciones: { valor: number; etiqueta: string; descripcion: string }[];
  onChange: (v: number) => void;
  show: boolean;
  onToggle: () => void;
  color: string;
}) {
  return (
    <View style={styles.sliderGroup}>
      <TouchableOpacity style={styles.sliderHeader} onPress={onToggle} activeOpacity={0.9}>
        <View style={styles.sliderLabel}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: color }} />
          <Text style={styles.sliderLabelText}>{label}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ color, fontWeight: '900', fontSize: 16, fontFamily: 'monospace' }}>
            {value}
          </Text>
          <Text style={{ color: '#88B59A', fontSize: 10.5 }}>
            {opciones.find((o) => o.valor === value)?.etiqueta}
          </Text>
        </View>
      </TouchableOpacity>

      {show && (
        <View style={styles.optionsList}>
          {opciones.map((op) => (
            <TouchableOpacity
              key={op.valor}
              style={[styles.option, { borderLeftColor: color }]}
              onPress={() => {
                onChange(op.valor);
                onToggle();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.optionLabel}>
                {op.etiqueta} ({op.valor})
              </Text>
              <Text style={styles.optionDesc}>{op.descripcion}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function SelectField({
  label,
  value,
  options,
  selected,
  onSelect,
}: {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  const [show, setShow] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.selectBtn}
        onPress={() => setShow(!show)}
        activeOpacity={0.85}
      >
        <Text style={{ color: '#F2FFF7', fontSize: 13.5, fontWeight: '600' }}>{value}</Text>
      </TouchableOpacity>
      {show && (
        <View style={styles.optionsList}>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.option,
                { borderLeftColor: selected === opt.value ? '#A3E635' : '#1E3A2A' },
                selected === opt.value && styles.optionActive,
              ]}
              onPress={() => {
                onSelect(opt.value);
                setShow(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.optionLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 15 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  headerTag: { color: '#2DD4BF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7 },
  title: { color: '#F2FFF7', fontSize: 21, fontWeight: '800', letterSpacing: -0.4 },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.5)',
  },
  syncBtnText: { color: '#A3E635', fontSize: 11, fontWeight: '800' },
  card: {
    backgroundColor: '#0D1B13',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#1E3A2A',
    gap: 12,
  },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  cardSubtitle: { color: '#88B59A', fontSize: 11, marginTop: -6 },
  empresaPill: { color: '#2DD4BF', fontSize: 10.5, fontWeight: '700' },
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
  riskLevelBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9 },
  riskLevelText: { color: '#050B07', fontSize: 15, fontWeight: '900' },
  riskMetrics: { flexDirection: 'row', gap: 14 },
  metric: { alignItems: 'center' },
  metricLabel: { color: '#88B59A', fontSize: 9.5, fontWeight: '700', textTransform: 'uppercase' },
  metricValue: { color: '#F2FFF7', fontSize: 20, fontWeight: '900', fontFamily: 'monospace' },
  metricProb: { color: '#2DD4BF', fontSize: 13, fontWeight: '800', marginTop: 3 },
  sugerenciaBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(45, 212, 191, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.28)',
  },
  sugerenciaText: { flex: 1, color: '#CCE8DC', fontSize: 11, lineHeight: 15 },
  sliders: { gap: 9 },
  sliderGroup: {
    backgroundColor: '#050B07',
    borderRadius: 10,
    padding: 11,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sliderLabelText: { color: '#F2FFF7', fontSize: 12.5, fontWeight: '700' },
  optionsList: { marginTop: 8, gap: 5 },
  option: { padding: 10, borderRadius: 8, borderLeftWidth: 3, backgroundColor: '#07120B' },
  optionActive: { backgroundColor: 'rgba(163, 230, 53, 0.14)' },
  optionLabel: { color: '#F2FFF7', fontSize: 12.5, fontWeight: '700' },
  optionDesc: { color: '#88B59A', fontSize: 10.5, marginTop: 2 },
  tplRow: { gap: 8 },
  tplChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#060E09',
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.35)',
  },
  tplChipText: { color: '#BEF264', fontSize: 11, fontWeight: '700' },
  field: { gap: 6 },
  fieldLabel: { color: '#E2F1E8', fontSize: 12, fontWeight: '700' },
  selectBtn: {
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#22C55E66',
    borderRadius: 10,
    padding: 12,
  },
  input: {
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
    borderRadius: 10,
    padding: 12,
    color: '#F2FFF7',
    fontSize: 13.5,
  },
  inputMultiline: { minHeight: 78 },
  inputError: { borderColor: '#EF4444' },
  errorText: { color: '#F87171', fontSize: 11, fontWeight: '600' },
  severidadGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  severidadBtn: {
    flex: 1,
    minWidth: '46%',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  severidadDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 4 },
  severidadLabel: { color: '#F2FFF7', fontSize: 12, fontWeight: '700' },
  severidadDesc: { color: '#88B59A', fontSize: 9.5, marginTop: 1, textAlign: 'center' },
  saveBtn: {
    backgroundColor: '#A3E635',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  saveBtnText: { color: '#050B07', fontSize: 14, fontWeight: '900' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  exportLink: { color: '#A3E635', fontSize: 11.5, fontWeight: '800' },
  emptyBox: {
    backgroundColor: '#060E09',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1B3526',
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { color: '#F2FFF7', fontSize: 13.5, fontWeight: '800' },
  emptySub: { color: '#88B59A', fontSize: 11.5, textAlign: 'center', lineHeight: 16 },
  emptyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  emptyBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
    borderWidth: 1,
    borderColor: '#A3E635',
  },
  emptyBtnText: { color: '#ECFCCB', fontSize: 11, fontWeight: '800' },
  colaItem: {
    backgroundColor: '#060E09',
    borderRadius: 11,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1B3526',
    borderLeftWidth: 3.5,
    gap: 5,
  },
  colaMetaTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  colaFecha: { color: '#88B59A', fontSize: 10.5, fontFamily: 'monospace' },
  colaNr: { fontSize: 10.5, fontWeight: '800', fontFamily: 'monospace' },
  syncTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
  },
  syncTagExportado: { backgroundColor: 'rgba(34, 197, 94, 0.18)' },
  syncTagText: { color: '#FDE68A', fontSize: 8.5, fontWeight: '900' },
  colaDesc: { color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  colaUbicacion: { color: '#9EC5B0', fontSize: 11 },
  colaActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  colaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#0D1B13',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  colaBtnResuelto: { borderColor: '#22C55E', backgroundColor: 'rgba(34, 197, 94, 0.12)' },
  colaBtnText: { color: '#E2F1E8', fontSize: 11, fontWeight: '700' },
  deleteIconBtn: { padding: 6 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'flex-end',
  },
  modalPanel: {
    backgroundColor: '#08130C',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1.5,
    borderColor: '#22C55E66',
    padding: 18,
    maxHeight: '82%',
    gap: 12,
  },
  modalTag: { color: '#2DD4BF', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  modalTitle: { color: '#F2FFF7', fontSize: 17, fontWeight: '800' },
  closeBtn: { padding: 6 },
  jsonBox: {
    backgroundColor: '#030805',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1B3526',
    maxHeight: 340,
  },
  jsonText: { color: '#A3E635', fontSize: 10.5, fontFamily: 'monospace', lineHeight: 15 },
});
