// Cyber-Garage de F5 Ghost 3D:
// Un único botón principal "Iniciar Carrera", vista previa animada sobre el puente con
// horizontes por fase, selector de chasis con estadísticas tabulares y podio Top 5.

import React, { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Heart,
  Play,
  Radio,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CARRIL_CENTRO,
  CATALOGO_MOTOS,
  EMISORAS_RADIO,
  FASES_DIFICULTAD,
  type EmisoraRadioId,
  type MotoId,
  type NumeroFase,
} from '@/game/f5Ghost';
import { formatearEntero } from '@/utils/formato';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import { PistaNeon } from './PistaNeon';
import { MotoGhost } from './MotoGhost';
import type { EntradaRanking } from './useCarrera';
import type { BonosSst } from '@/utils/gamificacionSst';

interface Props {
  motoId: MotoId;
  emisoraId: EmisoraRadioId;
  silenciado: boolean;
  record: number | null;
  ranking: EntradaRanking[];
  puntosAcumulados: number;
  bonosSst: BonosSst;
  onSeleccionarMoto: (id: MotoId) => void;
  onAlternarRadio: () => void;
  onAlternarSonido: () => void;
  onIniciar: () => void;
}

const LISTA_MOTOS = Object.values(CATALOGO_MOTOS);
const LISTA_FASES = [
  FASES_DIFICULTAD[1],
  FASES_DIFICULTAD[2],
  FASES_DIFICULTAD[3],
  FASES_DIFICULTAD[4],
] as const;

