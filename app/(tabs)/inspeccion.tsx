'use client';

import { View, ScrollView, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useColorScheme } from 'nativewind';
import { Plus, Minus, Save, Camera, Mic, MapPin, AlertTriangle, CheckCircle2, X, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useSstStore, useEmpresaActiva } from '@/stores/useSstStore';
import { NIVELES_DEFICIENCIA, NIVELES_EXPOSICION, NIVELES_CONSECUENCIA, NIVELES_RIESGO, ESCALA_PROBABILIDAD, NOMBRE_CATEGORIA_PELIGRO } from '@/constants/normativa';
import { calcularRiesgo } from '@/utils/calculos';
import { formatearEntero } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import { useState, useMemo } from 'react';
import type { CategoriaPeligro } from '@/types/sst';

export default function InspeccionScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { ligero, medio, pesado, exito, advertencia } = useHaptics();

  const estado = useSstStore((s: any) => s.estado);
  const empresa = useEmpresaActiva();
  const agregarHallazgo = useSstStore((s: any) => s.agregarHallazgo);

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

  const [form, setForm] = useState({
    nodoId: 'gtc45',
    categoria: 'mecanico' as CategoriaPeligro,
    descripcion: '',
    ubicacion: '',
    severidad: 'media' as 'critica' | 'alta' | 'media' | 'baja',
    nd: 6,
    ne: 2,
    nc: 25,
  });

  const [showNivelND, setShowNivelND] = useState(false);
  const [showNivelNE, setShowNivelNE] = useState(false);
  const [showNivelNC, setShowNivelNC] = useState(false);
  const [showCategoria, setShowCategoria] = useState(false);
  const [showNodo, setShowNodo] = useState(false);

  const riesgo = useMemo(() => calcularRiesgo(form.nd, form.ne, form.nc), [form.nd, form.ne, form.nc]);
  const nivelRiesgo = NIVELES_RIESGO.find((n) => n.id === riesgo.nivel.id);

  const handleSubmit = async () => {
    if (!form.descripcion.trim() || !form.ubicacion.trim()) {
      Alert.alert('Campos requeridos', 'Completa la descripción y la ubicación del hallazgo.');
      advertencia();
      return;
    }

    const hallazgo = {
      id: `hall-${Date.now()}`,
      empresaId: estado.empresaActivaId,
      nodoId: form.nodoId,
      categoria: form.categoria,
      descripcion: form.descripcion.trim(),
      ubicacion: form.ubicacion.trim(),
      severidad: form.severidad,
      fecha: new Date().toISOString(),
      resuelto: false,
    };

    try {
      await agregarHallazgo(hallazgo);
      exito();
      setForm({ ...form, descripcion: '', ubicacion: '' });
      Alert.alert('Hallazgo registrado', 'El hallazgo se guardó localmente y se sincronizará en segundo plano.');
    } catch {
      Alert.alert('Error', 'No se pudo guardar el hallazgo. Intenta nuevamente.');
      advertencia();
    }
  };

  const SEVERIDADES = [
    { value: 'critica', label: 'Crítica', color: '#EF4444', desc: 'Nivel I - Intervención inmediata' },
    { value: 'alta', label: 'Alta', color: '#F97316', desc: 'Nivel II - Corrección urgente' },
    { value: 'media', label: 'Media', color: '#F59E0B', desc: 'Nivel III - Control específico' },
    { value: 'baja', label: 'Baja', color: '#22C55E', desc: 'Nivel IV - Seguimiento periódico' },
  ];

  const NODOS = [
    { id: 'panel', label: 'N-01 Panel de Mando' },
    { id: 'gemelo', label: 'N-02 Gemelo Digital 3D' },
    { id: 'procesos', label: 'N-03 Procesos y Matriz Legal' },
    { id: 'gtc45', label: 'N-04 Laboratorio GTC-45' },
    { id: 'phva', label: 'N-05 Autoevaluación 0312' },
    { id: 'cronograma', label: 'N-06 Cronograma Anual' },
    { id: 'indicadores', label: 'N-07 Indicadores SST' },
    { id: 'catalogos', label: 'N-08 Catálogos Maestros' },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>Inspección GTC-45</Text>
            <Text style={styles.subtitle}>Registro de hallazgos en campo</Text>
          </View>
          <View style={styles.empresaBadge}>
            <Text style={styles.empresaText}>{empresa?.nombre ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Simulador de Valoración GTC-45</Text>
          <Text style={styles.cardSubtitle}>Ajusta ND, NE y NC. El nivel de riesgo se recalcula en tiempo real.</Text>

          <View style={styles.riskDisplay}>
            <View style={[styles.riskLevelBadge, { backgroundColor: nivelRiesgo?.color || '#6B8E7A' }]}>
              <Text style={styles.riskLevelText}>Nivel {riesgo.nivel.id}</Text>
            </View>
            <View style={styles.riskMetrics}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>NP</Text>
                <Text style={styles.metricValue}>{riesgo.np}</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>NR</Text>
                <Text style={styles.metricValue}>{formatearEntero(riesgo.nr)}</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Prob.</Text>
                <Text style={styles.metricValue}>{ESCALA_PROBABILIDAD[riesgo.probabilidad].etiqueta}</Text>
              </View>
            </View>
          </View>

          <View style={styles.sliders}>
            <NivelSelector
              label="ND — Deficiencia"
              value={form.nd}
              opciones={NIVELES_DEFICIENCIA as unknown as { valor: number; etiqueta: string; descripcion: string }[]}
              onChange={(v) => { setForm({ ...form, nd: v }); ligero(); }}
              show={showNivelND}
              onToggle={() => { setShowNivelND(!showNivelND); ligero(); }}
              color="#22C55E"
            />
            <NivelSelector
              label="NE — Exposición"
              value={form.ne}
              opciones={NIVELES_EXPOSICION as unknown as { valor: number; etiqueta: string; descripcion: string }[]}
              onChange={(v) => { setForm({ ...form, ne: v }); ligero(); }}
              show={showNivelNE}
              onToggle={() => { setShowNivelNE(!showNivelNE); ligero(); }}
              color="#2DD4BF"
            />
            <NivelSelector
              label="NC — Consecuencia"
              value={form.nc}
              opciones={NIVELES_CONSECUENCIA as unknown as { valor: number; etiqueta: string; descripcion: string }[]}
              onChange={(v) => { setForm({ ...form, nc: v }); ligero(); }}
              show={showNivelNC}
              onToggle={() => { setShowNivelNC(!showNivelNC); ligero(); }}
              color="#F59E0B"
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Datos del Hallazgo</Text>

          <SelectField
            label="Nodo Operativo"
            value={NODOS.find((n) => n.id === form.nodoId)?.label ?? 'Seleccionar'}
            onPress={() => { setShowNodo(!showNodo); ligero(); }}
            options={NODOS.map((n) => ({ label: n.label, value: n.id }))}
            selected={form.nodoId}
            onSelect={(v) => { setForm({ ...form, nodoId: v }); setShowNodo(false); ligero(); }}
          />

          <SelectField
            label="Categoría de Peligro"
            value={CATEGORIAS.find((c) => c.value === form.categoria)?.label ?? 'Seleccionar'}
            onPress={() => { setShowCategoria(!showCategoria); ligero(); }}
            options={CATEGORIAS.map((c) => ({ label: `${c.icon} ${c.label}`, value: c.value }))}
            selected={form.categoria}
            onSelect={(v) => { setForm({ ...form, categoria: v as CategoriaPeligro }); setShowCategoria(false); ligero(); }}
          />

          <InputField
            label="Descripción del hallazgo"
            placeholder="Ej. Falta de guarda en prensa hidráulica"
            value={form.descripcion}
            onChangeText={(v) => setForm({ ...form, descripcion: v })}
            multiline
            numberOfLines={3}
          />

          <InputField
            label="Ubicación exacta"
            placeholder="Ej. Planta 2, zona de corte, prensa #3"
            value={form.ubicacion}
            onChangeText={(v) => setForm({ ...form, ubicacion: v })}
          />

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Severidad estimada</Text>
            <View style={styles.severidadGrid}>
              {SEVERIDADES.map((s) => (
                <TouchableOpacity
                  key={s.value}
                  style={[
                    styles.severidadBtn,
                    form.severidad === s.value && styles.severidadBtnActive,
                    { borderColor: s.color, ...(form.severidad === s.value ? { backgroundColor: `${s.color}20` } : {}) },
                  ]}
                  onPress={() => { setForm({ ...form, severidad: s.value as 'critica' | 'alta' | 'media' | 'baja' }); medio(); }}
                >
                  <View style={{ ...styles.severidadDot, backgroundColor: s.color }} />
                  <Text style={styles.severidadLabel}>{s.label}</Text>
                  <Text style={styles.severidadDesc}>{s.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} activeOpacity={0.9}>
          <Save size={20} color="#050B07" style={{ marginRight: 8 }} />
          <Text style={styles.saveBtnText}>Guardar Hallazgo Localmente</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Los hallazgos se guardan offline en AsyncStorage y se sincronizan al abrir la app.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Componentes auxiliares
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
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.sliderGroup}>
      <TouchableOpacity style={styles.sliderHeader} onPress={onToggle} activeOpacity={0.9}>
        <View style={styles.sliderLabel}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
          <Text style={styles.sliderLabelText}>{label}</Text>
        </View>
        <View style={styles.sliderValue}>
          <Text style={{ color, fontWeight: '700', fontSize: 18 }}>{value}</Text>
          <Text style={{ color: '#88B59A', fontSize: 10, marginLeft: 6 }}>{opciones.find((o) => o.valor === value)?.etiqueta}</Text>
        </View>
      </TouchableOpacity>

      {show && (
        <View style={styles.optionsList}>
          {opciones.map((op) => (
            <TouchableOpacity
              key={op.valor}
              style={[styles.option, { borderLeftColor: color }]}
              onPress={() => onChange(op.valor)}
              activeOpacity={0.8}
            >
              <Text style={styles.optionLabel}>{op.etiqueta}</Text>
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
  onPress,
  options,
  selected,
  onSelect,
}: {
  label: string;
  value: string;
  onPress: () => void;
  options: { label: string; value: string }[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [show, setShow] = useState(false);

  return (
    <View style={styles.field}>
      <TouchableOpacity style={[styles.selectBtn, { borderColor: isDark ? '#22C55E' : '#166534' }]} onPress={() => { setShow(!show); }} activeOpacity={0.9}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.selectContent}>
          <Text style={{ color: '#F2FFF7', flex: 1 }}>{value}</Text>
        </View>
      </TouchableOpacity>
      {show && (
        <View style={styles.optionsList}>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.option, selected === opt.value && styles.optionActive]}
              onPress={() => { onSelect(opt.value); setShow(false); }}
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

function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  multiline = false,
  numberOfLines = 1,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  multiline?: boolean;
  numberOfLines?: number;
}) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        placeholder={placeholder}
        placeholderTextColor="#6B8E7A"
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical="top"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 30, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLeft: { flex: 1 },
  title: { color: '#F2FFF7', fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#88B59A', fontSize: 11, marginTop: 2 },
  empresaBadge: { backgroundColor: '#22C55E20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#22C55E' },
  empresaText: { color: '#22C55E', fontSize: 11, fontWeight: '600' },
  card: { backgroundColor: '#0F1E14', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E3A2A' },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardSubtitle: { color: '#88B59A', fontSize: 11, marginBottom: 16 },
  riskDisplay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#050B07', borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#1E3A2A' },
  riskLevelBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  riskLevelText: { color: '#050B07', fontSize: 16, fontWeight: '800' },
  riskMetrics: { flexDirection: 'row', gap: 16 },
  metric: { alignItems: 'center' },
  metricLabel: { color: '#88B59A', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.1 },
  metricValue: { color: '#F2FFF7', fontSize: 24, fontWeight: '800', fontFamily: 'monospace' },
  sliders: { gap: 12 },
  sliderGroup: { backgroundColor: '#050B07', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#1E3A2A' },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sliderLabelText: { color: '#F2FFF7', fontSize: 13, fontWeight: '600' },
  sliderValue: { alignItems: 'flex-end' },
  optionsList: { marginTop: 8, gap: 4 },
  option: { padding: 12, borderRadius: 8, borderLeftWidth: 3, backgroundColor: '#050B07' },
  optionActive: { backgroundColor: '#22C55E15' },
  optionLabel: { color: '#F2FFF7', fontSize: 13, fontWeight: '500' },
  optionDesc: { color: '#88B59A', fontSize: 10, marginTop: 2 },
  field: { gap: 6 },
  fieldLabel: { color: '#F2FFF7', fontSize: 12, fontWeight: '600' },
  selectBtn: { backgroundColor: '#050B07', borderWidth: 1, borderRadius: 10, padding: 14 },
  selectContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  input: { backgroundColor: '#050B07', borderWidth: 1, borderColor: '#1E3A2A', borderRadius: 10, padding: 14, color: '#F2FFF7', fontSize: 14 },
  inputMultiline: { minHeight: 80, paddingTop: 14 },
  severidadGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  severidadBtn: { flex: 1, minWidth: '45%', padding: 12, borderRadius: 10, borderWidth: 2, alignItems: 'center', backgroundColor: '#050B07' },
  severidadBtnActive: { backgroundColor: '#22C55E20' },
  severidadDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 6 },
  severidadLabel: { color: '#F2FFF7', fontSize: 12, fontWeight: '600' },
  severidadDesc: { color: '#88B59A', fontSize: 9, marginTop: 2, textAlign: 'center' },
  saveBtn: { backgroundColor: '#22C55E', paddingVertical: 16, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 8 },
  saveBtnText: { color: '#050B07', fontSize: 15, fontWeight: '700' },
  footer: { paddingTop: 16, borderTopWidth: 1, borderTopColor: '#1E3A2A', alignItems: 'center' },
  footerText: { color: '#6B8E7A', fontSize: 10, textAlign: 'center' },
});

