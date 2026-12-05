// Portada de SISGESST: espejo táctico y responsivo de la portada original.

import React, { useMemo, useState } from 'react';
import { useRouter, type Href } from 'expo-router';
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
} from 'lucide-react';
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
  type PerfilPortada,
} from '@/data/portada';
import { FondoMatrixTactico } from '@/components/ui/FondoMatrixTactico';
import { MotoGhost } from '@/components/juego/MotoGhost';
import { HeroOrbital } from './HeroOrbital';
import { SyncBridgeModal } from '@/components/sync/SyncBridgeModal';

export function Portada() {
  const router = useRouter();
  const { ligero, medio, exito } = useHaptics();
  const [syncVisible, setSyncVisible] = useState(false);

  const estado = useSstStore((s) => s.estado);
  const hallazgos = useSstStore((s) => s.hallazgos);
  const puntosJuego = useSstStore((s) => s.puntuacionJuego.total);
  const despachar = useSstStore((s) => s.despachar);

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
    { valor: phva.puntaje != null ? `${Math.round(phva.puntaje)}%` : '—', etiqueta: 'Res. 0312', color: '#A3E635' },
    { valor: formatearEntero(riesgos.I), etiqueta: 'Riesgo Niv. I', color: riesgos.I > 0 ? '#EF4444' : '#22C55E' },
    { valor: formatearEntero(estado.peligros?.length ?? 36), etiqueta: 'Matriz GTC-45', color: '#F59E0B' },
    { valor: formatearEntero(hallazgosAbiertos), etiqueta: 'Cola Campo', color: '#2DD4BF' },
  ];

  return (
    <div
      className="relative h-full w-full flex-1 overflow-y-auto bg-[#040A06] text-[#F2FFF7]"
      style={{ flex: 1, height: '100%', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
    >
      <FondoMatrixTactico conHorizonte />

      {/* Barra superior táctica fija */}
      <header className="sticky top-0 z-30 border-b border-[#A3E635]/20 bg-[#040A06]/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[560px] items-center justify-between px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] border border-[#A3E635]/55 bg-[#0D2115]/90">
              <ShieldCheck size={20} color="#A3E635" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-black tracking-[1.1px] text-white">SISGESST</span>
                <span className="rounded-[5px] border border-[#2DD4BF]/45 bg-[#2DD4BF]/15 px-1.5 py-0.5 text-[7.5px] font-black tracking-[0.6px] text-[#2DD4BF]">
                  OFFLINE
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="animate-aura-pulse h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                <span className="truncate text-[8px] font-bold tracking-[0.5px] text-[#9EC5B0]">
                  RES. 0312 · GTC-45 · TELEMETRÍA
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                ligero();
                setSyncVisible(true);
              }}
              aria-label="Abrir puente de sincronización QR"
              className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[11px] border border-[#A3E635]/50 bg-[#0D2115]/90 transition active:scale-95 hover:border-[#A3E635]"
            >
              <QrCode size={17} color="#A3E635" />
            </button>
            <button
              type="button"
              onClick={() => navegar('/panel')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D9F99D] bg-gradient-to-br from-[#BEF264] via-[#84CC16] to-[#22C55E] px-3 py-2 text-[11px] font-black text-[#031108] shadow-lg shadow-[#84CC16]/30 transition active:scale-95"
            >
              <span>Ir al Mando</span>
              <ArrowRight size={14} strokeWidth={2.6} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[560px] px-4 pt-5 pb-12">
        {/* Hero Principal */}
        <section className="flex flex-col gap-3.5">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-[9px] border border-[#A3E635]/40 bg-[#0B1B12]/80 px-2.5 py-1.5">
            <Sparkles size={13} color="#A3E635" />
            <span className="text-[8.5px] font-extrabold tracking-[0.7px] text-[#BEF264]">
              PLATAFORMA INTEGRAL SST · 100 % LOCAL
            </span>
          </div>

          <h1 className="text-[30px] leading-[1.15] font-black tracking-[-0.7px] text-[#F8FAFC] sm:text-[32px]">
            Centro de Mando <span className="text-[#A3E635]">SG-SST Táctico.</span>
          </h1>

          <p className="text-[13.5px] leading-[1.5] text-[#B2C8BC]">
            Autoevaluación Resolución 0312, matriz de riesgos GTC-45, gemelo 3D e inspección en
            campo sin conexión a servidores.
          </p>

          {/* Selector de empresa activa */}
          {estado.empresas.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {estado.empresas.map((emp) => {
                const activa = emp.id === estado.empresaActivaId;
                return (
                  <button
                    type="button"
                    key={emp.id}
                    onClick={() => seleccionarEmpresa(emp.id)}
                    className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] transition ${
                      activa
                        ? 'border-[#A3E635] bg-[#A3E635]/15 font-extrabold text-[#ECFCCB]'
                        : 'border-[#88B59A]/25 bg-[#08140D]/80 font-bold text-[#88B59A] hover:border-[#A3E635]/50'
                    }`}
                  >
                    <Building2 size={12} color={activa ? '#A3E635' : '#88B59A'} />
                    <span>{emp.nombre}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Botones principales */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navegar('/panel')}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D9F99D] bg-gradient-to-br from-[#BEF264] via-[#84CC16] to-[#22C55E] px-3.5 py-3 text-[12.5px] font-black text-[#031108] shadow-lg shadow-[#84CC16]/30 transition active:scale-95"
            >
              <span>Abrir Dashboard</span>
              <ArrowRight size={16} strokeWidth={2.6} />
            </button>

            <button
              type="button"
              onClick={() => navegar('/juego')}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E879F9]/55 bg-gradient-to-br from-[#A855F7]/25 to-[#0F1E14]/90 px-3 py-3 text-[12px] font-extrabold text-[#F5D0FE] shadow-lg shadow-[#C084FC]/20 transition active:scale-95"
            >
              <Gamepad2 size={16} color="#E879F9" />
              <span className="truncate">F5 Ghost Infinito</span>
            </button>
          </div>

          {/* Supernova Orbital 3D */}
          <HeroOrbital puntajePhva={phva.puntaje} onNavegar={navegar} />

          {/* Telemetría reactiva */}
          <div className="grid grid-cols-4 gap-2">
            {estadisticas.map((stat) => (
              <div
                key={stat.etiqueta}
                className="flex flex-col items-center gap-0.5 rounded-xl border border-[#A3E635]/20 bg-[#07130C]/85 px-1 py-2.5 text-center"
              >
                <span className="font-mono text-[17px] font-black" style={{ color: stat.color }}>
                  {stat.valor}
                </span>
                <span className="truncate text-[8.5px] font-bold text-[#9EC5B0]">
                  {stat.etiqueta}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Módulos operativos */}
        <section className="mt-7 flex flex-col gap-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-[8.5px] font-extrabold tracking-[1px] text-[#2DD4BF]">
                ECOSISTEMA COMPLETO
              </div>
              <h2 className="text-[19px] font-black tracking-[-0.3px] text-[#F8FAFC]">
                Módulos Operativos
              </h2>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-[#A3E635]/30 bg-[#0B1B12]/80 px-2 py-1">
              <Zap size={11} color="#A3E635" />
              <span className="text-[8.5px] font-black tracking-[0.6px] text-[#A3E635]">
                12 NODOS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {MODULOS_PORTADA.map((modulo) => {
              const Icono = modulo.Icono;
              return (
                <button
                  type="button"
                  key={modulo.id}
                  onClick={() => navegar(modulo.ruta)}
                  className="relative flex cursor-pointer flex-col items-center gap-2 overflow-hidden rounded-[14px] border bg-[#08150E]/90 px-2 py-3.5 transition active:scale-95 hover:bg-[#0D2116]"
                  style={{ borderColor: `${modulo.color}48` }}
                >
                  <div
                    className="absolute top-0 right-3.5 left-3.5 h-[2px] rounded-full opacity-85"
                    style={{ backgroundColor: modulo.color }}
                  />
                  <div
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-[11px] border"
                    style={{
                      backgroundColor: `${modulo.color}1C`,
                      borderColor: `${modulo.color}60`,
                    }}
                  >
                    <Icono size={19} color={modulo.color} />
                  </div>
                  <span className="truncate text-[11px] font-extrabold text-[#ECFDF5]">
                    {modulo.titulo}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Perfiles operativos */}
        <section className="mt-7 flex flex-col gap-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-[8.5px] font-extrabold tracking-[1px] text-[#2DD4BF]">
                CONTROL DE PERMISOS
              </div>
              <h2 className="text-[19px] font-black tracking-[-0.3px] text-[#F8FAFC]">
                Ingresa con tu Rol
              </h2>
            </div>
            <span className="pb-0.5 text-[9.5px] font-bold text-[#7E9F8E]">Cambio instantáneo</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PERFILES_PORTADA.map((perfil) => {
              const Icono = perfil.Icono;
              const activo = estado.rol === perfil.id;
              return (
                <button
                  type="button"
                  key={perfil.id}
                  onClick={() => entrarComo(perfil)}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-[15px] border px-2 py-3.5 transition active:scale-95"
                  style={{
                    borderColor: activo ? perfil.color : `${perfil.color}44`,
                    backgroundColor: activo ? `${perfil.color}16` : 'rgba(8, 20, 13, 0.88)',
                  }}
                >
                  <div
                    className="mb-0.5 flex h-10 w-10 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: `${perfil.color}1E`,
                      borderColor: `${perfil.color}66`,
                    }}
                  >
                    <Icono size={19} color={perfil.color} />
                  </div>
                  <span className="truncate text-xs font-black text-white">{perfil.nombre}</span>
                  <span className="truncate text-[9px] text-[#9EC5B0]">{perfil.enfoque}</span>
                  <span
                    className="mt-1 rounded-md border px-2 py-0.5 text-[7.5px] font-black tracking-[0.6px]"
                    style={{
                      borderColor: activo ? perfil.color : 'rgba(255,255,255,0.12)',
                      backgroundColor: activo ? `${perfil.color}24` : 'transparent',
                      color: activo ? perfil.color : '#7A9687',
                    }}
                  >
                    {activo ? 'ACTIVO' : 'ELEGIR'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Showcase Juego */}
        <button
          type="button"
          onClick={() => navegar('/juego')}
          className="relative mt-7 flex w-full cursor-pointer items-center gap-2 overflow-hidden rounded-[18px] border border-[#E879F9]/45 bg-[#0A0416] p-4 text-left transition active:scale-[0.98]"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(168,85,247,0.32) 0%, rgba(34,211,238,0.12) 55%, rgba(8,18,12,0.95) 100%)',
            }}
          />

          <div className="relative z-10 flex flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-[7px] border border-[#E879F9]/50 bg-[#E879F9]/15 px-2 py-0.5 text-[8px] font-black tracking-[0.7px] text-[#F0ABFC]">
                <Gamepad2 size={11} color="#E879F9" />
                F5 GHOST 3D · INFINITO
              </span>
              {puntosJuego > 0 && (
                <span className="inline-flex items-center gap-1 rounded-[7px] border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-2 py-0.5 text-[8px] font-extrabold text-[#FDE68A]">
                  <Trophy size={10} color="#F59E0B" />
                  {formatearEntero(puntosJuego)} pts
                </span>
              )}
            </div>

            <div className="text-[20px] font-black tracking-[-0.3px] text-[#FAF5FF]">
              Autopista Cyber-Neón
            </div>
            <p className="text-[11px] leading-[1.45] text-[#CBD5E1]">
              Modo infinito · Near-Miss &amp; Turbo · Garaje táctico · Ranking Top 5
            </p>
            <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-[10px] bg-[#E879F9] px-3 py-2 text-[11.5px] font-black text-[#04010B]">
              <span>Acelerar ahora</span>
              <ArrowRight size={14} strokeWidth={2.6} />
            </span>
          </div>

          <div className="pointer-events-none relative z-10 -mr-2 flex w-[96px] shrink-0 items-center justify-center">
            <MotoGhost ancho={106} alto={94} escala={0.92} inclinacion={-6} />
          </div>
        </button>

        {/* Footer */}
        <footer className="mt-8 flex flex-col items-center gap-1.5 border-t border-[#A3E635]/15 pt-4 text-center">
          <div className="text-[10.5px] font-semibold text-[#A7C4B5]">
            SISGESST · Resolución 0312 de 2019 &amp; Matriz GTC-45
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#2DD4BF]">
            <WifiOff size={12} color="#2DD4BF" />
            <span>Persistencia LocalStorage · Cero llamadas de red</span>
          </div>
        </footer>
      </main>

      <SyncBridgeModal visible={syncVisible} onCerrar={() => setSyncVisible(false)} />
    </div>
  );
}
