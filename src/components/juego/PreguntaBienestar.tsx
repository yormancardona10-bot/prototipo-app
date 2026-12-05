// Pausa de bienestar: aparece tras un impacto y detiene la carrera.
// Acertar recupera vida y suma puntos; fallar solo muestra la explicación.

import React from 'react';
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  HeartPulse,
  Lightbulb,
} from 'lucide-react';
import { formatearEntero } from '@/utils/formato';
import type {
  PreguntaBienestar as Pregunta,
  RespuestaBienestar,
} from '@/data/bienestarJuego';

interface Props {
  pregunta: Pregunta;
  respuesta: RespuestaBienestar | null;
  dano: number;
  vidaActual: number;
  onResponder: (indice: number) => void;
  onContinuar: () => void;
}

const LETRAS = ['A', 'B', 'C'];

export function PreguntaBienestar({
  pregunta,
  respuesta,
  dano,
  vidaActual,
  onResponder,
  onContinuar,
}: Props) {
  const contestada = respuesta != null;

  return (
    <div className="absolute inset-0 z-[600] flex items-center justify-center overflow-y-auto bg-[#04010B]/95 px-4 py-5">
      <div className="relative flex w-full max-w-[460px] flex-col gap-3 overflow-hidden rounded-[22px] border border-[#22C55E]/45 bg-[#0A140E] p-[18px]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(34, 197, 94, 0.16) 0%, rgba(4, 1, 11, 0) 100%)',
          }}
        />

        <div className="relative flex w-fit items-center gap-1.5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/12 px-2.5 py-1">
          <HeartPulse size={13} color="#22C55E" />
          <span className="text-[8.5px] font-black tracking-[0.8px] text-[#86EFAC]">
            PAUSA DE BIENESTAR
          </span>
        </div>

        <h2 className="relative text-[25px] font-black leading-tight tracking-[-0.5px] text-[#F0FDF4]">
          Cuida tu vida
        </h2>

        <p className="relative text-[12px] leading-[18px] text-[#B6C8BE]">
          Recibiste <span className="font-extrabold text-[#FCA5A5]">-{dano} de vida</span> y te queda{' '}
          <span className="font-black text-[#86EFAC]">{vidaActual} %</span>. Acierta y recuperas{' '}
          <span className="font-black text-[#86EFAC]">+15</span>.
        </p>

        <div className="relative rounded-[10px] border-l-[3px] border-l-[#22C55E] bg-[#22C55E]/7 px-3 py-2.5">
          <p className="text-[14px] font-extrabold leading-5 text-[#F0FDF4]">{pregunta.pregunta}</p>
        </div>

        <div className="relative flex flex-col gap-2">
          {pregunta.opciones.map((opcion, indice) => {
            const esCorrecta = indice === pregunta.correcta;
            const esSeleccionada = respuesta?.indice === indice;
            const mostrarCorrecta = contestada && esCorrecta;
            const mostrarIncorrecta = contestada && esSeleccionada && !esCorrecta;

            let estiloOpcion = 'border-slate-400/30 bg-white/[0.03] hover:bg-[#22C55E]/10';
            if (mostrarCorrecta) estiloOpcion = 'border-[#22C55E] bg-[#22C55E]/15';
            else if (mostrarIncorrecta) estiloOpcion = 'border-[#EF4444] bg-[#EF4444]/12';
            else if (contestada) estiloOpcion = 'border-slate-400/20 bg-white/[0.02] opacity-55';

            return (
              <button
                type="button"
                key={opcion}
                onClick={contestada ? undefined : () => onResponder(indice)}
                disabled={contestada}
                aria-label={`Opción ${LETRAS[indice]}: ${opcion}`}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2.5 text-left transition ${
                  contestada ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                } ${estiloOpcion}`}
              >
                <span
                  className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border text-[11px] font-black ${
                    mostrarCorrecta
                      ? 'border-[#22C55E] bg-[#22C55E] text-[#04010B]'
                      : mostrarIncorrecta
                        ? 'border-[#EF4444] bg-[#EF4444] text-[#04010B]'
                        : 'border-slate-400/30 bg-slate-400/15 text-slate-200'
                  }`}
                >
                  {LETRAS[indice]}
                </span>
                <span
                  className={`flex-1 text-[11.5px] leading-4 ${
                    mostrarCorrecta || mostrarIncorrecta
                      ? 'font-bold text-[#F0FDF4]'
                      : 'text-[#D7E3DC]'
                  }`}
                >
                  {opcion}
                </span>
                {mostrarCorrecta && <CircleCheck size={18} color="#22C55E" />}
                {mostrarIncorrecta && <CircleX size={18} color="#EF4444" />}
              </button>
            );
          })}
        </div>

        {respuesta && (
          <div
            className={`relative flex flex-col gap-1.5 rounded-xl border p-3 ${
              respuesta.correcta
                ? 'border-[#22C55E]/45 bg-[#22C55E]/10'
                : 'border-[#EF4444]/45 bg-[#EF4444]/10'
            }`}
          >
            <div className="flex items-center gap-1.5">
              {respuesta.correcta ? (
                <CircleCheck size={17} color="#22C55E" />
              ) : (
                <CircleX size={17} color="#EF4444" />
              )}
              <span
                className="flex-1 text-[9.5px] font-black tracking-[0.5px]"
                style={{ color: respuesta.correcta ? '#22C55E' : '#EF4444' }}
              >
                {respuesta.correcta
                  ? `¡CORRECTO! ${respuesta.vida > 0 ? `+${respuesta.vida} VIDA` : 'VIDA AL MÁXIMO'} · +${formatearEntero(respuesta.puntos)} PTS`
                  : 'RESPUESTA INCORRECTA'}
              </span>
            </div>

            {!respuesta.correcta && (
              <p className="text-[10.5px] font-bold leading-[15px] text-[#FCA5A5]">
                La respuesta correcta era: {pregunta.opciones[pregunta.correcta]}
              </p>
            )}

            <div className="flex items-start gap-1.5">
              <Lightbulb size={14} color="#FDE68A" className="mt-0.5 shrink-0" />
              <p className="flex-1 text-[10.5px] leading-[15px] text-[#C7D2CB]">
                {pregunta.explicacion}
              </p>
            </div>
          </div>
        )}

        {respuesta ? (
          <button
            type="button"
            onClick={onContinuar}
            aria-label="Continuar la carrera"
            className="relative mt-0.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3.5 text-[12.5px] font-black tracking-[0.5px] text-[#04010B] transition hover:brightness-105 active:scale-[0.99]"
            style={{ background: 'linear-gradient(135deg, #22D3EE 0%, #22C55E 100%)' }}
          >
            <span>CONTINUAR CARRERA</span>
            <ArrowRight size={18} color="#04010B" />
          </button>
        ) : (
          <p className="relative text-center text-[9.5px] text-[#6B7F91]">
            La carrera está en pausa mientras respondes.
          </p>
        )}
      </div>
    </div>
  );
}
