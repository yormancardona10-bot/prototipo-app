'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock,
  Coffee,
  Dumbbell,
  RotateCcw,
  Wind,
  Zap,
} from 'lucide-react-native';
import { useEmpresaActiva, useSstStore } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import { EncabezadoMatrix, TarjetaHairlineMatrix } from '@/components/ui/ComponentesMatrixUi';

const PAUSAS = [
  {
    id: 'estiramiento',
    titulo: 'Estiramiento Activo',
    descripcion: 'Libera tensión cervical y dorsal en puesto operativo',
    duracion: 5 * 60,
    icono: Dumbbell,
    color: '#22C55E',
    pasos: [
      'Cuello: rotaciones lentas 10 s a cada lado',
      'Hombros: elevaciones y círculos amplios 15 s',
      'Brazos: estiramiento cruzado frontal 10 s por lado',
      'Espalda: extensión suave sentado 10 s',
      'Piernas: elongación de cuádriceps 10 s',
    ],
  },
  {
    id: 'respiracion',
    titulo: 'Respiración Táctica',
    descripcion: 'Reduce fatiga cognitiva y estabiliza foco',
    duracion: 3 * 60,
    icono: Wind,
    color: '#2DD4BF',
    pasos: [
      'Inhala 4 s por la nariz (expansión diafragmática)',
      'Sostén el aire 4 s con hombros relajados',
      'Exhala 6 s de forma continua',
      'Completa 6 ciclos conscientes',
    ],
  },
  {
    id: 'visual',
    titulo: 'Protocolo Visual 20-20-20',
    descripcion: 'Previene fatiga ocular por pantallas y tableros',
    duracion: 60,
    icono: Brain,
    color: '#38BDF8',
    pasos: [
      'Aparta la vista del monitor o terminal',
      'Enfoca un objeto a 6 metros durante 20 s',
      'Parpadea suavemente 10 veces seguidas',
      'Alterna enfoque cercano y lejano 3 veces',
    ],
  },
  {
    id: 'micro-pausa',
    titulo: 'Reactivación Postural',
    descripcion: 'Activa circulación articular cada cambio de hora',
    duracion: 2 * 60,
    icono: Zap,
    color: '#F59E0B',
    pasos: [
      'Ponte de pie y da unos pasos durante 30 s',
      'Hidrátate con agua fresca',
      'Gira muñecas y tobillos suavemente',
      'Realiza 3 respiraciones profundas',
    ],
  },
] as const;

const RECORDATORIOS = [
  { id: 'hidratacion', titulo: 'Hidratación constante', descripcion: '200 ml de agua cada hora de turno', icono: Coffee, color: '#38BDF8', freq: '60 min' },
  { id: 'postura', titulo: 'Chequeo postural', descripcion: 'Verifica apoyo lumbar y muñecas neutras', icono: AlertTriangle, color: '#F59E0B', freq: '90 min' },
  { id: 'ojos', titulo: 'Descanso visual', descripcion: 'Aplica regla 20-20-20 en pantallas', icono: Brain, color: '#2DD4BF', freq: '20 min' },
] as const;

const CONSEJOS = [
  { id: '1', titulo: 'Monitor a nivel ocular', descripcion: 'Borde superior de pantalla a la altura de los ojos (50–70 cm).', color: '#A3E635' },
  { id: '2', titulo: 'Soporte lumbar firme', descripcion: 'Respeta la curvatura dorsal y apoya ambos pies en el piso.', color: '#2DD4BF' },
  { id: '3', titulo: 'Muñecas en línea neutra', descripcion: 'Antebrazos paralelos a la superficie sin hiperextensión.', color: '#38BDF8' },
  { id: '4', titulo: 'Iluminación antirreflejo', descripcion: 'Prefiere luz lateral evitando deslumbramiento directo.', color: '#F59E0B' },
] as const;

