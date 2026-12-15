import { defineConfig, type Plugin } from 'vite';
import { existsSync, readdirSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';

function tlaAudioIndexPlugin(): Plugin {
  const audioRoot = resolve(__dirname, 'public/assets/audio');
  const exts = new Set(['.mp3', '.ogg', '.wav']);
  const scan = (dir: string): string[] => {
    if (!existsSync(dir)) return [];
    const out: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = resolve(dir, entry.name);
      if (entry.isDirectory()) out.push(...scan(full));
      else if (entry.isFile() && exts.has(extname(entry.name).toLowerCase())) {
        out.push(`/assets/audio/${relative(audioRoot, full).split('\\').join('/')}`);
      }
    }
    return out.sort();
  };

  return {
    name: 'tla-audio-index',
    configureServer(server) {
      server.middlewares.use('/assets/audio/available.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ files: scan(audioRoot) }));
      });
    },
  };
}

export default defineConfig({
  plugins: [tlaAudioIndexPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 900,
  },
});
