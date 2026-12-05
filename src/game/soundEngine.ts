// Motor de audio procedural (Web Audio API) para F5 Ghost 3D.
// 100 % offline, cero archivos externos, desbloqueo seguro ante políticas del navegador.

import type { EmisoraRadioId } from './f5Ghost';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private silenciado = false;
  private radioTimer: ReturnType<typeof setInterval> | null = null;
  private pasoRadio = 0;

  private obtenerCtx(): AudioContext | null {
    if (this.silenciado || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  desbloquear(): void {
    this.obtenerCtx();
  }

  estaSilenciado(): boolean {
    return this.silenciado;
  }

  alternarSilencio(): boolean {
    this.silenciado = !this.silenciado;
    if (this.silenciado) {
      this.detenerRadio();
    }
    return this.silenciado;
  }

  private tono(
    frecuenciaInicio: number,
    frecuenciaFin: number,
    duracion: number,
    tipo: OscillatorType = 'triangle',
    volumen = 0.08,
    retraso = 0
  ): void {
    const ctx = this.obtenerCtx();
    if (!ctx) return;

    const ahora = ctx.currentTime + retraso;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(Math.max(40, frecuenciaInicio), ahora);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, frecuenciaFin), ahora + duracion);

    gain.gain.setValueAtTime(0.0001, ahora);
    gain.gain.linearRampToValueAtTime(volumen, ahora + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ahora);
    osc.stop(ahora + duracion + 0.02);
  }

  private ruido(duracion: number, volumen = 0.09, corte = 650): void {
    const ctx = this.obtenerCtx();
    if (!ctx) return;

    const longitud = Math.max(1, Math.floor(ctx.sampleRate * duracion));
    const buffer = ctx.createBuffer(1, longitud, ctx.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < longitud; i++) {
      datos[i] = Math.random() * 2 - 1;
    }

    const fuente = ctx.createBufferSource();
    fuente.buffer = buffer;

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(corte, ctx.currentTime);
    filtro.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + duracion);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volumen, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duracion);

    fuente.connect(filtro);
    filtro.connect(gain);
    gain.connect(ctx.destination);
    fuente.start();
    fuente.stop(ctx.currentTime + duracion + 0.02);
  }

  carril(direccion: -1 | 1): void {
    const base = direccion < 0 ? 290 : 340;
    this.tono(base, base * 1.45, 0.085, 'sine', 0.055);
  }

  salto(): void {
    this.tono(220, 620, 0.16, 'triangle', 0.075);
    this.tono(440, 880, 0.12, 'sine', 0.04, 0.04);
  }

  rampa(): void {
    this.tono(260, 880, 0.22, 'sawtooth', 0.06);
    this.tono(520, 1180, 0.18, 'triangle', 0.06, 0.06);
  }

  celda(): void {
    this.tono(660, 990, 0.09, 'sine', 0.07);
    this.tono(990, 1320, 0.12, 'triangle', 0.06, 0.06);
  }

  recuperador(): void {
    this.tono(523.25, 523.25, 0.12, 'sine', 0.075, 0);
    this.tono(659.25, 659.25, 0.12, 'sine', 0.075, 0.07);
    this.tono(783.99, 1046.5, 0.22, 'triangle', 0.08, 0.14);
  }

  roce(multiplicador: number): void {
    const escala = 1 + Math.min(4, multiplicador - 1) * 0.14;
    this.tono(540 * escala, 1020 * escala, 0.11, 'sawtooth', 0.055);
    this.tono(820 * escala, 1360 * escala, 0.1, 'sine', 0.045, 0.04);
  }

  turbo(): void {
    this.ruido(0.32, 0.08, 1800);
    this.tono(130, 520, 0.34, 'sawtooth', 0.085);
    this.tono(260, 780, 0.28, 'triangle', 0.06, 0.05);
  }

  escudo(): void {
    this.tono(720, 320, 0.18, 'triangle', 0.08);
    this.tono(1080, 1440, 0.12, 'sine', 0.06, 0.05);
  }

  choque(): void {
    this.ruido(0.28, 0.14, 520);
    this.tono(150, 48, 0.26, 'sawtooth', 0.12);
  }

  cuenta(valor: number): void {
    if (valor > 0) {
      this.tono(440, 420, 0.12, 'triangle', 0.07);
    } else {
      this.tono(660, 880, 0.18, 'triangle', 0.09);
      this.tono(880, 1320, 0.22, 'sine', 0.07, 0.06);
    }
  }

  cambioFase(): void {
    this.tono(440, 440, 0.1, 'triangle', 0.07, 0);
    this.tono(554.37, 554.37, 0.1, 'triangle', 0.07, 0.09);
    this.tono(659.25, 880, 0.24, 'triangle', 0.08, 0.18);
  }

  iniciarRadio(emisora: EmisoraRadioId): void {
    this.detenerRadio();
    if (this.silenciado || emisora === 'off') return;
    const bpm = emisora === 'industrial' ? 138 : 124;
    const intervaloMs = Math.round((60 / bpm / 2) * 1000);
    const notasSynth = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const notasInd = [98, 98, 116.54, 98, 130.81, 98, 146.83, 116.54];
    const linea = emisora === 'industrial' ? notasInd : notasSynth;

    this.pasoRadio = 0;
    this.radioTimer = setInterval(() => {
      if (this.silenciado) return;
      const nota = linea[this.pasoRadio % linea.length];
      const esPulso = this.pasoRadio % 2 === 0;
      this.tono(
        nota,
        nota * 0.98,
        0.13,
        emisora === 'industrial' ? 'sawtooth' : 'triangle',
        esPulso ? 0.036 : 0.022
      );
      if (esPulso && this.pasoRadio % 4 === 0) {
        this.tono(92, 42, 0.09, 'sine', 0.048);
      }
      this.pasoRadio += 1;
    }, intervaloMs);
  }

  detenerRadio(): void {
    if (this.radioTimer) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
