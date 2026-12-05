// Error boundary táctico para aislar errores de renderizado en SISGESST.

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundaryTactico extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Error inesperado en la vista.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050B07] p-6 text-[#F2FFF7]">
          <div className="w-full max-w-md rounded-2xl border border-[#EF4444]/50 bg-[#09160F] p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/15">
              <AlertTriangle size={24} color="#EF4444" />
            </div>
            <h2 className="text-lg font-extrabold text-[#F2FFF7]">Falla aislada en módulo SST</h2>
            <p className="mt-2 text-xs text-[#9EC5B0]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#A3E635] px-4 py-2.5 text-xs font-black text-[#050B07]"
            >
              <RotateCcw size={14} />
              Reintentar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function ErrorBoundaryRuta({
  error,
  retry,
}: {
  error: Error;
  retry: () => Promise<void> | void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050B07] p-6 text-[#F2FFF7]">
      <div className="w-full max-w-md rounded-2xl border border-[#EF4444]/50 bg-[#09160F] p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/15">
          <AlertTriangle size={24} color="#EF4444" />
        </div>
        <h2 className="text-lg font-extrabold text-[#F2FFF7]">Falla aislada en ruta SST</h2>
        <p className="mt-2 text-xs text-[#9EC5B0]">
          {error?.message || 'Error inesperado en la vista.'}
        </p>
        <button
          type="button"
          onClick={() => void retry()}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#A3E635] px-4 py-2.5 text-xs font-black text-[#050B07]"
        >
          <RotateCcw size={14} />
          Reintentar
        </button>
      </div>
    </div>
  );
}

