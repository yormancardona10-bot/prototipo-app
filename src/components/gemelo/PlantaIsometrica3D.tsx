// Planta industrial cyber-industrial en pseudo-3D (proyección isométrica con rotación libre).
// Render SVG puro con arrastre de ratón/táctil para rotar, zoom y selección de zona.

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Minus, Plus, RotateCw } from 'lucide-react';
import { ZONAS_PLANTA, type ZonaPlanta, type ZonaPrincipalId } from '@/data/zonasPlanta';
import type { RiesgoZona } from '@/utils/riesgoZonas';

interface Props {
  ancho?: number;
  alto?: number;
  riesgos: Record<ZonaPrincipalId, RiesgoZona>;
  zonaActiva: ZonaPrincipalId | null;
  onSeleccionar: (id: ZonaPrincipalId) => void;
}

interface Punto {
  x: number;
  y: number;
}

interface CaraDibujo {
  puntos: string;
  tipo: 'top' | 'lado';
  sombra: number;
}

interface ZonaProyectada {
  zona: ZonaPlanta;
  profundidad: number;
  caras: CaraDibujo[];
  aura: string;
  centroTop: Punto;
}

const YAW_INICIAL = Math.PI / 5;
const ZOOM_MIN = 0.65;
const ZOOM_MAX = 1.9;

