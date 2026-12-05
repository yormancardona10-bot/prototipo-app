import '../global.css';
import { Slot } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { Providers } from '@/providers/Providers';
import { useSstStore } from '@/stores/useSstStore';
import { cargarHallazgos, cargarPuntuacionJuego } from '@/storage/sstStorage';
import { ErrorBoundaryRuta, ErrorBoundaryTactico } from '@/components/ui/ErrorBoundaryTactico';

SplashScreen.preventAutoHideAsync();

/** expo-router usa esta exportación para aislar fallas de cualquier ruta hija. */
export { ErrorBoundaryRuta as ErrorBoundary };

export default function RootLayout() {
  const hidratado = useSstStore((s) => s._hydrated);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    let activo = true;
    const iniciar = async () => {
      try {
        const [hallazgos, puntuacion] = await Promise.all([cargarHallazgos(), cargarPuntuacionJuego()]);
        if (activo) useSstStore.setState({ hallazgos, puntuacionJuego: puntuacion, _hydrated: true });
      } catch {
        // Si el almacenamiento falla, la app arranca con la semilla demo en memoria.
        if (activo) useSstStore.setState({ _hydrated: true });
      }
    };
    void iniciar();
    return () => {
      activo = false;
    };
  }, []);

  if (!hidratado) {
    return null;
  }

  return (
    <ErrorBoundaryTactico>
      <Providers>
        <Slot />
      </Providers>
    </ErrorBoundaryTactico>
  );
}