export function MenuCarrera({
  motoId,
  emisoraId,
  silenciado,
  record,
  ranking,
  puntosAcumulados,
  bonosSst,
  onSeleccionarMoto,
  onAlternarRadio,
  onAlternarSonido,
  onIniciar,
}: Props) {
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [anchoPreview, setAnchoPreview] = useState(520);
  const [fasePreview, setFasePreview] = useState<NumeroFase>(1);
  const [demoTiempo, setDemoTiempo] = useState(0);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const actualizar = () => {
      const w = el.clientWidth;
      if (w > 0) setAnchoPreview(w);
    };
    actualizar();
    const ro = new ResizeObserver(actualizar);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Animación fluida en vivo del escaparate 2.5D dentro del garaje
  useEffect(() => {
    let rafId = 0;
    let inicio = 0;
    let ultimo = 0;
    const paso = (ts: number) => {
      if (!inicio) inicio = ts;
      if (ts - ultimo >= 32) {
        ultimo = ts;
        setDemoTiempo((ts - inicio) / 1000);
      }
      rafId = requestAnimationFrame(paso);
    };
    rafId = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const motoBase = CATALOGO_MOTOS[motoId] ?? CATALOGO_MOTOS.specter;
  const motoActual = bonosSst.pinturaNeon
    ? { ...motoBase, colorPrimario: '#A3E635', colorSecundario: '#2DD4BF' }
    : motoBase;
  const emisora = EMISORAS_RADIO.find((e) => e.id === emisoraId) ?? EMISORAS_RADIO[0];
  const infoFasePreview = FASES_DIFICULTAD[fasePreview];

  const demoDistancia = demoTiempo * 26;
  const demoInclinacion = Math.sin(demoTiempo * 1.4) * 5.5;
  const demoCarril = CARRIL_CENTRO + Math.sin(demoTiempo * 0.7) * 0.35;

  const barrasGarage = [
    { etiqueta: 'Velocidad punta', valor: motoBase.stats.velocidad, color: '#A3E635' },
    { etiqueta: 'Agilidad lateral', valor: motoBase.stats.agilidad, color: '#22D3EE' },
    { etiqueta: 'Blindaje estructural', valor: motoBase.stats.blindaje, color: '#22C55E' },
    {
      etiqueta: 'Recarga de nitro',
      valor: Math.min(100, motoBase.stats.recargaTurbo + (bonosSst.nitroPlus ? 12 : 0)),
      color: '#E879F9',
    },
  ];

  return (
    <div
      className="h-full w-full flex-1 overflow-y-auto bg-[#040906] px-4 pb-12 pt-4 text-[#F2FFF7]"
      style={{ flex: 1, height: '100%', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
    >
      <div className="mx-auto flex w-full max-w-[600px] flex-col gap-5">
        {/* Encabezado limpio sin sobrecarga de píldoras */}
        <header className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[28px] font-black leading-tight tracking-tight text-[#F8FAFC]">
              F5 Ghost 3D
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[#88B59A]">
              Autopista de 5 carriles · Lagos neón y fauna · 4 fases progresivas
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onAlternarRadio}
              aria-label="Cambiar emisora de radio"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#0A1610] px-3 text-xs font-semibold transition hover:border-white/25 active:scale-95"
              style={{ color: emisora.color }}
            >
              <Radio size={14} color={emisora.color} />
              <span>{emisora.nombre}</span>
            </button>

            <button
              type="button"
              onClick={onAlternarSonido}
              aria-label={silenciado ? 'Activar audio' : 'Silenciar audio'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#0A1610] text-[#CBD5E1] transition hover:border-white/25 active:scale-95"
            >
              {silenciado ? <VolumeX size={16} color="#94A3B8" /> : <Volume2 size={16} color="#A3E635" />}
            </button>
          </div>
        </header>

        {/* Escaparate animado en tiempo real + único botón principal de inicio */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#08130D]">
          <div ref={previewRef} className="relative h-[272px] w-full overflow-hidden">
            <PistaNeon
              ancho={anchoPreview}
              alto={272}
              distancia={demoDistancia}
              tiempo={demoTiempo}
              velocidad={motoActual.velocidadMax}
              bpmRadio={emisora.bpm}
              faseDificultad={fasePreview}
              carrilVisual={demoCarril}
              compacto
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <MotoGhost
                ancho={126}
                alto={110}
                escala={0.98}
                inclinacion={demoInclinacion}
                colorPrimario={motoActual.colorPrimario}
                colorSecundario={motoActual.colorSecundario}
                rpm={0.86}
                escudos={bonosSst.escudosIniciales}
              />
            </div>

            {/* Scrim superior sutil con telemetría limpia */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3"
              style={{
                background: 'linear-gradient(180deg, rgba(3,7,11,0.78) 0%, rgba(3,7,11,0) 100%)',
              }}
            >
              <span className="font-mono text-xs font-bold tabular-nums" style={{ color: motoActual.colorPrimario }}>
                {motoActual.nombre} · {Math.round(motoActual.velocidadMax * 7.2)} km/h
              </span>
              <span className="font-mono text-[11px] font-semibold" style={{ color: infoFasePreview.color }}>
                {infoFasePreview.nombre}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-4">
            {/* Selector de chasis de 3 motos */}
            <div className="grid grid-cols-3 gap-2">
              {LISTA_MOTOS.map((m) => {
                const activa = m.id === motoId;
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => onSeleccionarMoto(m.id)}
                    className={`flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.98] ${
                      activa
                        ? 'bg-[#0E2117]'
                        : 'border-white/10 bg-[#060E09] hover:border-white/20'
                    }`}
                    style={activa ? { borderColor: m.colorPrimario } : undefined}
                  >
                    <span className="truncate text-xs font-bold text-[#F8FAFC]">{m.nombre}</span>
                    <span className="font-mono text-[11px] tabular-nums text-[#88B59A]">
                      {m.vidaMaxima} HP · {Math.round(m.velocidadMax * 7.2)} km/h
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Estadísticas del chasis seleccionado */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-2.5">
              {barrasGarage.map((stat) => (
                <div key={stat.etiqueta} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#A7C4B5]">{stat.etiqueta}</span>
                    <span className="font-mono font-bold tabular-nums" style={{ color: stat.color }}>
                      {stat.valor}
                    </span>
                  </div>
                  <BarraSegmentadaHud
                    porcentaje={stat.valor}
                    color={stat.color}
                    segmentos={12}
                    alto={5}
                  />
                </div>
              ))}
            </div>

            {/* ÚNICO botón principal para iniciar el juego */}
            <button
              type="button"
              onClick={onIniciar}
              aria-label="Iniciar carrera"
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl text-sm font-black tracking-wide text-[#041008] shadow-lg shadow-[#22C55E]/20 transition hover:brightness-105 active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, #BEF264 0%, #22C55E 55%, #2DD4BF 100%)',
              }}
            >
              <Play size={18} color="#041008" fill="#041008" />
              <span>Iniciar Carrera</span>
            </button>
          </div>
        </section>

        {/* Métricas clave y Bono Cultura SST */}
        <section className="grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-[#08130D] py-3 text-center">
          <div className="px-2">
            <div className="font-mono text-lg font-black tabular-nums text-[#F8FAFC]">
              {record == null || record === 0 ? '—' : formatearEntero(record)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-[#88B59A]">Mejor marca</div>
          </div>
          <div className="px-2">
            <div className="font-mono text-lg font-black tabular-nums text-[#22D3EE]">
              {formatearEntero(puntosAcumulados)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-[#88B59A]">Puntos SST</div>
          </div>
          <div className="px-2">
            <div className="font-mono text-lg font-black tabular-nums text-[#A3E635]">
              {bonosSst.creditos}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-[#88B59A]">Créditos SST</div>
          </div>
        </section>

        {bonosSst.creditos > 0 && (
          <div className="flex items-center gap-3 rounded-xl border border-[#A3E635]/30 bg-[#0A1A11] px-4 py-3 text-xs text-[#CCE8DC]">
            <Shield size={16} color="#A3E635" className="shrink-0" />
            <span>
              Bonos activos:{' '}
              <strong className="font-semibold text-[#ECFCCB]">
                {[
                  bonosSst.pinturaNeon ? 'Librea Matrix Neón' : null,
                  bonosSst.nitroPlus ? 'Sobrecarga Nitro+' : null,
                  bonosSst.escudosIniciales > 0
                    ? `Escudo inicial x${motoId === 'titan' ? 2 : 1}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Acumulando para el primer desbloqueo (30 créditos)'}
              </strong>
            </span>
          </div>
        )}

        {/* Selector interactivo de horizontes por fase */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-bold text-[#F8FAFC]">Fases y escenarios del puente</h2>
            <span className="text-[11px] text-[#88B59A]">Toca una fase para previsualizar</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LISTA_FASES.map((f) => {
              const seleccionada = fasePreview === f.numero;
              return (
                <button
                  type="button"
                  key={f.numero}
                  onClick={() => setFasePreview(f.numero)}
                  className={`flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.98] ${
                    seleccionada ? 'bg-[#0D1E15]' : 'border-white/10 bg-[#07110C] hover:border-white/20'
                  }`}
                  style={seleccionada ? { borderColor: f.color } : undefined}
                >
                  <span className="font-mono text-[10px] font-bold" style={{ color: f.color }}>
                    Fase {f.numero}
                  </span>
                  <span className="truncate text-xs font-semibold text-[#E2F1E8]">{f.nombre}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Controles y mecánicas clave */}
        <section className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-[#08130D] p-4 text-xs text-[#9EC5B0]">
          <h2 className="text-sm font-bold text-[#F8FAFC]">Controles y tácticas</h2>
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#F8FAFC]">Teclado:</strong> ←/→ o A/D para cambiar de carril · ↑/W/Espacio para saltar barreras · ↓/Shift para Turbo Overdrive · P/Esc para pausa. También puedes tocar el lado izquierdo o derecho de la pista o deslizar el dedo.
          </p>
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-start gap-2">
              <Heart size={14} color="#22C55E" className="mt-0.5 shrink-0" />
              <span>
                <strong className="font-semibold text-[#E2F1E8]">Núcleo Recuperador:</strong> restaura +30 % de integridad o añade +1 escudo al 100 %.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Flame size={14} color="#E879F9" className="mt-0.5 shrink-0" />
              <span>
                <strong className="font-semibold text-[#E2F1E8]">5 Obstáculos progresivos:</strong> supera Barreras saltables, Contenedores, Drones con aviso ámbar, Torretas de Plasma y Camiones Convoy que escalan en densidad con cada fase.
              </span>
            </div>
          </div>
        </section>

        {/* Podio Top 5 */}
        <section className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#08130D] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F8FAFC]">Podio Top 5</h2>
            <Trophy size={15} color="#F59E0B" />
          </div>
          {ranking.length === 0 ? (
            <p className="text-xs text-[#88B59A]">
              Aún no hay marcas registradas. Inicia tu primera carrera para inaugurar el podio.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {ranking.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-6 font-mono text-xs font-bold tabular-nums"
                      style={{
                        color:
                          idx === 0
                            ? '#F59E0B'
                            : idx === 1
                              ? '#E2E8F0'
                              : idx === 2
                                ? '#FB923C'
                                : '#22D3EE',
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-mono text-sm font-bold tabular-nums text-[#F8FAFC]">
                        {formatearEntero(item.puntos)} pts
                      </div>
                      <div className="text-[11px] text-[#88B59A]">
                        {formatearEntero(item.distancia)} m · Fase {item.fase ?? 1}
                        {item.moto ? ` · ${item.moto}` : ''}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#6B8E7A]">{item.fecha}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
