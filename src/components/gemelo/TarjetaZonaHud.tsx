// Tarjeta HUD flotante de una zona de planta: peligros activos GTC-45, Inspección Rápida y What-If.

import React, { useMemo, useState } from 'react';
import { ClipboardList, FlaskConical, ShieldAlert, X } from 'lucide-react';
import type { ZonaPlanta } from '@/data/zonasPlanta';
import type { RiesgoZona } from '@/utils/riesgoZonas';
import { colorHexNivelRiesgo, planControles, simularMitigacionGtc45 } from '@/utils/calculos';
import { formatearEntero } from '@/utils/formato';
import { BarraSegmentadaHud } from '@/components/ui/BarraSegmentadaHud';
import type { TipoControl } from '@/types/sst';

interface Props {
  zona: ZonaPlanta;
  riesgo: RiesgoZona;
  onCerrar: () => void;
  onInspeccionRapida: () => void;
  onMedir: (tipo: TipoControl | null) => void;
}

export function TarjetaZonaHud({ zona, riesgo, onCerrar, onInspeccionRapida, onMedir }: Props) {
  const [verWhatIf, setVerWhatIf] = useState(false);
  const [control, setControl] = useState<TipoControl | null>(null);

  const principal = riesgo.peligros[0];
  const controles = useMemo(
    () => planControles('I', principal?.peligro.categoria),
    [principal?.peligro.categoria]
  );
  const sim = useMemo(
    () =>
      principal
        ? simularMitigacionGtc45(principal.peligro.nd, principal.peligro.ne, principal.peligro.nc, control)
        : null,
    [principal, control]
  );

  const elegir = (tipo: TipoControl) => {
    const nuevo = control === tipo ? null : tipo;
    setControl(nuevo);
    onMedir(nuevo);
  };

  return (
    <div
      className="flex w-full flex-col gap-2.5 rounded-2xl border bg-[#07130C]/95 p-3.5"
      style={{ borderColor: `${riesgo.color}88` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-[9.5px] font-black tracking-[0.6px]" style={{ color: riesgo.color }}>
            {riesgo.etiqueta.toUpperCase()}
          </div>
          <h3 className="text-[17px] font-extrabold text-[#F2FFF7]">{zona.nombre}</h3>
          <p className="text-[11px] text-[#88B59A]">{zona.descripcion}</p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar tarjeta de zona"
          className="cursor-pointer rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>

      {riesgo.peligros.length === 0 ? (
        <p className="text-xs text-[#9EC5B0]">
          No hay peligros GTC-45 valorados en esta zona para la empresa activa.
        </p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {riesgo.peligros.slice(0, 4).map((v) => {
            const hex = colorHexNivelRiesgo(v.nivelId);
            return (
              <div
                key={v.peligro.id}
                className="flex items-center gap-2 rounded-[9px] border-l-[3px] bg-[#060E09] p-2.5"
                style={{ borderLeftColor: hex }}
              >
                <ShieldAlert size={14} color={hex} className="shrink-0" />
                <span className="line-clamp-2 flex-1 text-xs text-[#E2F1E8]">
                  {v.peligro.descripcion}
                </span>
                <span className="shrink-0 font-mono text-[11px] font-black" style={{ color: hex }}>
                  NR {formatearEntero(v.nr)}
                </span>
              </div>
            );
          })}
          {riesgo.peligros.length > 4 && (
            <span className="text-[10.5px] text-[#6B8E7A]">
              +{riesgo.peligros.length - 4} peligros más
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onInspeccionRapida}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#A3E635] bg-[#A3E635] py-2.5 text-xs font-black text-[#050B07] transition active:scale-95"
        >
          <ClipboardList size={14} />
          <span>Inspección rápida</span>
        </button>
        <button
          type="button"
          disabled={!principal}
          onClick={() => setVerWhatIf((v) => !v)}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border py-2.5 text-xs font-extrabold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 ${
            verWhatIf
              ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#ECFCCB]'
              : 'border-[#1E3A2A] bg-[#050B07] text-[#ECFCCB] hover:border-[#A3E635]/50'
          }`}
        >
          <FlaskConical size={14} color={principal ? '#A3E635' : '#475569'} />
          <span>What-If</span>
        </button>
      </div>

      {verWhatIf && principal && sim && (
        <div className="flex flex-col gap-2 rounded-[11px] border border-[#1B3526] bg-[#060E09] p-3">
          <div className="truncate text-[11px] font-bold text-[#CCE8DC]">
            Punto crítico: {principal.peligro.descripcion}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {controles.map((c) => {
              const activo = control === c.tipo;
              return (
                <button
                  type="button"
                  key={c.tipo}
                  onClick={() => elegir(c.tipo)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[10.5px] font-extrabold transition ${
                    activo
                      ? 'border-[#A3E635] bg-[#A3E635] text-[#050B07]'
                      : 'border-[#1E3A2A] bg-[#050B07] text-[#A7C4B5] hover:border-[#A3E635]/50'
                  }`}
                >
                  {c.nombre.replace(/^\d\. /, '')}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 font-mono text-[13px] font-black">
            <span className="text-[#F2FFF7]">NR {formatearEntero(sim.base.nr)}</span>
            <span className="text-[#88B59A]">→</span>
            <span style={{ color: colorHexNivelRiesgo(sim.residual.nivel.id) }}>
              NR {formatearEntero(sim.residual.nr)} (Nivel {sim.residual.nivel.id})
            </span>
          </div>
          <BarraSegmentadaHud
            porcentaje={sim.reduccionPct}
            color={colorHexNivelRiesgo(sim.residual.nivel.id)}
            segmentos={14}
            alto={6}
          />
          <span className="text-[11px] text-[#88B59A]">
            Reducción proyectada: {sim.reduccionPct}%
          </span>
        </div>
      )}
    </div>
  );
}
