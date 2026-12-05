// Sistema de diseño reutilizable Cyber-Industrial Matrix para SISGESST Web.

import React, { type ReactNode } from 'react';
import { useRouter, type Href } from 'expo-router';
import { ArrowLeft } from 'lucide-react';
import { useHaptics } from '@/composables/useHaptics';

interface EncabezadoProps {
  contexto: string;
  titulo: string;
  mostrarVolver?: boolean;
  derecha?: ReactNode;
}

export function EncabezadoMatrix({
  contexto,
  titulo,
  mostrarVolver = true,
  derecha,
}: EncabezadoProps) {
  const { ligero } = useHaptics();
  const router = useRouter();

  const volver = () => {
    ligero();
    if (router.canGoBack()) router.back();
    else router.replace('/panel' as Href);
  };

  return (
    <header className="flex w-full items-center gap-3">
      {mostrarVolver && (
        <button
          type="button"
          onClick={volver}
          aria-label="Volver"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#A3E635]/40 bg-[#09160F] transition active:scale-95 hover:border-[#A3E635]"
        >
          <ArrowLeft size={19} color="#A3E635" />
        </button>
      )}

      <div className="min-w-0 flex-1">
        <div className="truncate text-[10px] font-extrabold uppercase tracking-[0.7px] text-[#2DD4BF]">
          {contexto}
        </div>
        <h1 className="truncate text-[20px] font-extrabold tracking-[-0.3px] text-[#F2FFF7]">
          {titulo}
        </h1>
      </div>

      {derecha}
    </header>
  );
}

interface BotonProps {
  texto: string;
  icono?: ReactNode;
  variante?: 'primario' | 'secundario';
  compacto?: boolean;
  deshabilitado?: boolean;
  onPress: () => void;
}

export function BotonResorteMatrix({
  texto,
  icono,
  variante = 'primario',
  compacto = false,
  deshabilitado = false,
  onPress,
}: BotonProps) {
  const { medio } = useHaptics();

  const handleClick = () => {
    if (deshabilitado) return;
    medio();
    onPress();
  };

  if (variante === 'primario') {
    return (
      <button
        type="button"
        disabled={deshabilitado}
        onClick={handleClick}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[11px] border border-[#D9F99D] bg-gradient-to-br from-[#BEF264] to-[#22C55E] font-black text-[#041008] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 ${
          compacto ? 'px-3 py-2 text-[11.5px]' : 'px-4 py-2.5 text-[13px]'
        }`}
      >
        {icono}
        <span>{texto}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={deshabilitado}
      onClick={handleClick}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[11px] border border-[#2DD4BF]/45 bg-[#09160F] font-extrabold text-[#ECFCCB] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 ${
        compacto ? 'px-3 py-2 text-[11.5px]' : 'px-4 py-2.5 text-[13px]'
      }`}
    >
      {icono}
      <span>{texto}</span>
    </button>
  );
}

interface TarjetaProps {
  children: ReactNode;
  colorAcento?: string;
  className?: string;
}

export function TarjetaHairlineMatrix({
  children,
  colorAcento,
  className = '',
}: TarjetaProps) {
  return (
    <section
      className={`relative flex w-full flex-col gap-3 overflow-hidden rounded-[15px] border bg-[#09160F] p-4 ${className}`}
      style={{
        borderColor: colorAcento ? `${colorAcento}48` : 'rgba(34, 197, 94, 0.24)',
      }}
    >
      {colorAcento && (
        <div
          className="pointer-events-none absolute top-0 right-4 left-4 h-[2px] rounded-full opacity-85"
          style={{ backgroundColor: colorAcento }}
        />
      )}
      {children}
    </section>
  );
}
