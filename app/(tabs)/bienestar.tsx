'use client';

import { View, ScrollView, Text, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';
import { useColorScheme } from 'nativewind';
import { Heart, Play, Pause, RotateCcw, CheckCircle2, Clock, Coffee, Dumbbell, Brain, Moon, Sun, AlertTriangle, Zap, Leaf, Wind } from 'lucide-react-native';
import { useSstStore, useEmpresaActiva } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import { useState, useEffect, useRef } from 'react';

const PAUSAS = [
  {
    id: 'estiramiento',
    titulo: 'Estiramiento Activo',
    descripcion: 'Movimientos suaves para liberar tensión muscular',
    duracion: 5 * 60, // 5 min
    icono: Dumbbell,
    color: '#22C55E',
    pasos: [
      'Cuello: rotaciones lentas 10 seg cada lado',
      'Hombros: elevaciones y rotaciones 15 seg',
      'Brazos: estiramiento cruzado 10 seg cada lado',
      'Espalda: rotación tronco sentado 10 seg',
      'Piernas: estiramiento cuádriceps 10 seg',
    ],
  },
  {
    id: 'respiracion',
    titulo: 'Respiración Diafragmática',
    descripcion: 'Reduce cortisol y activa sistema parasimpático',
    duracion: 3 * 60, // 3 min
    icono: Wind,
    color: '#2DD4BF',
    pasos: [
      'Inhala 4 seg por la nariz (barriga sube)',
      'Retén 4 seg',
      'Exhala 6 seg por la boca (barriga baja)',
      'Repite 6 ciclos completos',
    ],
  },
  {
    id: 'visual',
    titulo: 'Descanso Visual 20-20-20',
    descripcion: 'Previene fatiga ocular digital',
    duracion: 1 * 60, // 1 min
    icono: Brain,
    color: '#38BDF8',
    pasos: [
      'Cada 20 min de pantalla',
      'Mira a 20 pies (6 m) por 20 seg',
      'Parpadea conscientemente 10 veces',
      'Enfoca cerca y lejos alternando',
    ],
  },
  {
    id: 'micro-pausa',
    titulo: 'Micro-pausa Activa',
    descripcion: 'Recarga energía cada hora',
    duracion: 2 * 60, // 2 min
    icono: Zap,
    color: '#F59E0B',
    pasos: [
      'Levántate y camina 30 seg',
      'Bebe un sorbo de agua',
      'Rotación de muñecas y tobillos',
      'Respiración profunda 3 veces',
    ],
  },
];

const RECORDATORIOS = [
  { id: 'hidratacion', titulo: 'Hidratación', descripcion: 'Bebe 200ml cada hora', icono: Coffee, color: '#38BDF8', intervalo: 60 * 60 * 1000 },
  { id: 'postura', titulo: 'Postura', descripcion: 'Revisa ergonomía de tu puesto', icono: AlertTriangle, color: '#F59E0B', intervalo: 90 * 60 * 1000 },
  { id: 'ojos', titulo: 'Descanso Visual', descripcion: 'Regla 20-20-20', icono: Brain, color: '#2DD4BF', intervalo: 20 * 60 * 1000 },
];

export default function BienestarScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { ligero, medio, exito } = useHaptics();

  const empresa = useEmpresaActiva();
  const [activePausa, setActivePausa] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(new Animated.Value(0));
  const [completadasHoy, setCompletadasHoy] = useState<string[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('bienestar_completadas');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.fecha === new Date().toISOString().split('T')[0]) {
        setCompletadasHoy(data.ids);
      }
    }
  }, []);

  const startTimer = (pausaId: string) => {
    const pausa = PAUSAS.find((p) => p.id === pausaId);
    if (!pausa) return;

    if (isRunning) {
      clearInterval(timerRef.current!);
      setIsRunning(false);
      setActivePausa(null);
      progress.setValue(0);
      return;
    }

    medio();
    setActivePausa(pausaId);
    setTimeLeft(pausa.duracion);
    setIsRunning(true);
    progress.setValue(0);

    Animated.timing(progress, {
      toValue: 1,
      duration: pausa.duracion * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setIsRunning(false);
          setActivePausa(null);
          completo(pausaId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const completo = (pausaId: string) => {
    exito();
    setCompletadasHoy((prev) => {
      const next = [...prev, pausaId];
      localStorage.setItem('bienestar_completadas', JSON.stringify({ fecha: new Date().toISOString().split('T')[0], ids: next }));
      return next;
    });
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const pausaActiva = PAUSAS.find((p) => p.id === activePausa);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>Bienestar Laboral</Text>
            <Text style={styles.subtitle}>Pausas activas y ergonomía</Text>
          </View>
        </View>

        {isRunning && pausaActiva && (
          <View style={styles.activeTimerCard}>
            <View style={styles.timerHeader}>
              <pausaActiva.icono size={24} color={pausaActiva.color} />
              <View style={styles.timerInfo}>
                <Text style={styles.timerTitle}>{pausaActiva.titulo}</Text>
                <Text style={styles.timerSubtitle}>{pausaActiva.descripcion}</Text>
              </View>
            </View>

            <View style={styles.timerCircleContainer}>
              <Animated.View
                style={[
                  styles.timerCircle,
                  {
                    transform: [
                      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
                    ],
                  },
                ]}>
                <View style={styles.timerCircleInner}>
                  <Text style={styles.timerDisplay}>{formatTime(timeLeft)}</Text>
                </View>
              </Animated.View>
            </View>

            <View style={styles.timerSteps}>
              {pausaActiva.pasos.map((paso, i) => (
                <View key={i} style={styles.step}>
                  <View style={styles.stepDot} />
                  <Text style={styles.stepText}>{paso}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.stopBtn} onPress={() => startTimer(pausaActiva.id)} activeOpacity={0.9}>
              <RotateCcw size={18} color="#050B07" style={{ marginRight: 6 }} />
              <Text style={styles.stopBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionTitle}>Pausas Activas Disponibles</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pausasContainer}>
          {PAUSAS.map((pausa) => (
            <TouchableOpacity
              key={pausa.id}
              style={[
                styles.pausaCard,
                completadasHoy.includes(pausa.id) && styles.pausaCompletada,
              ]}
              onPress={() => startTimer(pausa.id)}
              disabled={isRunning && activePausa !== pausa.id}
              activeOpacity={0.85}
            >
              <View style={[styles.pausaIcon, { backgroundColor: `${pausa.color}20` }]}>
                <pausa.icono size={24} color={pausa.color} />
              </View>
              <View style={styles.pausaContent}>
                <View style={styles.pausaHeader}>
                  <Text style={styles.pausaTitle}>{pausa.titulo}</Text>
                  {completadasHoy.includes(pausa.id) && <CheckCircle2 size={16} color="#22C55E" />}
                </View>
                <Text style={styles.pausaDesc}>{pausa.descripcion}</Text>
                <View style={styles.pausaMeta}>
                  <Clock size={12} color="#88B59A" style={{ marginRight: 4 }} />
                  <Text style={styles.pausaDuracion}>{Math.floor(pausa.duracion / 60)} min</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Recordatorios Inteligentes</Text>
        <View style={styles.recordatoriosContainer}>
          {RECORDATORIOS.map((r) => (
            <View key={r.id} style={styles.recordatorioCard}>
              <View style={[styles.recordatorioIcon, { backgroundColor: `${r.color}20` }]}>
                <r.icono size={20} color={r.color} />
              </View>
              <View style={styles.recordatorioContent}>
                <Text style={styles.recordatorioTitle}>{r.titulo}</Text>
                <Text style={styles.recordatorioDesc}>{r.descripcion}</Text>
              </View>
              <View style={styles.recordatorioFreq}>
                <Text style={styles.recordatorioFreqText}>Cada {r.intervalo / 60000} min</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Consejos Ergonómicos Rápidos</Text>
        <View style={styles.tipsContainer}>
          {CONSEJOS.map((tip, i) => (
            <TouchableOpacity key={tip.id} style={styles.tipCard} onPress={() => ligero()} activeOpacity={0.8}>
              <View style={[styles.tipNumber, { backgroundColor: tip.color }]}>{i + 1}</View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>{tip.titulo}</Text>
                <Text style={styles.tipDesc}>{tip.descripcion}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progreso de Hoy</Text>
            <Text style={styles.progressCount}>{completadasHoy.length} / {PAUSAS.length} pausas</Text>
          </View>
          <View style={styles.progressBarBg}>
            <Animated.View
              style={[
                styles.progressBarFill,
                { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }
              ]}
            />
          </View>
          <View style={styles.progressDots}>
            {PAUSAS.map((p, i) => (
              <View
                key={p.id}
                style={[
                  styles.progressDot,
                  completadasHoy.includes(p.id) && styles.progressDotDone,
                  { backgroundColor: completadasHoy.includes(p.id) ? p.color : undefined },
                ]}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const CONSEJOS = [
  { id: '1', titulo: 'Monitor a altura de ojos', descripcion: 'El borde superior de la pantalla a nivel de los ojos, a 50-70 cm de distancia.', color: '#22C55E' },
  { id: '2', titulo: 'Silla con soporte lumbar', descripcion: 'Apoya la curva natural de la espalda; pies apoyados en el suelo o reposapiés.', color: '#2DD4BF' },
  { id: '3', titulo: 'Teclado y mouse alineados', descripcion: 'Antebrazos paralelos al suelo, muñecas neutras, sin doblar hacia arriba.', color: '#38BDF8' },
  { id: '4', titulo: 'Iluminación sin reflejos', descripcion: 'Evita reflejos en pantalla; luz lateral, no frontal ni trasera.', color: '#F59E0B' },
  { id: '5', titulo: 'Micro-pausas cada 60 min', descripcion: 'Levántate, estira, mira lejos. 2 minutos previenen fatiga acumulada.', color: '#EF4444' },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 30, gap: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  headerLeft: { flex: 1 },
  title: { color: '#F2FFF7', fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#88B59A', fontSize: 11, marginTop: 2 },
  sectionTitle: { color: '#F2FFF7', fontSize: 13, fontWeight: '700', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.1 },
  activeTimerCard: { backgroundColor: '#0F1E14', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#22C55E40', marginBottom: 8 },
  timerHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  timerInfo: { flex: 1 },
  timerTitle: { color: '#F2FFF7', fontSize: 16, fontWeight: '700' },
  timerSubtitle: { color: '#88B59A', fontSize: 11 },
  timerCircleContainer: { alignItems: 'center', marginVertical: 8 },
  timerCircle: { width: 140, height: 140, borderRadius: 70, borderWidth: 8, borderColor: '#22C55E', alignItems: 'center', justifyContent: 'center' },
  timerCircleInner: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#050B07', alignItems: 'center', justifyContent: 'center' },
  timerDisplay: { color: '#F2FFF7', fontSize: 36, fontWeight: '800', fontFamily: 'monospace', includeFontPadding: false },
  timerSteps: { marginTop: 16, gap: 8, borderTopWidth: 1, borderTopColor: '#1E3A2A', paddingTop: 16 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  stepDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginTop: 6, flexShrink: 0 },
  stepText: { color: '#CCE8DC', fontSize: 12, flex: 1 },
  stopBtn: { backgroundColor: '#EF444420', borderWidth: 1, borderColor: '#EF4444', paddingVertical: 12, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 },
  stopBtnText: { color: '#EF4444', fontSize: 14, fontWeight: '700' },
  pausasContainer: { paddingBottom: 8, gap: 12 },
  pausaCard: { width: 180, backgroundColor: '#0F1E14', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E3A2A' },
  pausaCompletada: { borderColor: '#22C55E', backgroundColor: '#22C55E10' },
  pausaIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  pausaContent: { gap: 6 },
  pausaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pausaTitle: { color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  pausaDesc: { color: '#88B59A', fontSize: 10 },
  pausaMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  pausaDuracion: { color: '#88B59A', fontSize: 10, fontWeight: '600' },
  recordatoriosContainer: { gap: 10 },
  recordatorioCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#0F1E14', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#1E3A2A' },
  recordatorioIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  recordatorioContent: { flex: 1 },
  recordatorioTitle: { color: '#F2FFF7', fontSize: 14, fontWeight: '700' },
  recordatorioDesc: { color: '#88B59A', fontSize: 11 },
  recordatorioFreq: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: '#050B07' },
  recordatorioFreqText: { color: '#6B8E7A', fontSize: 10, fontWeight: '600' },
  tipsContainer: { gap: 10 },
  tipCard: { flexDirection: 'row', gap: 14, backgroundColor: '#0F1E14', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#1E3A2A' },
  tipNumber: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  tipContent: { flex: 1 },
  tipTitle: { color: '#F2FFF7', fontSize: 13, fontWeight: '700' },
  tipDesc: { color: '#88B59A', fontSize: 11, marginTop: 2 },
  progressSection: { backgroundColor: '#0F1E14', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1E3A2A', marginTop: 8 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressTitle: { color: '#F2FFF7', fontSize: 14, fontWeight: '700' },
  progressCount: { color: '#88B59A', fontSize: 12 },
  progressBarBg: { height: 8, backgroundColor: '#1E3A2A', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#22C55E', borderRadius: 4 },
  progressDots: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  progressDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#1E3A2A' },
  progressDotDone: { borderWidth: 2, borderColor: '#F2FFF7' },
});