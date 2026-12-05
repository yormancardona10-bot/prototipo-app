// Modal táctico del Puente de Sincronización Offline: QR compacto, JSON firmado e importación.

import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download, FileJson, QrCode, ShieldCheck, X } from 'lucide-react';
import { useSstStore } from '@/stores/useSstStore';
import { useHaptics } from '@/composables/useHaptics';
import { crearResumenQr, firmarPaquete, validarPaqueteImportado } from '@/utils/syncBridge';

type Modo = 'qr' | 'json' | 'importar';

interface Props {
  visible: boolean;
  onCerrar: () => void;
}

export function SyncBridgeModal({ visible, onCerrar }: Props) {
  const { ligero, exito, advertencia } = useHaptics();
  const estado = useSstStore((s) => s.estado);
  const hallazgos = useSstStore((s) => s.hallazgos);
  const generarPaqueteSync = useSstStore((s) => s.generarPaqueteSync);
  const marcarColaExportada = useSstStore((s) => s.marcarColaExportada);
  const despachar = useSstStore((s) => s.despachar);

  const [modo, setModo] = useState<Modo>('qr');
  const [textoImport, setTextoImport] = useState('');
  const [copiado, setCopiado] = useState(false);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);

  const paquete = useMemo(
    () => (visible ? firmarPaquete(generarPaqueteSync(), estado) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, estado, hallazgos]
  );
  const resumenQr = useMemo(() => (paquete ? crearResumenQr(paquete) : ''), [paquete]);
  const json = useMemo(() => (paquete ? JSON.stringify(paquete, null, 2) : ''), [paquete]);

  if (!visible) return null;

  const cambiarModo = (m: Modo) => {
    ligero();
    setModo(m);
    setMensaje(null);
  };

  const copiarJson = async () => {
    if (!paquete) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(paquete));
      await marcarColaExportada();
      setCopiado(true);
      exito();
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      advertencia();
    }
  };

  const descargarJson = async () => {
    if (!paquete) return;
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sisgesst-sync-${paquete.cuerpo.empresaActiva.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
      await marcarColaExportada();
      exito();
    } catch {
      advertencia();
    }
  };

  const importar = () => {
    const r = validarPaqueteImportado(textoImport.trim());
    if (!r.ok) {
      advertencia();
      setMensaje({ ok: false, texto: r.error });
      return;
    }
    const { cuerpo } = r.paquete;
    if (cuerpo.empresaActiva.id !== estado.empresaActivaId) {
      advertencia();
      setMensaje({
        ok: false,
        texto: `El paquete pertenece a «${cuerpo.empresaActiva.nombre}». Activa esa empresa antes de importar.`,
      });
      return;
    }
    let aplicados = 0;
    for (const item of cuerpo.evaluacionesEstandar) {
      const ev = estado.evaluaciones.find(
        (e) => e.empresaId === estado.empresaActivaId && e.estandarId === item.estandarId
      );
      if (ev && ev.estado !== item.estado) {
        despachar({ tipo: 'marcarEstandar', evaluacionId: ev.id, estado: item.estado });
        aplicados += 1;
      }
    }
    exito();
    setMensaje({ ok: true, texto: `Importación verificada (checksum OK). ${aplicados} estándares actualizados.` });
    setTextoImport('');
  };

  const TABS: Array<{ id: Modo; label: string; Icono: typeof QrCode }> = [
    { id: 'qr', label: 'QR', Icono: QrCode },
    { id: 'json', label: 'JSON', Icono: FileJson },
    { id: 'importar', label: 'Importar', Icono: Download },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4"
      onClick={onCerrar}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col gap-3 rounded-t-[22px] border border-[#22C55E]/40 bg-[#08130C] p-5 sm:rounded-[22px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[9.5px] font-black tracking-[0.8px] text-[#2DD4BF]">
              PUENTE OFFLINE · SIN INTERNET
            </div>
            <h2 className="text-[17px] font-extrabold text-[#F2FFF7]">
              Sincronización App ↔ Web
            </h2>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar sincronización"
            className="cursor-pointer rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2">
          {TABS.map(({ id, label, Icono }) => (
            <button
              type="button"
              key={id}
              onClick={() => cambiarModo(id)}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border py-2 text-xs font-extrabold transition ${
                modo === id
                  ? 'border-[#A3E635] bg-[#A3E635] text-[#050B07]'
                  : 'border-[#1E3A2A] bg-[#050B07] text-[#88B59A] hover:border-[#22C55E]/60'
              }`}
            >
              <Icono size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto pr-1">
          {modo === 'qr' && paquete && (
            <div className="flex flex-col items-center gap-3 py-1">
              <div className="rounded-[14px] bg-white p-3">
                <QRCodeSVG value={resumenQr} size={200} bgColor="#FFFFFF" fgColor="#050B07" level="L" />
              </div>
              <p className="text-center text-[11.5px] leading-relaxed text-[#9EC5B0]">
                Resumen compacto: empresa, cumplimiento PHVA (
                {paquete.cuerpo.resumenPhva.puntajeGlobal ?? '—'}%) y hallazgos críticos. Escanéalo
                desde otro dispositivo SISGESST.
              </p>
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-[#A3E635]">
                <ShieldCheck size={14} color="#A3E635" />
                <span>
                  checksum {paquete.firma.checksum} · {paquete.firma.firmadoEn.slice(0, 19)}
                </span>
              </div>
            </div>
          )}

          {modo === 'json' && paquete && (
            <>
              <pre className="max-h-[280px] overflow-auto rounded-xl border border-[#1B3526] bg-[#030805] p-3 font-mono text-[10.5px] leading-relaxed text-[#A3E635]">
                {json}
              </pre>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copiarJson}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#A3E635] py-3 text-xs font-black text-[#050B07] transition active:scale-95"
                >
                  {copiado ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiado ? 'Copiado' : 'Copiar JSON'}</span>
                </button>
                <button
                  type="button"
                  onClick={descargarJson}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#A3E635]/50 bg-[#0B1710] py-3 text-xs font-extrabold text-[#ECFCCB] transition active:scale-95"
                >
                  <Download size={15} />
                  <span>Descargar .json</span>
                </button>
              </div>
            </>
          )}

          {modo === 'importar' && (
            <>
              <p className="text-center text-[11.5px] leading-relaxed text-[#9EC5B0]">
                Pega el JSON firmado generado por otro dispositivo. Se valida el checksum antes de
                actualizar los estándares.
              </p>
              <textarea
                rows={6}
                value={textoImport}
                onChange={(e) => setTextoImport(e.target.value)}
                placeholder='{"cuerpo":{...},"firma":{...}}'
                className="w-full rounded-xl border border-[#1E3A2A] bg-[#030805] p-3 font-mono text-[11px] text-[#F2FFF7] placeholder-[#6B8E7A] focus:border-[#A3E635] focus:outline-none"
              />
              <button
                type="button"
                disabled={textoImport.trim().length === 0}
                onClick={importar}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#A3E635] py-3 text-sm font-black text-[#050B07] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Download size={16} />
                <span>Validar e importar</span>
              </button>
            </>
          )}

          {mensaje && (
            <div
              className={`rounded-[10px] border p-2.5 text-xs font-bold ${
                mensaje.ok
                  ? 'border-[#A3E635] text-[#A3E635]'
                  : 'border-[#EF4444] text-[#FCA5A5]'
              }`}
            >
              {mensaje.texto}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