function hexConAlpha(hex: string, alpha: number): string {
  const limpio = hex.replace('#', '');
  const r = parseInt(limpio.slice(0, 2), 16);
  const g = parseInt(limpio.slice(2, 4), 16);
  const b = parseInt(limpio.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function PlantaIsometrica3D({ ancho = 520, alto = 320, riesgos, zonaActiva, onSeleccionar }: Props) {
  const [yaw, setYaw] = useState(YAW_INICIAL);
  const [zoom, setZoom] = useState(1);
  const arrastrandoRef = useRef(false);
  const movioRef = useRef(false);
  const inicioXRef = useRef(0);
  const yawInicioRef = useRef(YAW_INICIAL);

  const aplicarZoom = useCallback((valor: number) => {
    setZoom(Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, valor)));
  }, []);

  const proyectadas = useMemo<ZonaProyectada[]>(() => {
    const escala = (ancho / 11.5) * zoom;
    const cx = ancho / 2;
    const cy = alto * 0.6;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    const proyectar = (x: number, y: number, z: number): Punto => {
      const xr = x * cos - y * sin;
      const yr = x * sin + y * cos;
      return { x: cx + xr * escala, y: cy + yr * escala * 0.55 - z * escala * 0.85 };
    };
    const pts = (lista: Punto[]) => lista.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    return ZONAS_PLANTA.map((zona) => {
      const x0 = zona.x;
      const x1 = zona.x + zona.ancho;
      const y0 = zona.y;
      const y1 = zona.y + zona.fondo;
      const h = zona.alto;

      const lados: Array<{ n: Punto; esquinas: Array<[number, number, number]>; sombra: number }> = [
        { n: { x: 1, y: 0 }, esquinas: [[x1, y0, 0], [x1, y1, 0], [x1, y1, h], [x1, y0, h]], sombra: 0.55 },
        { n: { x: -1, y: 0 }, esquinas: [[x0, y0, 0], [x0, y1, 0], [x0, y1, h], [x0, y0, h]], sombra: 0.4 },
        { n: { x: 0, y: 1 }, esquinas: [[x0, y1, 0], [x1, y1, 0], [x1, y1, h], [x0, y1, h]], sombra: 0.7 },
        { n: { x: 0, y: -1 }, esquinas: [[x0, y0, 0], [x1, y0, 0], [x1, y0, h], [x0, y0, h]], sombra: 0.3 },
      ];

      const caras: CaraDibujo[] = [];
      for (const lado of lados) {
        const normalY = lado.n.x * sin + lado.n.y * cos;
        if (normalY > 0.02) {
          caras.push({
            puntos: pts(lado.esquinas.map(([x, y, z]) => proyectar(x, y, z))),
            tipo: 'lado',
            sombra: lado.sombra,
          });
        }
      }
      const top = [proyectar(x0, y0, h), proyectar(x1, y0, h), proyectar(x1, y1, h), proyectar(x0, y1, h)];
      caras.push({ puntos: pts(top), tipo: 'top', sombra: 1 });

      const margen = 0.35;
      const aura = pts([
        proyectar(x0 - margen, y0 - margen, 0),
        proyectar(x1 + margen, y0 - margen, 0),
        proyectar(x1 + margen, y1 + margen, 0),
        proyectar(x0 - margen, y1 + margen, 0),
      ]);

      const centroX = (x0 + x1) / 2;
      const centroY = (y0 + y1) / 2;

      return {
        zona,
        profundidad: centroX * sin + centroY * cos,
        caras,
        aura,
        centroTop: proyectar(centroX, centroY, h),
      };
    }).sort((a, b) => a.profundidad - b.profundidad);
  }, [ancho, alto, yaw, zoom]);

  const suelo = useMemo(() => {
    const escala = (ancho / 11.5) * zoom;
    const cx = ancho / 2;
    const cy = alto * 0.6;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const p = (x: number, y: number): Punto => ({
      x: cx + (x * cos - y * sin) * escala,
      y: cy + (x * sin + y * cos) * escala * 0.55,
    });
    const esquinas = [p(-5, -4.2), p(5, -4.2), p(5, 4.8), p(-5, 4.8)];
    const lineas: Array<[Punto, Punto]> = [];
    for (let gx = -5; gx <= 5; gx += 1) lineas.push([p(gx, -4.2), p(gx, 4.8)]);
    for (let gy = -4; gy <= 4.8; gy += 1) lineas.push([p(-5, gy), p(5, gy)]);
    return { poligono: esquinas.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' '), lineas };
  }, [ancho, alto, yaw, zoom]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    arrastrandoRef.current = true;
    movioRef.current = false;
    inicioXRef.current = e.clientX;
    yawInicioRef.current = yaw;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastrandoRef.current) return;
    const dx = e.clientX - inicioXRef.current;
    if (Math.abs(dx) > 5) movioRef.current = true;
    setYaw(yawInicioRef.current + dx * 0.011);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    arrastrandoRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-[#1E3A2A] bg-[#040A06] select-none touch-none"
      style={{ height: alto }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <svg
        viewBox={`0 0 ${ancho} ${alto}`}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <polygon points={suelo.poligono} fill="#07140D" stroke="#22C55E" strokeOpacity={0.45} strokeWidth={1.4} />
        {suelo.lineas.map(([a, b], i) => (
          <line key={`g-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#22C55E" strokeOpacity={0.12} strokeWidth={1} />
        ))}

        {proyectadas.map(({ zona, caras, aura, centroTop }) => {
          const riesgo = riesgos[zona.id];
          const activa = zonaActiva === zona.id;
          return (
            <g
              key={zona.id}
              className="cursor-pointer"
              onClick={() => {
                if (!movioRef.current) onSeleccionar(zona.id);
              }}
            >
              <polygon
                points={aura}
                fill={riesgo.color}
                fillOpacity={riesgo.critica ? 0.36 : riesgo.peorNivel === 'III' ? 0.24 : 0.14}
                stroke={riesgo.color}
                strokeOpacity={0.85}
                strokeWidth={1.2}
                className={riesgo.critica ? 'animate-aura-pulse' : ''}
              />
              {caras.map((cara, i) => (
                <polygon
                  key={`${zona.id}-${i}`}
                  points={cara.puntos}
                  fill={
                    cara.tipo === 'top'
                      ? hexConAlpha(zona.colorBase, 0.28)
                      : hexConAlpha(zona.colorBase, 0.1 + cara.sombra * 0.14)
                  }
                  stroke={activa ? '#FFFFFF' : zona.colorBase}
                  strokeWidth={activa ? 2.2 : 1.2}
                  strokeOpacity={activa ? 1 : 0.85}
                />
              ))}
              <circle
                cx={centroTop.x}
                cy={centroTop.y - 9}
                r={activa ? 6.5 : 5}
                fill={riesgo.color}
                stroke="#04100A"
                strokeWidth={1.4}
              />
              <text
                x={centroTop.x}
                y={centroTop.y + 16}
                fill="#E7F7EE"
                fontSize={9}
                fontWeight="bold"
                textAnchor="middle"
                className="pointer-events-none select-none"
              >
                {zona.nombre.split(' ')[0].toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Controles de cámara */}
      <div
        className="absolute top-2 right-2 flex flex-col gap-1.5"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Acercar"
          onClick={() => aplicarZoom(zoom * 1.18)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-[#A3E635]/45 bg-[#08140D]/90 transition active:scale-95 hover:border-[#A3E635]"
        >
          <Plus size={15} color="#A3E635" />
        </button>
        <button
          type="button"
          aria-label="Alejar"
          onClick={() => aplicarZoom(zoom / 1.18)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-[#A3E635]/45 bg-[#08140D]/90 transition active:scale-95 hover:border-[#A3E635]"
        >
          <Minus size={15} color="#A3E635" />
        </button>
        <button
          type="button"
          aria-label="Girar 90 grados"
          onClick={() => setYaw((y) => y + Math.PI / 2)}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-[#A3E635]/45 bg-[#08140D]/90 transition active:scale-95 hover:border-[#A3E635]"
        >
          <RotateCw size={15} color="#A3E635" />
        </button>
      </div>

      <span className="pointer-events-none absolute bottom-1.5 left-2.5 text-[9.5px] font-bold text-[#6B8E7A]">
        Arrastra para rotar · botones para zoom · haz clic en una zona
      </span>
    </div>
  );
}
