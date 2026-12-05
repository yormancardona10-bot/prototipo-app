// Portada móvil de SISGESST: espejo táctico y responsivo de LandingView.vue (prototipo web).
// Integra FondoMatrixTactico, Supernova Orbital 3D con los 5 módulos críticos interactivos,
// telemetría SST reactiva desde Zustand y botones táctiles con física de resorte y brillo neón.

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, type Href } from 'expo-router';
import {
  ArrowRight,
  Building2,
  Gamepad2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trophy,
  WifiOff,
  Zap,
} from 'lucide-react-native';
import { useSstStore } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import {
  calcularPuntajePhva,
  contarRiesgosPorNivel,
  peligrosDeEmpresa,
  valorarPeligros,
} from '@/utils/calculos';
import { formatearEntero } from '@/utils/formato';
import {
  MODULOS_PORTADA,
  PERFILES_PORTADA,
  type ModuloPortada,
  type PerfilPortada,
} from '@/data/portada';
import { FondoMatrixTactico } from '@/components/ui/FondoMatrixTactico';
import { MotoGhost } from '@/components/juego/MotoGhost';
import { HeroOrbital } from './HeroOrbital';
import { SyncBridgeModal } from '@/components/sync/SyncBridgeModal';

export function Portada() {
  const { width } = useWindowDimensions();
  const { ligero, medio, exito } = useHaptics();
  const [syncVisible, setSyncVisible] = useState(false);
  const estado = useSstStore((s) => s.estado);
  const hallazgos = useSstStore((s) => s.hallazgos);
  const puntosJuego = useSstStore((s) => s.puntuacionJuego.total);
  const despachar = useSstStore((s) => s.despachar);

  const anchoContenido = Math.min(width, 540);
  const esCompacto = width < 380;

  const pulso = useRef(new Animated.Value(0)).current;
  const opacidadPulso = pulso.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });

  useFocusEffect(
    useCallback(() => {
      const animacion = Animated.loop(
        Animated.sequence([
          Animated.timing(pulso, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulso, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      );
      animacion.start();
      const sub = AppState.addEventListener('change', (next) => {
        if (next === 'active') animacion.start();
        else animacion.stop();
      });
      return () => {
        sub.remove();
        animacion.stop();
      };
    }, [pulso])
  );

  const phva = useMemo(
    () => calcularPuntajePhva(estado.evaluaciones, estado.estandares, estado.empresaActivaId),
    [estado.evaluaciones, estado.estandares, estado.empresaActivaId]
  );

  const riesgos = useMemo(() => {
    const lista = peligrosDeEmpresa(estado, estado.empresaActivaId);
    return contarRiesgosPorNivel(valorarPeligros(estado, lista));
  }, [estado]);

  const hallazgosAbiertos = useMemo(
    () => hallazgos.filter((h) => !h.resuelto && h.empresaId === estado.empresaActivaId).length,
    [hallazgos, estado.empresaActivaId]
  );

  const navegar = (ruta: string) => {
    medio();
    router.push(ruta as Href);
  };

  const entrarComo = (perfil: PerfilPortada) => {
    despachar({ tipo: 'cambiarRol', rol: perfil.id });
    exito();
    router.push('/panel' as Href);
  };

  const seleccionarEmpresa = (empresaId: string) => {
    if (empresaId === estado.empresaActivaId) return;
    ligero();
    despachar({ tipo: 'cambiarEmpresa', empresaId });
  };

  const estadisticas = [
    {
      valor: phva.puntaje != null ? `${Math.round(phva.puntaje)}%` : '—',
      etiqueta: 'Res. 0312',
      color: '#A3E635',
    },
    {
      valor: formatearEntero(riesgos.I),
      etiqueta: 'Riesgo Niv. I',
      color: riesgos.I > 0 ? '#EF4444' : '#22C55E',
    },
    {
      valor: formatearEntero(estado.peligros?.length ?? 36),
      etiqueta: 'Matriz GTC-45',
      color: '#F59E0B',
    },
    {
      valor: formatearEntero(hallazgosAbiertos),
      etiqueta: 'Cola Campo',
      color: '#2DD4BF',
    },
  ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar style="light" />

      {/* Fondo Xbox Matrix idéntico al prototipo web */}
      <FondoMatrixTactico conHorizonte />

      {/* Barra superior táctica fija */}
      <View style={styles.headerOuter}>
        <View style={[styles.header, { maxWidth: 560 }]}>
          <View style={styles.marca}>
            <View style={styles.logo}>
              <ShieldCheck size={20} color="#A3E635" />
            </View>
            <View>
              <View style={styles.marcaFila}>
                <Text style={styles.marcaNombre}>SISGESST</Text>
                <View style={styles.chipOffline}>
                  <Text style={styles.chipOfflineTexto}>OFFLINE</Text>
                </View>
              </View>
              <View style={styles.estadoFila}>
                <Animated.View style={[styles.estadoPunto, { opacity: opacidadPulso }]} />
                <Text style={styles.marcaSub}>RES. 0312 · GTC-45 · TELEMETRÍA</Text>
              </View>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable
              onPress={() => {
                ligero();
                setSyncVisible(true);
              }}
              style={styles.botonSync}
              accessibilityRole="button"
              accessibilityLabel="Abrir puente de sincronización QR"
            >
              <QrCode size={17} color="#A3E635" />
            </Pressable>
            <BotonTacticoVivo
              texto="Ir al Mando"
              compacto
              onPress={() => navegar('/panel')}
            />
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollOuter}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.contenido, { maxWidth: 560 }]}>
          {/* Hero Principal */}
          <View style={styles.hero}>
            <View style={styles.badge}>
              <Sparkles size={13} color="#A3E635" />
              <Text style={styles.badgeTexto}>
                PLATAFORMA INTEGRAL SST · 100 % LOCAL
              </Text>
            </View>

            <Text style={[styles.titulo, esCompacto && styles.tituloCompacto]}>
              Centro de Mando{' '}
              <Text style={styles.tituloAcento}>SG-SST Táctico.</Text>
            </Text>

            <Text style={styles.parrafo}>
              Autoevaluación Resolución 0312, matriz de riesgos GTC-45, gemelo 3D e
              inspección en campo sin conexión a servidores.
            </Text>

            {/* Selector rápido de empresa activa */}
            {estado.empresas.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.empresasFila}
              >
                {estado.empresas.map((emp) => {
                  const activa = emp.id === estado.empresaActivaId;
                  return (
                    <Pressable
                      key={emp.id}
                      onPress={() => seleccionarEmpresa(emp.id)}
                      style={[
                        styles.empresaChip,
                        activa && styles.empresaChipActiva,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Seleccionar empresa ${emp.nombre}`}
                    >
                      <Building2 size={12} color={activa ? '#A3E635' : '#88B59A'} />
                      <Text
                        style={[
                          styles.empresaChipTexto,
                          activa && styles.empresaChipTextoActiva,
                        ]}
                        numberOfLines={1}
                      >
                        {emp.nombre}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* Botones principales con resorte táctico y brillo vivo */}
            <View style={styles.acciones}>
              <View style={styles.accionFlex}>
                <BotonTacticoVivo
                  texto="Abrir Dashboard"
                  onPress={() => navegar('/panel')}
                />
              </View>
              <View style={styles.accionFlex}>
                <BotonSecundarioVivo
                  texto="F5 Ghost Infinito"
                  icono={<Gamepad2 size={16} color="#E879F9" />}
                  onPress={() => navegar('/juego')}
                />
              </View>
            </View>

            {/* Modelo Supernova Orbital 3D con los 5 botones de módulos importantes */}
            <HeroOrbital
              ancho={anchoContenido - 32}
              puntajePhva={phva.puntaje}
              onNavegar={navegar}
            />

            {/* Cinta de telemetría reactiva */}
            <View style={styles.estadisticas}>
              {estadisticas.map((stat) => (
                <View key={stat.etiqueta} style={styles.estadistica}>
                  <Text style={[styles.estadisticaValor, { color: stat.color }]}>
                    {stat.valor}
                  </Text>
                  <Text style={styles.estadisticaEtiqueta} numberOfLines={1}>
                    {stat.etiqueta}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Módulos completos del ecosistema */}
          <View style={styles.seccion}>
            <View style={styles.seccionHeader}>
              <View>
                <Text style={styles.seccionSub}>ECOSISTEMA COMPLETO</Text>
                <Text style={styles.seccionTitulo}>Módulos Operativos</Text>
              </View>
              <View style={styles.badgeContador}>
                <Zap size={11} color="#A3E635" />
                <Text style={styles.badgeContadorTexto}>12 NODOS</Text>
              </View>
            </View>

            <View style={styles.grid}>
              {MODULOS_PORTADA.map((modulo) => (
                <TarjetaAccesoViva
                  key={modulo.id}
                  modulo={modulo}
                  esCompacto={esCompacto}
                  onPress={() => navegar(modulo.ruta)}
                />
              ))}
            </View>
          </View>

          {/* Perfiles operativos */}
          <View style={styles.seccion}>
            <View style={styles.seccionHeader}>
              <View>
                <Text style={styles.seccionSub}>CONTROL DE PERMISOS</Text>
                <Text style={styles.seccionTitulo}>Ingresa con tu Rol</Text>
              </View>
              <Text style={styles.seccionNota}>Cambio instantáneo</Text>
            </View>

            <View style={styles.perfiles}>
              {PERFILES_PORTADA.map((perfil) => (
                <TarjetaPerfilViva
                  key={perfil.id}
                  perfil={perfil}
                  activo={estado.rol === perfil.id}
                  onPress={() => entrarComo(perfil)}
                />
              ))}
            </View>
          </View>

          {/* Showcase del Juego Modo Infinito + Ranking */}
          <BannerJuegoVivo
            puntosJuego={puntosJuego}
            onPress={() => navegar('/juego')}
          />

          <View style={styles.footer}>
            <Text style={styles.footerTexto}>
              SISGESST Mobile · Resolución 0312 de 2019 & Matriz GTC-45
            </Text>
            <View style={styles.footerFila}>
              <WifiOff size={12} color="#2DD4BF" />
              <Text style={styles.footerSub}>
                Persistencia AsyncStorage · Cero llamadas de red
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <SyncBridgeModal visible={syncVisible} onCerrar={() => setSyncVisible(false)} />
    </SafeAreaView>
  );
}

function BotonTacticoVivo({
  texto,
  compacto = false,
  onPress,
}: {
  texto: string;
  compacto?: boolean;
  onPress: () => void;
}) {
  const escala = useRef(new Animated.Value(1)).current;

  const alEntrar = () => {
    Animated.spring(escala, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 45,
      bounciness: 6,
    }).start();
  };

  const alSalir = () => {
    Animated.spring(escala, {
      toValue: 1,
      useNativeDriver: true,
      speed: 26,
      bounciness: 9,
    }).start();
  };

  return (
    <Animated.View style={[styles.sombraVerdeViva, { transform: [{ scale: escala }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={alEntrar}
        onPressOut={alSalir}
        accessibilityRole="button"
        accessibilityLabel={texto}
        style={styles.botonPrimarioContenedor}
      >
        <LinearGradient
          colors={['#BEF264', '#84CC16', '#22C55E']}
          locations={[0, 0.45, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.botonPrimarioFondo,
            compacto && styles.botonPrimarioCompacto,
          ]}
        >
          <View style={styles.brilloSuperiorBoton} />
          <Text
            style={[
              styles.botonPrimarioTexto,
              compacto && styles.botonPrimarioTextoCompacto,
            ]}
          >
            {texto}
          </Text>
          <ArrowRight size={compacto ? 14 : 16} color="#031108" strokeWidth={2.6} />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function BotonSecundarioVivo({
  texto,
  icono,
  onPress,
}: {
  texto: string;
  icono?: React.ReactNode;
  onPress: () => void;
}) {
  const escala = useRef(new Animated.Value(1)).current;

  const alEntrar = () => {
    Animated.spring(escala, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 45,
      bounciness: 6,
    }).start();
  };

  const alSalir = () => {
    Animated.spring(escala, {
      toValue: 1,
      useNativeDriver: true,
      speed: 26,
      bounciness: 9,
    }).start();
  };

  return (
    <Animated.View style={[styles.sombraPurpuraViva, { transform: [{ scale: escala }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={alEntrar}
        onPressOut={alSalir}
        accessibilityRole="button"
        accessibilityLabel={texto}
        style={styles.botonSecundario}
      >
        <LinearGradient
          colors={['rgba(168, 85, 247, 0.24)', 'rgba(15, 30, 20, 0.88)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.botonSecundarioInterior}
        >
          {icono}
          <Text style={styles.botonSecundarioTexto} numberOfLines={1}>
            {texto}
          </Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function TarjetaAccesoViva({
  modulo,
  esCompacto,
  onPress,
}: {
  modulo: ModuloPortada;
  esCompacto: boolean;
  onPress: () => void;
}) {
  const Icono = modulo.Icono;
  const escala = useRef(new Animated.Value(1)).current;

  const alEntrar = () => {
    Animated.spring(escala, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 50,
      bounciness: 6,
    }).start();
  };

  const alSalir = () => {
    Animated.spring(escala, {
      toValue: 1,
      useNativeDriver: true,
      speed: 28,
      bounciness: 8,
    }).start();
  };

  return (
    <Animated.View
      style={[
        esCompacto ? styles.accesoItemCompacto : styles.accesoItem,
        { transform: [{ scale: escala }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={alEntrar}
        onPressOut={alSalir}
        accessibilityRole="button"
        accessibilityLabel={`Abrir ${modulo.titulo}`}
        style={[
          styles.acceso,
          {
            borderColor: `${modulo.color}48`,
            shadowColor: modulo.color,
          },
        ]}
      >
        <View
          style={[
            styles.accesoLineaTop,
            { backgroundColor: modulo.color },
          ]}
        />
        <View
          style={[
            styles.accesoIcono,
            {
              backgroundColor: `${modulo.color}1C`,
              borderColor: `${modulo.color}60`,
            },
          ]}
        >
          <Icono size={19} color={modulo.color} />
        </View>
        <Text style={styles.accesoTitulo} numberOfLines={1}>
          {modulo.titulo}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function TarjetaPerfilViva({
  perfil,
  activo,
  onPress,
}: {
  perfil: PerfilPortada;
  activo: boolean;
  onPress: () => void;
}) {
  const Icono = perfil.Icono;
  const escala = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={[styles.perfilWrap, { transform: [{ scale: escala }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(escala, { toValue: 0.95, useNativeDriver: true, speed: 45 }).start()
        }
        onPressOut={() =>
          Animated.spring(escala, { toValue: 1, useNativeDriver: true, speed: 28 }).start()
        }
        accessibilityRole="button"
        accessibilityLabel={`Entrar como ${perfil.nombre}`}
        style={[
          styles.perfil,
          {
            borderColor: activo ? perfil.color : `${perfil.color}44`,
            backgroundColor: activo ? `${perfil.color}16` : 'rgba(8, 20, 13, 0.88)',
          },
        ]}
      >
        <View
          style={[
            styles.perfilIcono,
            {
              backgroundColor: `${perfil.color}1E`,
              borderColor: `${perfil.color}66`,
            },
          ]}
        >
          <Icono size={19} color={perfil.color} />
        </View>
        <Text style={styles.perfilNombre} numberOfLines={1}>
          {perfil.nombre}
        </Text>
        <Text style={styles.perfilEnfoque} numberOfLines={1}>
          {perfil.enfoque}
        </Text>
        <View
          style={[
            styles.perfilActivo,
            {
              borderColor: activo ? perfil.color : 'rgba(255,255,255,0.12)',
              backgroundColor: activo ? `${perfil.color}24` : 'transparent',
            },
          ]}
        >
          <Text
            style={[
              styles.perfilActivoTexto,
              { color: activo ? perfil.color : '#7A9687' },
            ]}
          >
            {activo ? 'ACTIVO' : 'ELEGIR'}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function BannerJuegoVivo({
  puntosJuego,
  onPress,
}: {
  puntosJuego: number;
  onPress: () => void;
}) {
  const escala = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale: escala }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(escala, { toValue: 0.97, useNativeDriver: true, speed: 45 }).start()
        }
        onPressOut={() =>
          Animated.spring(escala, { toValue: 1, useNativeDriver: true, speed: 28 }).start()
        }
        style={styles.bannerJuego}
        accessibilityRole="button"
        accessibilityLabel="Jugar F5 Ghost 3D Modo Infinito"
      >
        <LinearGradient
          colors={['rgba(168, 85, 247, 0.32)', 'rgba(34, 211, 238, 0.12)', 'rgba(8, 18, 12, 0.95)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.bannerJuegoTexto}>
          <View style={styles.bannerJuegoFilaTop}>
            <View style={styles.bannerJuegoBadge}>
              <Gamepad2 size={11} color="#E879F9" />
              <Text style={styles.bannerJuegoBadgeTexto}>F5 GHOST 3D · INFINITO</Text>
            </View>
            {puntosJuego > 0 && (
              <View style={styles.bannerPuntosChip}>
                <Trophy size={10} color="#F59E0B" />
                <Text style={styles.bannerPuntosTexto}>
                  {formatearEntero(puntosJuego)} pts
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.bannerJuegoTitulo}>Autopista Cyber-Neón</Text>
          <Text style={styles.bannerJuegoDesc}>
            Modo infinito · Near-Miss & Turbo · Garaje táctico · Ranking Top 5
          </Text>

          <View style={styles.bannerJuegoBoton}>
            <Text style={styles.bannerJuegoBotonTexto}>Acelerar ahora</Text>
            <ArrowRight size={14} color="#04010B" strokeWidth={2.6} />
          </View>
        </View>

        <View style={styles.bannerJuegoMoto} pointerEvents="none">
          <MotoGhost ancho={106} alto={94} escala={0.92} inclinacion={-6} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#040A06',
  },
  headerOuter: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(163, 230, 53, 0.18)',
    backgroundColor: 'rgba(4, 10, 6, 0.88)',
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(163, 230, 53, 0.55)',
    backgroundColor: 'rgba(13, 33, 21, 0.9)',
  },
  marcaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  marcaNombre: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  chipOffline: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 5,
    backgroundColor: 'rgba(45, 212, 191, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.45)',
  },
  chipOfflineTexto: {
    color: '#2DD4BF',
    fontSize: 7.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  estadoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  estadoPunto: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22C55E',
  },
  marcaSub: {
    color: '#9EC5B0',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  scroll: {
    flex: 1,
  },
  botonSync: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(163, 230, 53, 0.5)',
    backgroundColor: 'rgba(13, 33, 21, 0.9)',
  },
  scrollOuter: {
    alignItems: 'center',
    paddingBottom: 42,
  },
  contenido: {
    width: '100%',
    paddingHorizontal: 16,
  },
  hero: {
    paddingTop: 18,
    gap: 14,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.42)',
    backgroundColor: 'rgba(11, 27, 18, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
  },
  badgeTexto: {
    color: '#BEF264',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  titulo: {
    color: '#F8FAFC',
    fontSize: 31,
    lineHeight: 36,
    fontWeight: '900',
    letterSpacing: -0.7,
  },
  tituloCompacto: {
    fontSize: 27,
    lineHeight: 32,
  },
  tituloAcento: {
    color: '#A3E635',
  },
  parrafo: {
    color: '#B2C8BC',
    fontSize: 13.5,
    lineHeight: 20,
  },
  empresasFila: {
    gap: 8,
    paddingVertical: 2,
  },
  empresaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(136, 181, 154, 0.25)',
    backgroundColor: 'rgba(8, 20, 13, 0.78)',
  },
  empresaChipActiva: {
    borderColor: '#A3E635',
    backgroundColor: 'rgba(163, 230, 53, 0.14)',
  },
  empresaChipTexto: {
    color: '#88B59A',
    fontSize: 11,
    fontWeight: '700',
  },
  empresaChipTextoActiva: {
    color: '#ECFCCB',
    fontWeight: '800',
  },
  acciones: {
    flexDirection: 'row',
    gap: 10,
  },
  accionFlex: {
    flex: 1,
  },
  sombraVerdeViva: {
    shadowColor: '#84CC16',
    shadowOpacity: 0.42,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  sombraPurpuraViva: {
    shadowColor: '#C084FC',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  botonPrimarioContenedor: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D9F99D',
  },
  botonPrimarioFondo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  botonPrimarioCompacto: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  brilloSuperiorBoton: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  botonPrimarioTexto: {
    color: '#031108',
    fontSize: 12.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  botonPrimarioTextoCompacto: {
    fontSize: 11,
  },
  botonSecundario: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(232, 121, 249, 0.55)',
  },
  botonSecundarioInterior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  botonSecundarioTexto: {
    color: '#F5D0FE',
    fontSize: 12,
    fontWeight: '800',
  },
  estadisticas: {
    flexDirection: 'row',
    gap: 8,
  },
  estadistica: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.22)',
    backgroundColor: 'rgba(7, 19, 12, 0.86)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: 2,
  },
  estadisticaValor: {
    fontSize: 17,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  estadisticaEtiqueta: {
    color: '#9EC5B0',
    fontSize: 8.5,
    fontWeight: '700',
  },
  seccion: {
    marginTop: 28,
    gap: 12,
  },
  seccionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  seccionSub: {
    color: '#2DD4BF',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  seccionTitulo: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  seccionNota: {
    color: '#7E9F8E',
    fontSize: 9.5,
    fontWeight: '700',
    paddingBottom: 2,
  },
  badgeContador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.3)',
    backgroundColor: 'rgba(11, 27, 18, 0.8)',
  },
  badgeContadorTexto: {
    color: '#A3E635',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  accesoItem: {
    width: '31%',
    flexGrow: 1,
    minWidth: 96,
  },
  accesoItemCompacto: {
    width: '47%',
    flexGrow: 1,
  },
  acceso: {
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: 'rgba(8, 21, 14, 0.88)',
    paddingVertical: 13,
    paddingHorizontal: 6,
    overflow: 'hidden',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  accesoLineaTop: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 2,
    borderRadius: 2,
    opacity: 0.85,
  },
  accesoIcono: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  accesoTitulo: {
    color: '#ECFDF5',
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  perfiles: {
    flexDirection: 'row',
    gap: 8,
  },
  perfilWrap: {
    flex: 1,
  },
  perfil: {
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.2,
    borderRadius: 15,
    paddingVertical: 13,
    paddingHorizontal: 6,
  },
  perfilIcono: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 2,
  },
  perfilNombre: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  perfilEnfoque: {
    color: '#9EC5B0',
    fontSize: 9,
    textAlign: 'center',
  },
  perfilActivo: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginTop: 3,
  },
  perfilActivoTexto: {
    fontSize: 7.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  bannerJuego: {
    marginTop: 28,
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: 'rgba(232, 121, 249, 0.45)',
    backgroundColor: '#0A0416',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  bannerJuegoTexto: {
    flex: 1,
    gap: 6,
  },
  bannerJuegoFilaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  bannerJuegoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(232, 121, 249, 0.48)',
    backgroundColor: 'rgba(232, 121, 249, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  bannerJuegoBadgeTexto: {
    color: '#F0ABFC',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  bannerPuntosChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  bannerPuntosTexto: {
    color: '#FDE68A',
    fontSize: 8,
    fontWeight: '800',
  },
  bannerJuegoTitulo: {
    color: '#FAF5FF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  bannerJuegoDesc: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 16,
  },
  bannerJuegoBoton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E879F9',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 4,
  },
  bannerJuegoBotonTexto: {
    color: '#04010B',
    fontSize: 11.5,
    fontWeight: '900',
  },
  bannerJuegoMoto: {
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
  },
  footer: {
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(163, 230, 53, 0.16)',
    alignItems: 'center',
    gap: 5,
  },
  footerTexto: {
    color: '#A7C4B5',
    fontSize: 10.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerSub: {
    color: '#2DD4BF',
    fontSize: 9,
    fontWeight: '700',
  },
});
