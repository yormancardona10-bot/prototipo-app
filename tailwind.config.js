/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [
    require('nativewind/preset')
  ],
  theme: {
    extend: {
      colors: {
        // SISGESST Color Palette (mirroring web prototype)
        'xbox-abisal': '#050B07',
        'xbox-abisal-2': '#0A150D',
        'xbox-pod': '#0F1E14',
        'xbox-pod-elevado': '#16241C',
        'xbox-panel': '#0C1811',
        'xbox-borde': '#1E3A2A',
        'xbox-borde-fuerte': '#2F5C40',
        'texto': '#F2FFF7',
        'tenue': '#CCE8DC',
        'apagado': '#88B59A',
        'riesgo-seguro': '#22C55E',
        'riesgo-acento': '#2DD4BF',
        'riesgo-medio': '#F59E0B',
        'riesgo-critico': '#EF4444',
        'riesgo-info': '#38BDF8',
        'riesgo-naranja': '#F97316',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['SFMono-Regular', 'JetBrains Mono', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}