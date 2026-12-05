// Datos de la portada móvil: accesos directos a cada pantalla y perfiles.
// La portada es corta a propósito: primero se entra, luego se explora.

import {
  Box,
  CalendarRange,
  ChartLine,
  Crosshair,
  Database,
  FileCheck,
  FlaskConical,
  Gamepad2,
  Heart,
  LayoutDashboard,
  Network,
  Radar,
  Search,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react-native';
import type { Rol } from '@/types/sst';

export interface ModuloPortada {
  id: string;
  titulo: string;
  ruta: string;
  color: string;
  Icono: LucideIcon;
}

/** Los 12 accesos directos de la portada, en el orden en que se usan. */
export const MODULOS_PORTADA: readonly ModuloPortada[] = [
  { id: 'panel', titulo: 'Panel', ruta: '/panel', color: '#A3E635', Icono: LayoutDashboard },
  { id: 'gemelo', titulo: 'Gemelo 3D', ruta: '/gemelo', color: '#2DD4BF', Icono: Box },
  { id: 'gtc45', titulo: 'GTC-45', ruta: '/gtc45', color: '#F59E0B', Icono: FlaskConical },
  { id: 'phva', titulo: '0312', ruta: '/phva', color: '#34D399', Icono: Radar },
  { id: 'informe', titulo: 'Informe', ruta: '/informe', color: '#38BDF8', Icono: FileCheck },
  { id: 'procesos', titulo: 'Procesos', ruta: '/procesos', color: '#FB923C', Icono: Network },
  { id: 'cronograma', titulo: 'Cronograma', ruta: '/cronograma', color: '#A3E635', Icono: CalendarRange },
  { id: 'indicadores', titulo: 'Indicadores', ruta: '/indicadores', color: '#60A5FA', Icono: ChartLine },
  { id: 'catalogos', titulo: 'Catálogos', ruta: '/catalogos', color: '#F472B6', Icono: Database },
  { id: 'inspeccion', titulo: 'Inspección', ruta: '/inspeccion', color: '#EF4444', Icono: Search },
  { id: 'bienestar', titulo: 'Bienestar', ruta: '/bienestar', color: '#F472B6', Icono: Heart },
  { id: 'juego', titulo: 'F5 Ghost', ruta: '/juego', color: '#A855F7', Icono: Gamepad2 },
];

export interface PerfilPortada {
  id: Rol;
  nombre: string;
  enfoque: string;
  color: string;
  Icono: LucideIcon;
}

/** Perfiles operativos; al tocar uno se cambia el rol del store y se entra. */
export const PERFILES_PORTADA: readonly PerfilPortada[] = [
  {
    id: 'coordinador',
    nombre: 'Coordinador',
    enfoque: 'Control total',
    color: '#A3E635',
    Icono: ShieldCheck,
  },
  {
    id: 'gerente',
    nombre: 'Gerente',
    enfoque: 'Estrategia',
    color: '#2DD4BF',
    Icono: ChartLine,
  },
  {
    id: 'auditor',
    nombre: 'Auditor',
    enfoque: 'Solo lectura',
    color: '#F59E0B',
    Icono: Crosshair,
  },
];
