'use client';

import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Dimensions, SafeAreaView } from 'react-native';
import { useColorScheme } from 'nativewind';
import { Target, Shield, Zap, Heart, Trophy, RotateCcw, Clock, TrendingUp, Brain, Flame, SkipForward, Pause, Play } from 'lucide-react-native';
import { useSstStore, useEmpresaActiva } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import { NODOS_OPERATIVOS } from '@/constants/normativa';
import { useState, useEffect, useRef, useCallback } from 'react';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GAME_WIDTH = SCREEN_WIDTH - 32;
const NODE_SIZE = 70;
const PROJECTILE_SPEED = 800; // ms
const SPAWN_INTERVAL = 1500; // ms
const GAME_DURATION = 45 * 1000; // 45 segundos

type NodeType = 'epp' | 'ingenieria' | 'eliminacion' | 'bienestar';
type AlertType = 'critico' | 'alto' | 'medio' | 'bajo';

interface GameNode {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  active: boolean;
  alertLevel: AlertType;
  spawnTime: number;
  codigo: string;
  nombre: string;
  icono: string;
  descripcion: string;
  rutaWeb: string;
  color: string;
  position: { x: number; y: number };
}

interface Projectile {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  targetNodeId: string;
}

const NODE_CONFIG: Record<NodeType, { icon: React.ComponentType<{ size?: number; color?: string }>; color: string; label: string; counters: AlertType }> = {
  epp: { icon: Shield, color: '#22C55E', label: 'EPP', counters: 'bajo' },
  ingenieria: { icon: Target, color: '#2DD4BF', label: 'Ingeniería', counters: 'medio' },
  eliminacion: { icon: Zap, color: '#EF4444', label: 'Eliminación', counters: 'critico' },
  bienestar: { icon: Heart, color: '#F59E0B', label: 'Bienestar', counters: 'alto' },
};

// Helper component to render dynamic icons
function DynamicIcon({ icon: Icon, size, color }: { icon: React.ComponentType<{ size?: number; color?: string }>; size?: number; color?: string }) {
  return <Icon size={size} color={color} />;
}

const ALERT_CONFIG: Record<AlertType, { color: string; label: string; points: number; speed: number }> = {
  critico: { color: '#EF4444', label: 'Nivel I', points: 50, speed: 1.0 },
  alto: { color: '#F97316', label: 'Nivel II', points: 35, speed: 0.8 },
  medio: { color: '#F59E0B', label: 'Nivel III', points: 20, speed: 0.6 },
  bajo: { color: '#22C55E', label: 'Nivel IV', points: 10, speed: 0.4 },
};

const NODOS_JUEGO = NODOS_OPERATIVOS.slice(0, 6).map((n, i) => ({
  ...n,
  type: ['epp', 'ingenieria', 'eliminacion', 'bienestar', 'epp', 'ingenieria'][i] as NodeType,
  position: { x: (i % 3) * (GAME_WIDTH / 3) + GAME_WIDTH / 6, y: Math.floor(i / 3) * 140 + 100 },
}));

