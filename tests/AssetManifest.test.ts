import { describe, expect, it } from 'vitest';
import manifest from '../assets/manifest.json';

describe('assets/manifest.json', () => {
  it('defines unique asset IDs and valid desktop budgets for all 25 Blender models', () => {
    expect(manifest.models).toHaveLength(25);
    const ids = new Set<string>();
    for (const m of manifest.models) {
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.outputPath).toMatch(/^public\/assets\/models\/.+\.glb$/);
      expect(m.maxTris).toBeGreaterThan(0);
      expect(m.maxBytes).toBeGreaterThan(0);
      if (m.id === 'npc_student' || m.id === 'npc_student_female' || m.id === 'npc_teacher') {
        expect(m.maxTris).toBeLessThanOrEqual(3200);
      }
    }
  });

  it('uses Nano Banana (gemini-nano-banana-3) for images and ElevenLabs configs for audio', () => {
    expect(manifest.images.length).toBeGreaterThanOrEqual(8);
    for (const img of manifest.images) {
      expect(img.model).toBe('gemini-nano-banana-3');
      expect(img.prompt.length).toBeGreaterThan(20);
    }
    expect(manifest.audio.some((a) => a.kind === 'tts')).toBe(true);
    expect(manifest.audio.some((a) => a.kind === 'sfx')).toBe(true);
  });
});
