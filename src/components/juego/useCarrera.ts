// Hook de control de F5 Ghost 3D:
// Incluye motor de audio procedural, ráfagas de partículas, textos flotantes,
// sacudida de cámara y navegación directa por carril.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHaptics } from '@/composables/useHaptics';
import { useSstStore } from '@/stores/useSstStore';
import { almacenamientoWeb } from '@/storage/sstStorage';
import { calcularBonosSst } from '@/utils/gamificacionSst';
import { soundEngine } from '@/game/soundEngine';
import {
  activarTurbo,
  aplicarRespuestaBienestar,
  avanzarCarrera,
  calcularPuntosFinales,
  CATALOGO_MOTOS,
  crearEstadoCarrera,
  EMISORAS_RADIO,
  iniciarSalto,
  moverCarril,
  type DesglosePuntos,
  type EmisoraRadioId,
  type EstadoCarrera,
  type MotivoFin,
  type MotoId,
} from '@/game/f5Ghost';
import {
  elegirPreguntaBienestar,
  type PreguntaBienestar,
  type RespuestaBienestar,
} from '@/data/bienestarJuego';
import type { PulsoParticula } from './PistaNeon';

export type FaseUI = 'menu' | 'jugando' | 'pausa' | 'pregunta' | 'resultado';

export interface EntradaRanking {
  id: string;
  puntos: number;
  distancia: number;
  tiempo: number;
  fecha: string;
  moto?: string;
  fase?: number;
}

export interface ResultadoCarrera {
  motivo: MotivoFin;
  desglose: DesglosePuntos;
  estado: EstadoCarrera;
  nuevoRecord: boolean;
  posicionRanking: number | null;
}

export interface TextoFlotante {
  id: number;
  texto: string;
  color: string;
  carril: number;
}

const CLAVE_RECORD = 'sisgesst:f5-ghost:record:v1';
const CLAVE_RANKING = 'sisgesst:f5-ghost:ranking:v1';
const CLAVE_GARAJE = 'sisgesst:f5-ghost:moto:v1';
const CLAVE_RADIO = 'sisgesst:f5-ghost:radio:v1';