export default function JuegoScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { ligero, medio, pesado, exito, advertencia } = useHaptics();

  const empresa = useEmpresaActiva();
  const agregarPuntosJuego = useSstStore((s) => s.agregarPuntosJuego);
  const puntuacionJuego = useSstStore((s) => s.puntuacionJuego);

  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused' | 'gameover'>('menu');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [nodes, setNodes] = useState<GameNode[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [neutralizados, setNeutralizados] = useState({ critico: 0, alto: 0, medio: 0, bajo: 0 });

  const gameLoopRef = useRef<number | null>(null);
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nodesRef = useRef(nodes);
  const projectilesRef = useRef(projectiles);
  const scoreRef = useRef(score);
  const comboRef = useRef(combo);

  nodesRef.current = nodes;
  projectilesRef.current = projectiles;
  scoreRef.current = score;
  comboRef.current = combo;

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setNodes(NODOS_JUEGO.map((n) => ({ ...n, x: n.position.x, y: n.position.y, active: false, alertLevel: 'bajo', spawnTime: 0 })));
    setProjectiles([]);
    setCombo(0);
    setMaxCombo(0);
    setNeutralizados({ critico: 0, alto: 0, medio: 0, bajo: 0 });
    medio();
    startLoops();
  }, []);

  const pauseGame = useCallback(() => {
    if (gameState === 'playing') {
      setGameState('paused');
      ligero();
    } else if (gameState === 'paused') {
      setGameState('playing');
      ligero();
    }
  }, [gameState]);

  const endGame = useCallback(async () => {
    stopLoops();
    setGameState('gameover');
    pesado();

    // Guardar puntuación
    await agregarPuntosJuego(score, 'juego', `Partida de ${GAME_DURATION / 1000}s: ${score} pts`);
    exito();
  }, [score, agregarPuntosJuego]);

  const startLoops = () => {
    // Game loop (60fps)
    let lastTime = Date.now();
    gameLoopRef.current = requestAnimationFrame(function loop() {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      updateGame(delta);
      gameLoopRef.current = requestAnimationFrame(loop);
    });

    // Spawn alerts
    spawnRef.current = setInterval(() => {
      if (gameState !== 'playing') return;
      spawnAlert();
    }, SPAWN_INTERVAL);

    // Timer
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1000) {
          endGame();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);
  };

  const stopLoops = () => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const updateGame = (delta: number) => {
    // Update projectiles
    setProjectiles((prev) => {
      const next = prev.map((p) => {
        const node = nodesRef.current.find((n) => n.id === p.targetNodeId);
        if (!node || !node.active) return null;

        const dx = node.x - p.x;
        const dy = node.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = 15 * delta * 60; // pixels per frame at 60fps

        if (dist < speed) {
          // Hit!
          setTimeout(() => handleHit(node.id, p.type), 0);
          return null;
        }

        return {
          ...p,
          x: p.x + (dx / dist) * speed,
          y: p.y + (dy / dist) * speed,
        };
      }).filter((p): p is Projectile => p !== null);

      return next;
    });
  };

  const spawnAlert = () => {
    const activeNodes = nodesRef.current.filter((n) => !n.active);
    if (activeNodes.length === 0) return;

    const node = activeNodes[Math.floor(Math.random() * activeNodes.length)];
    const alertLevels: AlertType[] = ['critico', 'alto', 'medio', 'bajo'];
    const alertLevel = alertLevels[Math.floor(Math.random() * alertLevels.length)];

    setNodes((prev) =>
      prev.map((n) =>
        n.id === node.id ? { ...n, active: true, alertLevel, spawnTime: Date.now() } : n
      )
    );
  };

  const handleTapNode = (nodeId: string) => {
    if (gameState !== 'playing') return;
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node || !node.active) return;

    const config = NODE_CONFIG[node.type];
    const isCorrect = config.counters === node.alertLevel || (node.alertLevel === 'critico' && config.counters === 'critico');

    if (isCorrect) {
      fireProjectile(nodeId, node.type);
      ligero();
    } else {
      // Incorrect counter - penalty
      advertencia();
      setCombo(0);
      setScore((s) => Math.max(0, s - 50));
    }
  };

  const fireProjectile = (targetNodeId: string, type: NodeType) => {
    const node = nodesRef.current.find((n) => n.id === targetNodeId);
    if (!node) return;

    const projectile: Projectile = {
      id: `proj-${Date.now()}`,
      type,
      x: GAME_WIDTH / 2,
      y: 580,
      targetNodeId,
    };

    setProjectiles((prev) => [...prev, projectile]);
  };

  const handleHit = (nodeId: string, projectileType: NodeType) => {
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node || !node.active) return;

    const alertConfig = ALERT_CONFIG[node.alertLevel];
    const basePoints = alertConfig.points;
    const newCombo = comboRef.current + 1;
    const comboBonus = Math.min(newCombo * 10, 200);
    const totalPoints = basePoints + comboBonus;

    scoreRef.current += totalPoints;
    setScore(scoreRef.current);
    setCombo(newCombo);
    setMaxCombo((prev) => Math.max(prev, newCombo));
    setNeutralizados((prev) => ({ ...prev, [node.alertLevel]: prev[node.alertLevel] + 1 }));
    exito();

    // Node deactivates with animation
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId ? { ...n, active: false, alertLevel: 'bajo' } : n
      )
    );

    // Remove projectile
    setProjectiles((prev) => prev.filter((p) => p.targetNodeId !== nodeId));
  };

  const formatTime = (ms: number) => {
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  };

  if (gameState === 'menu') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.menuContent}>
          <View style={styles.logoContainer}>
            <Target size={64} color="#EF4444" />
          </View>
          <Text style={styles.gameTitle}>Neutralizador Táctico GTC-45</Text>
          <Text style={styles.gameSubtitle}>45 segundos para neutralizar riesgos reales</Text>

          <View style={styles.statsRow}>
            {NODOS_JUEGO.map((n) => (
              <View key={n.id} style={styles.statPill}>
                <DynamicIcon icon={NODE_CONFIG[n.type].icon} size={18} color={NODE_CONFIG[n.type].color} />
                <Text style={styles.statText}>{NODE_CONFIG[n.type].label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.statsRow}>
            {['critico', 'alto', 'medio', 'bajo'].map((a) => (
              <View key={a} style={styles.alertPill}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: ALERT_CONFIG[a as AlertType].color }} />
                <Text style={styles.statText}>{ALERT_CONFIG[a as AlertType].label}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.playBtn} onPress={startGame} activeOpacity={0.9}>
            <Play size={24} color="#050B07" style={{ marginRight: 8 }} />
            <Text style={styles.playBtnText}>Iniciar Partida (45s)</Text>
          </TouchableOpacity>

          <View style={styles.bestScore}>
            <Trophy size={18} color="#F59E0B" style={{ marginRight: 6 }} />
            <Text>Mejor: {formatearEntero(puntuacionJuego.total)} pts · Combo máx: {puntuacionJuego.porNodo['juego'] || 0}</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (gameState === 'gameover') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.gameOverContent}>
          <View style={styles.logoContainer}>
            <Trophy size={64} color="#F59E0B" />
          </View>
          <Text style={styles.gameOverTitle}>Partida Finalizada</Text>
          <Text style={styles.finalScore}>{formatearEntero(score)} puntos</Text>
          <View style={styles.statsRow}>
            <View style={styles.detailCard}>
              <TrendingUp size={20} color="#22C55E" />
              <Text style={styles.detailLabel}>Combo máx</Text>
              <Text style={styles.detailValue}>{maxCombo}x</Text>
            </View>
            <View style={styles.detailCard}>
              <Target size={20} color="#EF4444" />
              <Text style={styles.detailLabel}>Críticos</Text>
              <Text style={styles.detailValue}>{neutralizados.critico}</Text>
            </View>
            <View style={styles.detailCard}>
              <Zap size={20} color="#F97316" />
              <Text style={styles.detailLabel}>Altos</Text>
              <Text style={styles.detailValue}>{neutralizados.alto}</Text>
            </View>
            <View style={styles.detailCard}>
              <Shield size={20} color="#22C55E" />
              <Text style={styles.detailLabel}>Bajos</Text>
              <Text style={styles.detailValue}>{neutralizados.bajo + neutralizados.medio}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.playBtn} onPress={startGame} activeOpacity={0.9}>
            <RotateCcw size={20} color="#050B07" style={{ marginRight: 8 }} />
            <Text style={styles.playBtnText}>Jugar de Nuevo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Playing / Paused
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hud}>
        <View style={styles.hudLeft}>
          <View style={styles.hudItem}>
            <Target size={16} color="#EF4444" />
            <Text style={styles.hudValue}>{formatearEntero(score)}</Text>
          </View>
          <View style={styles.hudItem}>
            <Zap size={16} color="#F59E0B" />
            <Text style={styles.hudValue}>{combo}x</Text>
          </View>
          <View style={styles.hudItem}>
            <TrendingUp size={16} color="#F59E0B" />
            <Text style={styles.hudValue}>{maxCombo}x</Text>
          </View>
        </View>
        <View style={styles.hudCenter}>
          <Clock size={20} color={timeLeft < 10000 ? '#EF4444' : '#22C55E'} />
          <Text style={[styles.hudTimer, timeLeft < 10000 && styles.timerWarning]}>{formatTime(timeLeft)}</Text>
        </View>
        <View style={styles.hudRight}>
          <TouchableOpacity style={styles.pauseBtn} onPress={pauseGame} activeOpacity={0.9}>
            {gameState === 'paused' ? <Play size={20} color="#22C55E" /> : <Pause size={20} color="#F59E0B" />}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.gameArea}>
        {/* Nodos base */}
        {nodes.map((node) => (
          <TouchableOpacity
            key={node.id}
            style={[
              styles.nodeBase,
              { left: node.position.x - NODE_SIZE / 2, top: node.position.y - NODE_SIZE / 2 },
              node.active && styles.nodeActive,
            ]}
            onPress={() => handleTapNode(node.id)}
            activeOpacity={0.9}
            disabled={gameState !== 'playing'}
          >
            <View style={styles.nodeInner}>
              <DynamicIcon icon={NODE_CONFIG[node.type].icon} size={28} color={NODE_CONFIG[node.type].color} />
              {node.active && (
                <Animated.View style={styles.alertPulse}>
                  <View style={[styles.alertBadge, { backgroundColor: ALERT_CONFIG[node.alertLevel].color }]}>
                    <Text style={styles.alertBadgeText}>{ALERT_CONFIG[node.alertLevel].label}</Text>
                  </View>
                </Animated.View>
              )}
            </View>
            <Text style={styles.nodeLabel}>{NODE_CONFIG[node.type].label}</Text>
          </TouchableOpacity>
        ))}

        {/* Proyectiles */}
        {projectiles.map((proj) => (
          <Animated.View
            key={proj.id}
            style={[
              styles.projectile,
              { left: proj.x - 12, top: proj.y - 12 },
            ]}
          >
            <View style={[styles.projectileCore, { backgroundColor: NODE_CONFIG[proj.type].color }]}>
              <DynamicIcon icon={NODE_CONFIG[proj.type].icon} size={16} color="#050B07" />
            </View>
          </Animated.View>
        ))}

        {gameState === 'paused' && (
          <View style={styles.pauseOverlay}>
            <Text style={styles.pauseText}>PAUSA</Text>
            <Text style={styles.pauseSubtext}>Toca el botón ▸ para continuar</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B07' },
  menuContent: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 24 },
  logoContainer: { backgroundColor: '#EF444420', padding: 20, borderRadius: 24 },
  gameTitle: { color: '#F2FFF7', fontSize: 26, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  gameSubtitle: { color: '#88B59A', fontSize: 14, textAlign: 'center' },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  statPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#0F1E14', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#1E3A2A' },
  alertPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#0F1E14', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#1E3A2A' },
  statText: { color: '#F2FFF7', fontSize: 12, fontWeight: '600' },
  playBtn: { backgroundColor: '#EF4444', paddingVertical: 18, paddingHorizontal: 40, borderRadius: 14, alignItems: 'center', flexDirection: 'row', gap: 10 },
  playBtnText: { color: '#050B07', fontSize: 18, fontWeight: '800' },
  bestScore: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#0F1E14', borderRadius: 20, borderWidth: 1, borderColor: '#F59E0B40' },
  gameOverContent: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 20 },
  gameOverTitle: { color: '#F2FFF7', fontSize: 24, fontWeight: '700' },
  finalScore: { color: '#F59E0B', fontSize: 48, fontWeight: '800', fontFamily: 'monospace' },
  detailCard: { alignItems: 'center', padding: 16, backgroundColor: '#0F1E14', borderRadius: 12, borderWidth: 1, borderColor: '#1E3A2A', minWidth: 70 },
  detailLabel: { color: '#88B59A', fontSize: 10, marginTop: 4 },
  detailValue: { color: '#F2FFF7', fontSize: 20, fontWeight: '800' },
  hud: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  hudLeft: { flexDirection: 'row', gap: 16 },
  hudCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hudRight: { paddingRight: 16 },
  hudItem: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#0F1E14', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: '#1E3A2A' },
  hudValue: { color: '#F2FFF7', fontSize: 14, fontWeight: '700', fontFamily: 'monospace' },
  hudTimer: { color: '#F2FFF7', fontSize: 18, fontWeight: '800', fontFamily: 'monospace' },
  timerWarning: { color: '#EF4444' },
  pauseBtn: { padding: 8 },
  gameArea: { flex: 1, position: 'relative' },
  nodeBase: { position: 'absolute', width: NODE_SIZE, height: NODE_SIZE },
  nodeActive: { zIndex: 10 },
  nodeInner: { width: '100%', height: '100%', borderRadius: 16, backgroundColor: '#0F1E14', borderWidth: 2, borderColor: '#1E3A2A', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  nodeLabel: { position: 'absolute', bottom: -20, left: 0, right: 0, textAlign: 'center', color: '#88B59A', fontSize: 9, fontWeight: '600' },
  alertPulse: { position: 'absolute', top: -10, right: -10, zIndex: 5 },
  alertBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  alertBadgeText: { color: '#050B07', fontSize: 8, fontWeight: '800', fontFamily: 'monospace' },
  projectile: { position: 'absolute', width: 24, height: 24, zIndex: 20 },
  projectileCore: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  pauseOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(5,11,7,0.9)', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  pauseText: { color: '#F2FFF7', fontSize: 36, fontWeight: '800' },
  pauseSubtext: { color: '#88B59A', fontSize: 14, marginTop: 8 },
});

import { formatearEntero } from '@/utils/formato';