export default function BienestarScreen() {
  const { ligero, medio, exito } = useHaptics();
  const empresa = useEmpresaActiva();
  const agregarPuntosJuego = useSstStore((s) => s.agregarPuntosJuego);

  const [activePausa, setActivePausa] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [completadasHoy, setCompletadasHoy] = useState<string[]>([]);

  const progress = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const saved = await AsyncStorage.getItem('bienestar_completadas');
        if (saved) {
          const data = JSON.parse(saved) as { fecha?: string; ids?: string[] };
          if (data.fecha === new Date().toISOString().split('T')[0] && Array.isArray(data.ids)) {
            setCompletadasHoy(data.ids);
          }
        }
      } catch {}
    };
    void loadSaved();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      progress.stopAnimation();
    };
  }, [progress]);

  const completo = (pausaId: string) => {
    exito();
    setCompletadasHoy((prev) => {
      const next = prev.includes(pausaId) ? prev : [...prev, pausaId];
      AsyncStorage.setItem(
        'bienestar_completadas',
        JSON.stringify({ fecha: new Date().toISOString().split('T')[0], ids: next })
      ).catch(() => {});
      return next;
    });
    agregarPuntosJuego(45, 'bienestar', `Pausa activa completada: ${pausaId}`).catch(() => {});
  };

  const startTimer = (pausaId: string) => {
    const pausa = PAUSAS.find((p) => p.id === pausaId);
    if (!pausa) return;

    if (isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsRunning(false);
      setActivePausa(null);
      progress.stopAnimation();
      progress.setValue(0);
      ligero();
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
      useNativeDriver: true,
    }).start();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsRunning(false);
          setActivePausa(null);
          completo(pausaId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const pausaActiva = PAUSAS.find((p) => p.id === activePausa);
  const pctHoy = Math.round((completadasHoy.length / PAUSAS.length) * 100);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <EncabezadoMatrix
          contexto="PREVENCIÓN ERGONÓMICA & SALUD"
          titulo="Bienestar Laboral"
          mostrarVolver={false}
          derecha={
            <View style={styles.badge}>
              <Text style={styles.badgeText} numberOfLines={1}>
                {empresa?.nombre ?? 'SST'}
              </Text>
            </View>
          }
        />

        {/* Progreso Diario Segmentado */}
        <TarjetaHairlineMatrix colorAcento="#A3E635">
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Meta Diaria de Pausas Activas</Text>
            <Text style={styles.kpiMeta}>
              {completadasHoy.length} / {PAUSAS.length} completadas
            </Text>
          </View>
          <BarraSegmentadaHud porcentaje={pctHoy} color="#A3E635" segmentos={12} alto={7} />
        </TarjetaHairlineMatrix>

        {isRunning && pausaActiva && (
          <TarjetaHairlineMatrix colorAcento={pausaActiva.color}>
            <View style={styles.timerHeader}>
              <pausaActiva.icono size={22} color={pausaActiva.color} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{pausaActiva.titulo}</Text>
                <Text style={styles.subText}>{pausaActiva.descripcion}</Text>
              </View>
            </View>

            <View style={styles.timerCircleContainer}>
              <Animated.View
                style={[
                  styles.timerCircle,
                  {
                    borderColor: pausaActiva.color,
                    transform: [
                      {
                        rotate: progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg'],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <View style={styles.timerOverlay}>
                <Text style={styles.timerDisplay}>{formatTime(timeLeft)}</Text>
              </View>
            </View>

            <View style={styles.stepsList}>
              {pausaActiva.pasos.map((paso, i) => (
                <View key={i} style={styles.step}>
                  <View style={[styles.stepDot, { backgroundColor: pausaActiva.color }]} />
                  <Text style={styles.stepText}>{paso}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.stopBtn}
              onPress={() => startTimer(pausaActiva.id)}
              activeOpacity={0.85}
            >
              <RotateCcw size={16} color="#FCA5A5" />
              <Text style={styles.stopBtnText}>Detener rutina</Text>
            </TouchableOpacity>
          </TarjetaHairlineMatrix>
        )}

        <Text style={styles.sectionTitle}>Rutinas Guiadas</Text>
        <View style={styles.pausasGrid}>
          {PAUSAS.map((pausa) => {
            const lista = completadasHoy.includes(pausa.id);
            const Icono = pausa.icono;
            return (
              <TouchableOpacity
                key={pausa.id}
                style={[
                  styles.pausaCard,
                  { borderColor: lista ? '#22C55E' : `${pausa.color}40` },
                ]}
                onPress={() => startTimer(pausa.id)}
                disabled={isRunning && activePausa !== pausa.id}
                activeOpacity={0.85}
              >
                <View style={styles.rowBetween}>
                  <View style={[styles.pausaIcon, { backgroundColor: `${pausa.color}1C` }]}>
                    <Icono size={20} color={pausa.color} />
                  </View>
                  {lista && <CheckCircle2 size={16} color="#22C55E" />}
                </View>
                <Text style={styles.pausaTitle}>{pausa.titulo}</Text>
                <Text style={styles.pausaDesc} numberOfLines={2}>
                  {pausa.descripcion}
                </Text>
                <View style={styles.pausaMeta}>
                  <Clock size={11} color="#88B59A" />
                  <Text style={styles.pausaDuracion}>{Math.floor(pausa.duracion / 60)} min</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Recordatorios Operativos</Text>
        <View style={{ gap: 9 }}>
          {RECORDATORIOS.map((r) => {
            const Icono = r.icono;
            return (
              <View key={r.id} style={styles.recordatorioCard}>
                <View style={[styles.recordatorioIcon, { backgroundColor: `${r.color}1C` }]}>
                  <Icono size={19} color={r.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recordatorioTitle}>{r.titulo}</Text>
                  <Text style={styles.subText}>{r.descripcion}</Text>
                </View>
                <View style={styles.freqChip}>
                  <Text style={styles.freqText}>{r.freq}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Higiene Postural</Text>
        <View style={{ gap: 9 }}>
          {CONSEJOS.map((tip, i) => (
            <TouchableOpacity
              key={tip.id}
              style={styles.tipCard}
              onPress={ligero}
              activeOpacity={0.85}
            >
              <View style={[styles.tipNumber, { backgroundColor: `${tip.color}24`, borderColor: tip.color }]}>
                <Text style={[styles.tipNumberText, { color: tip.color }]}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.recordatorioTitle}>{tip.titulo}</Text>
                <Text style={styles.subText}>{tip.descripcion}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 14 },
  badge: {
    maxWidth: 130,
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.45)',
  },
  badgeText: { color: '#A3E635', fontSize: 10.5, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { color: '#F2FFF7', fontSize: 15, fontWeight: '800' },
  kpiMeta: { color: '#A3E635', fontSize: 11.5, fontWeight: '800', fontFamily: 'monospace' },
  subText: { color: '#88B59A', fontSize: 11.5, lineHeight: 16 },
  sectionTitle: {
    color: '#F2FFF7',
    fontSize: 12.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  timerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timerCircleContainer: {
    width: 132,
    height: 132,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  timerCircle: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 5,
    borderStyle: 'dashed',
  },
  timerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerDisplay: { color: '#F2FFF7', fontSize: 32, fontWeight: '900', fontFamily: 'monospace' },
  stepsList: { gap: 7, borderTopWidth: 1, borderTopColor: '#1B3526', paddingTop: 12 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  stepDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  stepText: { flex: 1, color: '#CCE8DC', fontSize: 12 },
  stopBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingVertical: 11,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  stopBtnText: { color: '#FCA5A5', fontSize: 13, fontWeight: '800' },
  pausasGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pausaCard: {
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: '#09160F',
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    gap: 6,
  },
  pausaIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  pausaTitle: { color: '#F2FFF7', fontSize: 13.5, fontWeight: '800' },
  pausaDesc: { color: '#88B59A', fontSize: 11, lineHeight: 15 },
  pausaMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  pausaDuracion: { color: '#9EC5B0', fontSize: 10.5, fontWeight: '700', fontFamily: 'monospace' },
  recordatorioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#09160F',
    borderRadius: 13,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.22)',
  },
  recordatorioIcon: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  recordatorioTitle: { color: '#F2FFF7', fontSize: 13.5, fontWeight: '700' },
  freqChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  freqText: { color: '#2DD4BF', fontSize: 10, fontWeight: '800', fontFamily: 'monospace' },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#09160F',
    borderRadius: 13,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.22)',
  },
  tipNumber: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipNumberText: { fontSize: 12, fontWeight: '900', fontFamily: 'monospace' },
});
