// ErrorBoundary táctico con estética Xbox Matrix: evita cierres inesperados en Android
// y permite reintentar la pantalla (especialmente vistas 3D y animaciones).

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, RotateCcw } from 'lucide-react-native';

interface PantallaProps {
  error: Error;
  onReintentar: () => void;
}

export function PantallaErrorTactica({ error, onReintentar }: PantallaProps) {
  return (
    <View style={styles.root}>
      <View style={styles.icono}>
        <AlertTriangle size={34} color="#F59E0B" />
      </View>
      <Text style={styles.tag}>FALLA CONTROLADA · MODO SEGURO</Text>
      <Text style={styles.titulo}>Se aisló un error en esta pantalla</Text>
      <Text style={styles.detalle} numberOfLines={4}>
        {error.message || 'Error desconocido'}
      </Text>
      <Text style={styles.nota}>Tus datos están a salvo: todo se guarda localmente en el dispositivo.</Text>
      <Pressable
        onPress={onReintentar}
        style={({ pressed }) => [styles.boton, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
        accessibilityLabel="Reintentar"
      >
        <RotateCcw size={16} color="#050B07" />
        <Text style={styles.botonTxt}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

/** Firma requerida por expo-router para exportar ErrorBoundary en layouts/rutas. */
export function ErrorBoundaryRuta({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  return <PantallaErrorTactica error={error} onReintentar={() => void retry()} />;
}

interface Props {
  children: ReactNode;
}

interface Estado {
  error: Error | null;
}

export class ErrorBoundaryTactico extends Component<Props, Estado> {
  state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Sin red: solo se registra en consola local para depuración.
    console.warn('[SISGESST] Error aislado:', error.message, info.componentStack);
  }

  private reintentar = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    if (this.state.error) {
      return <PantallaErrorTactica error={this.state.error} onReintentar={this.reintentar} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#040A06',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  icono: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: { color: '#2DD4BF', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  titulo: { color: '#F2FFF7', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  detalle: {
    color: '#FCA5A5',
    fontSize: 12,
    textAlign: 'center',
    fontFamily: 'monospace',
    maxWidth: 320,
  },
  nota: { color: '#88B59A', fontSize: 11.5, textAlign: 'center', maxWidth: 300 },
  boton: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#A3E635',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },
  botonTxt: { color: '#050B07', fontSize: 14, fontWeight: '900' },
});