export function useCarrera() {
  const { ligero, medio, pesado, exito, advertencia, error: hapticError } = useHaptics();
  const agregarPuntosJuego = useSstStore((s) => s.agregarPuntosJuego);
  const puntosAcumulados = useSstStore((s) => s.puntuacionJuego.porNodo['f5-ghost'] ?? 0);
  const estadoSst = useSstStore((s) => s.estado);
  const hallazgosSst = useSstStore((s) => s.hallazgos);
  const bonosSst = useMemo(() => calcularBonosSst(estadoSst, hallazgosSst), [estadoSst, hallazgosSst]);
  const bonosRef = useRef(bonosSst);
  bonosRef.current = bonosSst;

  const [fase, setFase] = useState<FaseUI>('menu');
  const [motoId, setMotoId] = useState<MotoId>('specter');
  const [emisoraId, setEmisoraId] = useState<EmisoraRadioId>('synthwave');
  const [silenciado, setSilenciado] = useState(false);
  const [cuenta, setCuenta] = useState(0);
  const [aviso, setAviso] = useState<{ texto: string; color: string } | null>(null);
  const [flotantes, setFlotantes] = useState<TextoFlotante[]>([]);
  const [pulsoParticula, setPulsoParticula] = useState<PulsoParticula | null>(null);
  const [sacudida, setSacudida] = useState(0);
  const [resultado, setResultado] = useState<ResultadoCarrera | null>(null);
  const [record, setRecord] = useState<number | null>(null);
  const [ranking, setRanking] = useState<EntradaRanking[]>([]);
  const [pregunta, setPregunta] = useState<PreguntaBienestar | null>(null);
  const [respuesta, setRespuesta] = useState<RespuestaBienestar | null>(null);
  const [danoPregunta, setDanoPregunta] = useState(0);
  const [golpe, setGolpe] = useState(0);
  const [rocePulso, setRocePulso] = useState(0);
  const [saludPulso, setSaludPulso] = useState(0);
  const [, setTick] = useState(0);

  const motoRef = useRef<MotoId>('specter');
  const emisoraRef = useRef<EmisoraRadioId>('synthwave');
  const estadoRef = useRef<EstadoCarrera>(crearEstadoCarrera('specter'));
  const faseRef = useRef<FaseUI>('menu');
  const cuentaRef = useRef(0);
  const recordRef = useRef<number>(0);
  const rankingRef = useRef<EntradaRanking[]>([]);
  const activoRef = useRef(false);
  const registroRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const ultimoRef = useRef(0);
  const acumuladoRef = useRef(0);
  const ultimaPreguntaRef = useRef<number | undefined>(undefined);
  const preguntaActivaRef = useRef(false);
  const respuestaActivaRef = useRef(false);
  const avisoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cuentaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sacudidaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idSecuenciaRef = useRef(1);

  useEffect(() => {
    faseRef.current = fase;
  }, [fase]);

  useEffect(() => {
    cuentaRef.current = cuenta;
  }, [cuenta]);

  useEffect(() => {
    emisoraRef.current = emisoraId;
  }, [emisoraId]);

  useEffect(() => {
    try {
      const valorRecord = almacenamientoWeb.getItem(CLAVE_RECORD);
      const valorRanking = almacenamientoWeb.getItem(CLAVE_RANKING);
      const valorMoto = almacenamientoWeb.getItem(CLAVE_GARAJE);
      const valorRadio = almacenamientoWeb.getItem(CLAVE_RADIO);

      const lista: EntradaRanking[] = valorRanking ? JSON.parse(valorRanking) : [];
      const rankingValido = Array.isArray(lista) ? lista.slice(0, 5) : [];
      rankingRef.current = rankingValido;
      setRanking(rankingValido);

      if (valorMoto && valorMoto in CATALOGO_MOTOS) {
        const m = valorMoto as MotoId;
        motoRef.current = m;
        setMotoId(m);
      }

      if (valorRadio && EMISORAS_RADIO.some((e) => e.id === valorRadio)) {
        const r = valorRadio as EmisoraRadioId;
        emisoraRef.current = r;
        setEmisoraId(r);
      }

      const numero = valorRecord ? Number(valorRecord) : 0;
      const maxRanking = rankingValido[0]?.puntos ?? 0;
      const seguro = Math.max(Number.isFinite(numero) ? numero : 0, maxRanking);
      recordRef.current = seguro;
      setRecord(seguro);
    } catch {
      recordRef.current = 0;
      setRecord(0);
      setRanking([]);
    }
  }, []);

  const emitirParticula = useCallback((tipo: PulsoParticula['tipo'], color: string) => {
    setPulsoParticula({ id: idSecuenciaRef.current++, tipo, color });
  }, []);

  const lanzarFlotante = useCallback((texto: string, color: string) => {
    const id = idSecuenciaRef.current++;
    const carril = estadoRef.current.carrilVisual;
    setFlotantes((prev) => [...prev.slice(-3), { id, texto, color, carril }]);
    setTimeout(() => {
      setFlotantes((prev) => prev.filter((item) => item.id !== id));
    }, 820);
  }, []);

  const dispararSacudida = useCallback((intensidad: number) => {
    setSacudida(intensidad);
    if (sacudidaTimerRef.current) clearTimeout(sacudidaTimerRef.current);
    sacudidaTimerRef.current = setTimeout(() => setSacudida(0), 280);
  }, []);

  const seleccionarMoto = useCallback(
    (nuevaMoto: MotoId) => {
      motoRef.current = nuevaMoto;
      setMotoId(nuevaMoto);
      ligero();
      soundEngine.carril(1);
      almacenamientoWeb.setItem(CLAVE_GARAJE, nuevaMoto);
    },
    [ligero]
  );

  const alternarEmisora = useCallback(() => {
    soundEngine.desbloquear();
    setEmisoraId((actual) => {
      const idx = EMISORAS_RADIO.findIndex((e) => e.id === actual);
      const siguiente = EMISORAS_RADIO[(idx + 1) % EMISORAS_RADIO.length].id;
      emisoraRef.current = siguiente;
      ligero();
      almacenamientoWeb.setItem(CLAVE_RADIO, siguiente);
      if (faseRef.current === 'jugando' && cuentaRef.current <= 0) {
        soundEngine.iniciarRadio(siguiente);
      }
      return siguiente;
    });
  }, [ligero]);

  const alternarSonido = useCallback(() => {
    const nuevoEstado = soundEngine.alternarSilencio();
    setSilenciado(nuevoEstado);
    if (!nuevoEstado && faseRef.current === 'jugando' && cuentaRef.current <= 0) {
      soundEngine.iniciarRadio(emisoraRef.current);
    }
  }, []);

  const mostrarAviso = useCallback((texto: string, color: string) => {
    setAviso({ texto, color });
    if (avisoTimerRef.current) clearTimeout(avisoTimerRef.current);
    avisoTimerRef.current = setTimeout(() => setAviso(null), 950);
  }, []);

  const detenerLoop = useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    activoRef.current = false;
    soundEngine.detenerRadio();
  }, []);

  const abrirPregunta = useCallback(
    (dano: number) => {
      detenerLoop();
      const nueva = elegirPreguntaBienestar(ultimaPreguntaRef.current);
      ultimaPreguntaRef.current = nueva.id;
      preguntaActivaRef.current = true;
      respuestaActivaRef.current = false;
      setPregunta(nueva);
      setRespuesta(null);
      setDanoPregunta(dano);
      setFase('pregunta');
      medio();
    },
    [detenerLoop, medio]
  );

  const finalizar = useCallback(
    (estado: EstadoCarrera) => {
      if (registroRef.current) return;
      registroRef.current = true;
      detenerLoop();

      const desglose = calcularPuntosFinales(estado);
      const anterior = recordRef.current ?? 0;
      const nuevoRecord = desglose.total > anterior;

      if (nuevoRecord) {
        recordRef.current = desglose.total;
        setRecord(desglose.total);
        almacenamientoWeb.setItem(CLAVE_RECORD, String(desglose.total));
      }

      const nuevaEntrada: EntradaRanking = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        puntos: desglose.total,
        distancia: Math.round(estado.distancia),
        tiempo: Math.round(estado.tiempo),
        fecha: new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }),
        moto: CATALOGO_MOTOS[estado.motoId]?.nombre ?? 'Specter V4',
        fase: estado.faseDificultad,
      };

      const actualizado = [...rankingRef.current, nuevaEntrada]
        .sort((a, b) => b.puntos - a.puntos)
        .slice(0, 5);
      const idx = actualizado.findIndex((item) => item.id === nuevaEntrada.id);
      const posicionRanking = idx >= 0 ? idx + 1 : null;

      rankingRef.current = actualizado;
      setRanking(actualizado);
      almacenamientoWeb.setItem(CLAVE_RANKING, JSON.stringify(actualizado));

      setResultado({
        motivo: estado.motivoFin ?? 'destruido',
        desglose,
        estado: { ...estado, entidades: [...estado.entidades] },
        nuevoRecord,
        posicionRanking,
      });
      setFase('resultado');
      setCuenta(0);

      agregarPuntosJuego(
        desglose.total,
        'f5-ghost',
        `F5 Ghost Infinito (${CATALOGO_MOTOS[estado.motoId]?.nombre}): ${Math.round(
          estado.distancia
        )} m — ${desglose.total} pts`
      ).catch(() => {});
    },
    [agregarPuntosJuego, detenerLoop]
  );

  const loop = useCallback(
    (tiempo: number) => {
      if (!activoRef.current) return;
      const estado = estadoRef.current;
      if (estado.fase !== 'jugando') {
        detenerLoop();
        return;
      }

      if (!ultimoRef.current) ultimoRef.current = tiempo;
      let dt = (tiempo - ultimoRef.current) / 1000;
      ultimoRef.current = tiempo;
      if (dt <= 0) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      dt = Math.min(dt, 0.05);

      const eventos = avanzarCarrera(estado, dt);
      let huboChoque = false;
      let danoChoque = 0;

      for (const evento of eventos) {
        switch (evento.tipo) {
          case 'choque':
            huboChoque = true;
            danoChoque += evento.dano;
            hapticError();
            soundEngine.choque();
            emitirParticula('choque', '#EF4444');
            dispararSacudida(10);
            setGolpe((valor) => valor + 1);
            lanzarFlotante(`-${evento.dano} HP`, '#EF4444');
            mostrarAviso(`IMPACTO -${evento.dano} HP`, '#EF4444');
            break;
          case 'celda':
            ligero();
            soundEngine.celda();
            emitirParticula('celda', '#22D3EE');
            lanzarFlotante(`+${evento.puntos} NITRO`, '#22D3EE');
            break;
          case 'recuperador':
            exito();
            soundEngine.recuperador();
            emitirParticula('recuperador', '#22C55E');
            setSaludPulso((v) => v + 1);
            lanzarFlotante(
              evento.escudoExtra ? '+1 ESCUDO' : `+${evento.curacion}% HP`,
              '#22C55E'
            );
            mostrarAviso(
              evento.escudoExtra
                ? `+1 ESCUDO VITAL · +${evento.puntos}`
                : `+${evento.curacion}% INTEGRIDAD`,
              '#22C55E'
            );
            break;
          case 'cambioFase':
            medio();
            soundEngine.cambioFase();
            emitirParticula('turbo', evento.fase.color);
            mostrarAviso(
              `FASE ${evento.fase.numero} · ${evento.fase.nombre.toUpperCase()}`,
              evento.fase.color
            );
            break;
          case 'rampa':
            medio();
            soundEngine.rampa();
            emitirParticula('salto', '#A3E635');
            lanzarFlotante(`IMPULSO +${evento.puntos}`, '#A3E635');
            break;
          case 'salto':
            exito();
            soundEngine.celda();
            emitirParticula('salto', '#F59E0B');
            lanzarFlotante(`SALTO +${evento.puntos}`, '#F59E0B');
            break;
          case 'aterrizaje':
            ligero();
            break;
          case 'roce':
            medio();
            soundEngine.roce(evento.multiplicador);
            emitirParticula('roce', '#E879F9');
            setRocePulso((v) => v + 1);
            lanzarFlotante(`NEAR-MISS x${evento.multiplicador}`, '#E879F9');
            mostrarAviso(`NEAR-MISS x${evento.multiplicador} · +TURBO`, '#E879F9');
            break;
          case 'escudoTurbo':
            exito();
            soundEngine.escudo();
            emitirParticula('turbo', '#A3E635');
            dispararSacudida(5);
            lanzarFlotante(evento.puntos > 0 ? `+${evento.puntos} OVERDRIVE` : 'ESCUDO OK', '#A3E635');
            mostrarAviso(
              evento.puntos > 0 ? `OVERDRIVE +${evento.puntos}` : 'ESCUDO ABSORBIÓ EL IMPACTO',
              '#A3E635'
            );
            break;
          case 'esquiva':
            if (estado.combo > 0 && estado.combo % 5 === 0) ligero();
            break;
          case 'derrota':
            pesado();
            soundEngine.choque();
            break;
        }
      }

      const faseFinal = estado.fase as EstadoCarrera['fase'];
      if (faseFinal === 'resultado') {
        finalizar(estado);
        return;
      }

      if (huboChoque) {
        abrirPregunta(danoChoque);
        return;
      }

      acumuladoRef.current += dt;
      if (acumuladoRef.current >= 1 / 60) {
        acumuladoRef.current = 0;
        setTick((valor) => valor + 1);
      }

      rafRef.current = requestAnimationFrame(loop);
    },
    [
      abrirPregunta,
      detenerLoop,
      dispararSacudida,
      emitirParticula,
      exito,
      finalizar,
      hapticError,
      lanzarFlotante,
      ligero,
      medio,
      mostrarAviso,
      pesado,
    ]
  );

  const iniciarLoop = useCallback(() => {
    detenerLoop();
    activoRef.current = true;
    ultimoRef.current = 0;
    acumuladoRef.current = 0;
    soundEngine.iniciarRadio(emisoraRef.current);
    rafRef.current = requestAnimationFrame(loop);
  }, [detenerLoop, loop]);

  const iniciar = useCallback(() => {
    soundEngine.desbloquear();
    if (cuentaTimerRef.current) clearTimeout(cuentaTimerRef.current);
    detenerLoop();
    estadoRef.current = crearEstadoCarrera(motoRef.current, bonosRef.current);
    registroRef.current = false;
    preguntaActivaRef.current = false;
    respuestaActivaRef.current = false;
    ultimaPreguntaRef.current = undefined;
    setResultado(null);
    setAviso(null);
    setFlotantes([]);
    setSacudida(0);
    setPregunta(null);
    setRespuesta(null);
    setDanoPregunta(0);
    setGolpe(0);
    setRocePulso(0);
    setSaludPulso(0);
    setCuenta(3);
    setFase('jugando');
    setTick((valor) => valor + 1);
    soundEngine.cuenta(3);
    medio();
  }, [detenerLoop, medio]);

  useEffect(() => {
    if (fase !== 'jugando' || cuenta <= 0) return;

    cuentaTimerRef.current = setTimeout(() => {
      if (cuenta === 1) {
        setCuenta(0);
        soundEngine.cuenta(0);
        mostrarAviso('¡ACELERA!', '#A3E635');
        iniciarLoop();
      } else {
        const siguiente = cuenta - 1;
        setCuenta(siguiente);
        soundEngine.cuenta(siguiente);
        ligero();
      }
    }, 620);

    return () => {
      if (cuentaTimerRef.current) clearTimeout(cuentaTimerRef.current);
    };
  }, [cuenta, fase, iniciarLoop, ligero, mostrarAviso]);

  const pausar = useCallback(() => {
    if (faseRef.current !== 'jugando' || preguntaActivaRef.current) return;
    detenerLoop();
    setFase('pausa');
    ligero();
  }, [detenerLoop, ligero]);

  const responderPregunta = useCallback(
    (indice: number) => {
      if (!pregunta || respuesta || respuestaActivaRef.current) return;
      respuestaActivaRef.current = true;
      const correcta = indice === pregunta.correcta;
      const recompensa = aplicarRespuestaBienestar(estadoRef.current, correcta);
      setRespuesta({ indice, correcta, ...recompensa });
      setTick((valor) => valor + 1);
      if (correcta) {
        exito();
        soundEngine.recuperador();
      } else {
        advertencia();
        soundEngine.choque();
      }
    },
    [advertencia, exito, pregunta, respuesta]
  );

  const continuarPregunta = useCallback(() => {
    if (!pregunta) return;
    preguntaActivaRef.current = false;
    respuestaActivaRef.current = false;
    setPregunta(null);
    setRespuesta(null);
    setDanoPregunta(0);
    setFase('jugando');
    iniciarLoop();
    ligero();
  }, [iniciarLoop, ligero, pregunta]);

  const reanudar = useCallback(() => {
    if (faseRef.current !== 'pausa') return;
    setFase('jugando');
    if (cuentaRef.current <= 0) iniciarLoop();
    ligero();
  }, [iniciarLoop, ligero]);

  const salir = useCallback(() => {
    if (cuentaTimerRef.current) clearTimeout(cuentaTimerRef.current);
    detenerLoop();
    preguntaActivaRef.current = false;
    respuestaActivaRef.current = false;
    setCuenta(0);
    setAviso(null);
    setFlotantes([]);
    setSacudida(0);
    setResultado(null);
    setPregunta(null);
    setRespuesta(null);
    setDanoPregunta(0);
    setFase('menu');
    ligero();
  }, [detenerLoop, ligero]);

  const mover = useCallback(
    (direccion: -1 | 1) => {
      if (faseRef.current !== 'jugando' || cuentaRef.current > 0) return;
      if (moverCarril(estadoRef.current, direccion)) {
        ligero();
        soundEngine.carril(direccion);
        setTick((valor) => valor + 1);
      }
    },
    [ligero]
  );

  const saltar = useCallback(() => {
    if (faseRef.current !== 'jugando' || cuentaRef.current > 0) return;
    if (iniciarSalto(estadoRef.current)) {
      medio();
      soundEngine.salto();
      emitirParticula('salto', '#A3E635');
      setTick((valor) => valor + 1);
    }
  }, [emitirParticula, medio]);

  const dispararTurbo = useCallback(() => {
    if (faseRef.current !== 'jugando' || cuentaRef.current > 0) return;
    if (activarTurbo(estadoRef.current)) {
      exito();
      soundEngine.turbo();
      emitirParticula('turbo', '#A3E635');
      lanzarFlotante('TURBO OVERDRIVE!', '#A3E635');
      mostrarAviso('TURBO OVERDRIVE · INVENCIBLE', '#A3E635');
      setTick((valor) => valor + 1);
    } else {
      advertencia();
    }
  }, [advertencia, emitirParticula, exito, lanzarFlotante, mostrarAviso]);

  useEffect(() => {
    const manejarVisibilidad = () => {
      if (document.hidden && faseRef.current === 'jugando') {
        detenerLoop();
        setFase('pausa');
      }
    };
    document.addEventListener('visibilitychange', manejarVisibilidad);
    return () => document.removeEventListener('visibilitychange', manejarVisibilidad);
  }, [detenerLoop]);

  useEffect(
    () => () => {
      detenerLoop();
      if (avisoTimerRef.current) clearTimeout(avisoTimerRef.current);
      if (cuentaTimerRef.current) clearTimeout(cuentaTimerRef.current);
      if (sacudidaTimerRef.current) clearTimeout(sacudidaTimerRef.current);
    },
    [detenerLoop]
  );

  return {
    fase,
    motoId,
    emisoraId,
    silenciado,
    cuenta,
    estado: estadoRef.current,
    aviso,
    flotantes,
    pulsoParticula,
    sacudida,
    resultado,
    record,
    ranking,
    puntosAcumulados,
    bonosSst,
    pregunta,
    respuesta,
    danoPregunta,
    golpe,
    rocePulso,
    saludPulso,
    seleccionarMoto,
    alternarEmisora,
    alternarSonido,
    iniciar,
    pausar,
    reanudar,
    salir,
    mover,
    saltar,
    dispararTurbo,
    responderPregunta,
    continuarPregunta,
  };
}
