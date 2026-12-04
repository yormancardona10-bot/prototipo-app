import { Slot } from 'expo-router';
import { Providers } from '@/providers/Providers';
import { useSstStore } from '@/stores/useSstStore';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const setHydrated = useSstStore((s: any) => s.setHydrated);
  const _hydrated = useSstStore((s: any) => s._hydrated);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    // Inicializar store con datos persistidos
    const init = async () => {
      const { useSstStore } = await import('@/stores/useSstStore');
      const { cargarHallazgos, cargarPuntuacionJuego } = await import('@/storage/sstStorage');
      const [hallazgos, puntuacion] = await Promise.all([
        cargarHallazgos(),
        cargarPuntuacionJuego(),
      ]);
      useSstStore.setState({ hallazgos, puntuacionJuego: puntuacion, _hydrated: true });
    };
    init();
  }, []);

  if (!_hydrated) {
    return null;
  }

  return (
    <Providers>
      <Slot />
    </Providers>
  );
}