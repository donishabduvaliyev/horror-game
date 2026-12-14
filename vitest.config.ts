import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: [
        'src/core/**/*.ts',
        'src/directors/**/*.ts',
        'src/world/CollisionSystem.ts',
        'src/camera-tool/**/*.ts',
        'src/persistence/**/*.ts',
      ],
      exclude: ['src/core/AssetLoader.ts'],
    },
  },
});
