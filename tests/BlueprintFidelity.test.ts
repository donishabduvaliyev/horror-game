import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { PhotoAnomalySystem } from '../src/camera-tool/PhotoAnomalySystem.ts';
import { DialogueSystem } from '../src/characters/DialogueSystem.ts';
import { EventBus } from '../src/core/EventBus.ts';
import { createDefaultInvestigationState, createInitialGameState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { EN_TRANSLATIONS } from '../src/i18n/en.ts';
import { UZ_TRANSLATIONS } from '../src/i18n/uz.ts';
import { CampaignDirector } from '../src/narrative/CampaignDirector.ts';

describe('Blueprint Fidelity Polish Pass', () => {
  it('uses the Halcyon Investigator premise in EN and UZ instead of legacy demolition crew framing', () => {
    expect(EN_TRANSLATIONS.menu.synopsis).toContain('Halcyon');
    expect(EN_TRANSLATIONS.menu.synopsis).toContain('November 14, 1994');
    expect(EN_TRANSLATIONS.menu.synopsis.toLowerCase()).not.toContain('tear-down');
    expect(EN_TRANSLATIONS.hud.phoneBody).toContain('0419');
    expect(EN_TRANSLATIONS.hud.phoneBody.toLowerCase()).not.toContain('6am crew');

    expect(UZ_TRANSLATIONS.menu.synopsis).toContain('Halcyon');
    expect(UZ_TRANSLATIONS.menu.synopsis).toContain('1994-yil 14-noyabr');
    expect(UZ_TRANSLATIONS.menu.synopsis.toLowerCase()).not.toContain('buzilishdan');
    expect(UZ_TRANSLATIONS.hud.phoneBody).toContain('0419');
  });

  it('supports adaptive subtle DSLR dimming/restoration and deduplicated unauthorized frames (stages 3-5)', () => {
    const sys = new PhotoAnomalySystem();
    const mat = new THREE.MeshStandardMaterial({ opacity: 0.9, transparent: false });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), mat);
    mesh.visible = false;

    const observedOpacities: number[] = [];
    const shot = sys.capturePhoto(
      () => {
        observedOpacities.push(mat.opacity);
        return 'data:image/jpeg;base64,test';
      },
      null,
      'Subtle Subject',
      mesh,
      100,
      { id: 'subj_test', caption: 'Dimmed anomaly' },
      true,
    );

    expect(shot.primaryDataUrl).toBe('data:image/jpeg;base64,test');
    expect(observedOpacities[0]).toBeCloseTo(0.34, 2);
    expect(mat.opacity).toBeCloseTo(0.9, 2);
    expect(mat.transparent).toBe(false);
    expect(mesh.visible).toBe(false);

    const p3a = sys.injectUnauthorizedPhoto(3, 'Hall', 'Window shadow', 200);
    const p3b = sys.injectUnauthorizedPhoto(3, 'Hall', 'Duplicate', 201);
    const p4 = sys.injectUnauthorizedPhoto(4, 'Wing', 'Seat 21 double', 202);
    const p5 = sys.injectUnauthorizedPhoto(5, 'Hall', 'Behind Daniel', 203);

    expect(p3a.id).toBe(p3b.id);
    expect(p3a.unauthorizedStage).toBe(3);
    expect(p4.unauthorizedStage).toBe(4);
    expect(p5.unauthorizedStage).toBe(5);
    expect(p5.primaryDataUrl.startsWith('data:')).toBe(true);
    expect(sys.getPhotos()).toHaveLength(4);
  });

  it('triggers Period 2+ mimic verbatim memory glitch and active impersonator cadence tells', () => {
    let p2 = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 2);
    const firstSam = DialogueSystem.askQuestion(p2, 'stu_205_sam', 'personal', 'en', 10);
    expect(firstSam.repeatedMemoryGlitch).toBeUndefined();
    p2 = firstSam.state;

    const repeatSam = DialogueSystem.askQuestion(p2, 'stu_205_sam', 'personal', 'en', 20);
    expect(repeatSam.repeatedMemoryGlitch).toBe(true);
    expect(repeatSam.reply).toContain('October 1994');

    const p3: typeof p2 = {
      ...CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 3),
      activeImpersonatorNpcId: 'stf_301_wade',
    };
    const impRes = DialogueSystem.askQuestion(p3, 'stf_301_wade', 'personal', 'en', 30);
    expect(impRes.impersonatorGlitch).toBe(true);
    expect(impRes.reply).toContain('Seat 21');
  });

  it('marks Hannah vanished immutably in Period 1 without mutating Oliver mimic status', () => {
    const bus = new EventBus();
    const initial = createInitialGameState(100);
    const director = new HorrorDirector(bus, initial, () => 'en');

    const afterVanish = director.markStudentVanished('stu_204_hannah', 500);
    expect(initial.investigation.npcStates['stu_204_hannah']!.vanished).toBe(false);
    expect(afterVanish.investigation.npcStates['stu_204_hannah']!.vanished).toBe(true);
    expect(afterVanish.investigation.infectionMap['stu_204_oliver']!.identityStatus).toBe('mimic');
    expect(afterVanish.tension).toBe(6);
  });
});
