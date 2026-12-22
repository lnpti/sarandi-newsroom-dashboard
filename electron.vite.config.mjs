import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import react from '@vitejs/plugin-react';

const pkg = JSON.parse(readFileSync(resolve('package.json'), 'utf-8'));

// Emissora ativa nesta build/execução — default "sarandi". Ex.: STATION=cacique npm run dev
const STATIONS = ['sarandi', 'cacique', 'alvorada'];
const STATION = STATIONS.includes(process.env.STATION) ? process.env.STATION : 'sarandi';

export default defineConfig(() => {
  return {
    main: {
      plugins: [externalizeDepsPlugin()],
      define: {
        __APP_VERSION__: JSON.stringify(pkg.version),
        // Embutido em build-time — sem isso, o .exe instalado numa máquina
        // sem a variável STATION setada sempre cairia no default (sarandi),
        // não importa pra qual emissora o instalador foi gerado.
        'process.env.STATION': JSON.stringify(STATION),
      },
    },
    preload: {
      plugins: [externalizeDepsPlugin()],
    },
    renderer: {
      resolve: {
        alias: {
          '@renderer': resolve('src/renderer/src'),
          '@station-assets': resolve(`src/renderer/src/stations/${STATION}`),
        },
      },
      plugins: [react()],
    },
  };
});
