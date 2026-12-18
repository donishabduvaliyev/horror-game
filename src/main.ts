/** Main Desktop-First Three.js runtime orchestrating Directors, Rooms, Camera, Audio, and SaveStore. */
import * as THREE from 'three';
import { EventBus } from './core/EventBus.ts';
import {
  createInitialGameState,
  type InterrogationTopic,
  type RoomId,
  type SuspectMark,
} from './core/GameState.ts';
import { AssetLoader } from './core/AssetLoader.ts';
import { HorrorDirector } from './directors/HorrorDirector.ts';
import { SpatialDirector } from './directors/SpatialDirector.ts';
import { NarrationDirector } from './directors/NarrationDirector.ts';
import { ApparitionDirector } from './directors/ApparitionDirector.ts';
import { CollisionSystem } from './world/CollisionSystem.ts';
import { RoomFactory, type RoomBuildResult } from './world/RoomFactory.ts';
import { AtmosphereController } from './world/AtmosphereController.ts';
import { SubstituteEntity } from './world/SubstituteEntity.ts';
import { buildChapter1Room } from './world/rooms/chapter1Rooms.ts';
import { InputController } from './player/InputController.ts';
import { PlayerController } from './player/PlayerController.ts';
import { CameraFocusController } from './player/CameraFocusController.ts';
import { PhotoAnomalySystem } from './camera-tool/PhotoAnomalySystem.ts';
import { SpatialAudioEngine } from './audio/SpatialAudioEngine.ts';
import { SaveStore } from './persistence/SaveStore.ts';
import { SettingsStore, type GameSettings } from './persistence/SettingsStore.ts';
import { I18nManager } from './i18n/I18nManager.ts';
import { HudController } from './ui/HudController.ts';
import { NpcRoomController } from './characters/NpcRoomController.ts';
import { ArchiveTerminalPanel } from './ui/panels/ArchiveTerminalPanel.ts';
import { NotebookModal } from './ui/panels/NotebookModal.ts';
import { InterrogationPanel } from './ui/panels/InterrogationPanel.ts';
import { CaseboardPanel, type CaseboardLinkFeedback, type CaseboardTab } from './ui/panels/CaseboardPanel.ts';
import { PeriodDebriefPanel } from './ui/panels/PeriodDebriefPanel.ts';
import { MimicSystem } from './infection/MimicSystem.ts';
import { InfectionDirector } from './infection/InfectionDirector.ts';
import { pickFarthestHuntCorner } from './investigation/EscapeHuntHelper.ts';
import { CampaignDirector } from './narrative/CampaignDirector.ts';
import { EndingDirector } from './narrative/EndingDirector.ts';
import { NightShiftRuntime } from './nightshift/NightShiftRuntime.ts';
import { StealthSystem, type StealthPosture } from './survival/StealthSystem.ts';
import {
  ATTENDANCE_HALL_PATROL_WAYPOINTS,
  CLASSROOM_204_PATROL_WAYPOINTS,
  FACULTY_OFFICE_PATROL_WAYPOINTS,
  INFINITE_CLASSROOM_PATROL_WAYPOINTS,
  SubstituteAI,
} from './survival/SubstituteAI.ts';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const hudRoot = document.getElementById('hud-root') as HTMLElement;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090b0d);
  scene.fog = new THREE.FogExp2(0x090b0d, 0.018);

  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 60);
  scene.add(camera);

  const bus = new EventBus();
  const saveStore = new SaveStore();
  const settingsStore = new SettingsStore();
  let currentSettings: GameSettings = settingsStore.load();
  const i18n = new I18nManager(currentSettings.language);
  const savedSnapshot = saveStore.loadState();
  const canContinueSave =
    savedSnapshot !== null &&
    savedSnapshot.beat !== 'APARTMENT_INTRO' &&
    savedSnapshot.beat !== 'CHAPTER_1_END';

  const horrorDirector = new HorrorDirector(bus, createInitialGameState(), () => i18n.getLang());
  const spatialDirector = new SpatialDirector();
  const narrationDirector = new NarrationDirector(bus, () => i18n.getLang());
  const apparitionDirector = new ApparitionDirector(bus);
  const collision = new CollisionSystem();
  const loader = new AssetLoader();
  const roomFactory = new RoomFactory(loader);
  const photoSystem = new PhotoAnomalySystem();
  const audio = new SpatialAudioEngine(bus);
  audio.setVolumes({
    master: currentSettings.masterVolume,
    narration: currentSettings.narrationVolume,
    sfx: currentSettings.sfxVolume,
  });
  audio.setLanguage(currentSettings.language);

  const atmosphere = new AtmosphereController();
  const substituteAI = new SubstituteAI();
  const substitute = new SubstituteEntity();
  substitute.setLanguage(currentSettings.language);
  await substitute.init(loader);
  scene.add(substitute.group);

  const npcRoomController = new NpcRoomController(loader);
  const archivePanel = new ArchiveTerminalPanel(hudRoot);
  const notebookModal = new NotebookModal(hudRoot);
  const interrogationPanel = new InterrogationPanel(hudRoot);
  const caseboardPanel = new CaseboardPanel(hudRoot);
  const debriefPanel = new PeriodDebriefPanel(hudRoot);
  const cameraFocus = new CameraFocusController();
  const escapeHuntState = {
    active: false,
    cooldownUntil: 0,
    pendingResetAfterGrab: false,
    startTimerId: null as number | null,
  };

  let activeRoom: RoomBuildResult | null = null;
  let baseLightIntensities: number[] = [];
  let lastHeartbeatAt = performance.now();
  let nextHeartbeatCooldownMs = AtmosphereController.nextHeartbeatBurstCooldownMs(0);
  let lastBuzzAt = 0;
  let lastKnockAt = 0;
  let lastChildEchoAt = 0;
  let lastEchoRollAt = 0;
  let lastMovedAt = performance.now();
  let pendingSurpriseGrab2 = false;
  let period1VanishDone = false;
  let lastPlayerSpeed = 0;
  let lastHallTremorAt = 0;
  let inEpilogueSequence = false;
  const grabSequence = {
    active: false,
    startedAt: 0,
    startYaw: 0,
    targetYaw: 0,
    startPitch: 0,
    raspFired: false,
    vanishFired: false,
  };
  let viewfinderOpen = false;
  let modalOpen = false;
  let pauseOpen = false;
  let phoneVisible = true;
  let inBlackout = false;
  let started = false;
  let inDriveTransition = false;
  let chapterEnded = false;
  let guidedPastReveal = false;
  let blackoutArmed = false;
  let focusedTargetId: string | null = null;
  let focusedPromptText: string | null = null;
  let windowPeekActive = false;
  let currentFromDoorId: string | null = null;
  const rollCallState = {
    active: false,
    startedAt: 0,
    anchorPos: new THREE.Vector3(),
    movedTooMuch: false,
    timerId: null as number | null,
    triggerDelayId: null as number | null,
  };

  function clearRollCallTimers(): void {
    if (rollCallState.triggerDelayId !== null) {
      window.clearTimeout(rollCallState.triggerDelayId);
      rollCallState.triggerDelayId = null;
    }
    if (rollCallState.timerId !== null) {
      window.clearTimeout(rollCallState.timerId);
      rollCallState.timerId = null;
    }
    rollCallState.active = false;
  }

  function closeViewfinder(): void {
    if (!viewfinderOpen) return;
    viewfinderOpen = false;
    camera.fov = 64;
    camera.updateProjectionMatrix();
    bus.emit('viewfinder:toggle', { active: false });
    emitInventory();
  }

  function closeActiveModal(): void {
    if (!modalOpen) return;
    modalOpen = false;
    bus.emit('gallery:toggle', { open: false });
    archivePanel.close();
    notebookModal.close();
    interrogationPanel.close();
    caseboardPanel.close();
    debriefPanel.close();
    cameraFocus.release();

    if (horrorDirector.getState().beat === 'REGISTER_REVEAL' && !guidedPastReveal) {
      guidedPastReveal = true;
      hud.showToast(i18n.t().toasts.line21Guidance);
    }

    if (started && !pauseOpen && !inDriveTransition && !chapterEnded) {
      input.setFrozen(false);
      input.requestLock();
    }
  }

  let nightShiftRuntime: NightShiftRuntime | null = null;
  const urlParams = new URLSearchParams(window.location.search);
  const gameMode: 'nightshift' | 'classic' =
    urlParams.get('mode') === 'classic' ? 'classic' : 'nightshift';

  function setPaused(open: boolean): void {
    if (!started || inDriveTransition || chapterEnded) return;
    pauseOpen = open;
    nightShiftRuntime?.setPaused(open);
    if (open) {
      closeViewfinder();
      input.setFrozen(true);
      input.exitLock();
      hud.setPauseVisible(true);
    } else {
      hud.setPauseVisible(false);
      if (!modalOpen) {
        input.setFrozen(false);
        if (!nightShiftRuntime?.shouldSuppressPointerLockPause()) {
          input.requestLock();
        }
      }
    }
  }

  const input = new InputController(canvas, {
    onInteract: () => {
      if (nightShiftRuntime?.isActive()) {
        nightShiftRuntime.handleInteractTap();
        return;
      }
      void handleInteract();
    },
    onToggleFlashlight: () => {
      if (!started || pauseOpen || inDriveTransition || chapterEnded) return;
      if (nightShiftRuntime?.isActive()) {
        player.toggleFlashlight();
        bus.emit('nightshift:audio', { cue: 'lamp_click' });
        return;
      }
      if (horrorDirector.getState().currentRoom === 'apartment') return;
      player.toggleFlashlight();
      emitInventory();
    },
    onQuickKey:
      gameMode === 'nightshift'
        ? (num) => {
            nightShiftRuntime?.handleQuickQuestion(num);
          }
        : undefined,
    onPhotoSnap: () => {
      if (nightShiftRuntime?.isActive()) nightShiftRuntime.handlePhotograph();
    },
    onApprove: () => {
      if (nightShiftRuntime?.isActive()) nightShiftRuntime.handleApprove();
    },
    onShutterToggle: () => {
      if (nightShiftRuntime?.isActive()) nightShiftRuntime.handleQuarantine();
    },
    onFlareToggle: () => {
      if (nightShiftRuntime?.isActive()) nightShiftRuntime.handleToggleFlare();
    },
    onDeskLampToggle: () => {
      if (nightShiftRuntime?.isActive()) nightShiftRuntime.handleToggleLamp();
    },
    onPrimaryFire: () => {
      if (nightShiftRuntime?.isActive()) {
        return nightShiftRuntime.handlePrimaryFire();
      }
      return false;
    },
    onSpaceAction: () => {
      if (nightShiftRuntime?.isActive()) nightShiftRuntime.handleSpaceAction();
    },
    onToggleViewfinder: () => {
      if (!started || pauseOpen || inDriveTransition || chapterEnded || modalOpen) return;
      if (!horrorDirector.getState().ledger.pickedUpCamera) return;
      viewfinderOpen = !viewfinderOpen;
      camera.fov = viewfinderOpen ? 46 : 64;
      camera.updateProjectionMatrix();
      bus.emit('viewfinder:toggle', { active: viewfinderOpen });
      emitInventory();
    },
    onShutter: () => void handleShutter(),
    onToggleGallery: () => {
      if (!started || pauseOpen || inDriveTransition || chapterEnded) return;
      if (nightShiftRuntime?.isActive()) {
        nightShiftRuntime.handleToggleCrt();
        return;
      }
      if (modalOpen) {
        closeActiveModal();
        return;
      }
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      openCaseboard();
    },
    onTogglePhone: () => {
      if (!started || pauseOpen || inDriveTransition || chapterEnded) return;
      phoneVisible = !phoneVisible;
      bus.emit('phone:toggle', { open: phoneVisible });
    },
    onAnswerRollCall: () => {
      if (!started || pauseOpen || !rollCallState.active || chapterEnded) return;
      clearRollCallTimers();
      horrorDirector.resolveRollCallTest('answered');
      saveStore.saveState(horrorDirector.getState());
    },
    onEscape: () => {
      if (hud.isSettingsOpen()) {
        hud.closeSettings();
        return;
      }
      if (modalOpen) {
        closeActiveModal();
        return;
      }
      if (started && !inDriveTransition && !chapterEnded && !grabSequence.active) {
        setPaused(!pauseOpen);
      }
    },
    onPointerLockLost: () => {
      if (nightShiftRuntime?.shouldSuppressPointerLockPause()) return;
      if (started && !pauseOpen && !modalOpen && !inDriveTransition && !chapterEnded && !grabSequence.active) {
        setPaused(true);
      }
    },
  });
  input.setSensitivity(currentSettings.mouseSensitivity);
  input.setFrozen(true);

  function emitInventory(): void {
    const st = horrorDirector.getState();
    bus.emit('inventory:updated', {
      hasKeys: st.ledger.pickedUpKeys,
      hasCamera: st.ledger.pickedUpCamera,
      flashlightAvailable: st.currentRoom !== 'apartment',
      flashlightOn: player.isFlashlightOn(),
      viewfinderOpen,
      shotsCompleted: st.ledger.photographedTargets.length,
      totalShots: 4,
    });
  }

  const player = new PlayerController(camera, collision, input);

  const allowedRooms = new Set<RoomId>([
    'apartment',
    'gate_entrance',
    'reception',
    'main_corridor',
    'classroom_204',
    'classroom_205',
    'classroom_206',
    'faculty_office',
    'archive_door',
    'infinite_corridor',
    'infinite_classroom',
    'attendance_hall',
    'night_shift_hub',
  ]);
  const requestedRoomRaw = urlParams.get('room') as RoomId | null;
  const requestedPeriod = Number(urlParams.get('period') ?? '1');
  const demoGrabMode = urlParams.get('demo') === 'grab';
  const nsNightParam = Math.max(1, Math.min(1, Number(urlParams.get('night') ?? '1') || 1));
  const nsVisitorRaw = urlParams.get('visitor');
  const nsVisitorParam = nsVisitorRaw !== null ? Number(nsVisitorRaw) : undefined;
  const nsSkipBrief = urlParams.get('skipBrief') === '1';
  const nsLockdownRaw = urlParams.get('lockdown');
  const nsLockdownParam: 'prep' | 'hunt' | null =
    nsLockdownRaw === 'hunt' ? 'hunt' : nsLockdownRaw === '1' || nsLockdownRaw === 'prep' ? 'prep' : null;
  const initialRoom: RoomId =
    gameMode === 'nightshift'
      ? 'night_shift_hub'
      : requestedRoomRaw && allowedRooms.has(requestedRoomRaw)
        ? requestedRoomRaw
        : 'apartment';

  async function rebuildCurrentRoomForLanguage(): Promise<void> {
    const st = horrorDirector.getState();
    const savedPos = player.position.clone();
    const savedAngles = input.getLookAngles();
    const subVisible = substitute.group.visible;
    const subPos: [number, number, number] = [
      substitute.group.position.x,
      substitute.group.position.y,
      substitute.group.position.z,
    ];
    const subYaw = substitute.group.rotation.y;

    npcRoomController.clear(scene);
    if (activeRoom) {
      scene.remove(activeRoom.root);
      RoomFactory.disposeRoomGroup(activeRoom.root);
    }
    const delta = spatialDirector.computeActiveDelta(st.currentRoom, st, inBlackout, i18n.getLang());
    activeRoom = await buildChapter1Room(
      st.currentRoom,
      roomFactory,
      delta,
      {
        pickedUpKeys: st.ledger.pickedUpKeys,
        pickedUpCamera: st.ledger.pickedUpCamera,
      },
      currentFromDoorId,
      i18n.getLang(),
      st.investigation.period,
    );
    scene.add(activeRoom.root);
    if (activeRoom.npcPlacements && activeRoom.npcPlacements.length > 0) {
      await npcRoomController.mountRoomNpcs(
        activeRoom.root,
        activeRoom.npcPlacements,
        st.investigation,
        activeRoom.interactables,
        i18n.getLang(),
      );
    }
    baseLightIntensities = activeRoom.lights.map((l) => l.intensity);
    collision.setColliders(activeRoom.colliders);
    player.setSpawn(savedPos, savedAngles.yaw);
    input.setLookAngles(savedAngles.yaw, savedAngles.pitch);
    if (subVisible) {
      substitute.setSighting(true, subPos, subYaw);
    }
  }

  const hud = new HudController(hudRoot, bus, {
    i18n,
    initialSettings: currentSettings,
    hasSavedShift: gameMode === 'nightshift' ? false : canContinueSave,
    onBeginClick: () => {
      if (gameMode === 'nightshift') {
        started = true;
        pauseOpen = false;
        audio.unlock();
        hud.setNightShiftMode(true);
        bus.emit('room:enter', { roomId: 'night_shift_hub', fromDoorId: null });
        nightShiftRuntime?.startNight(nsNightParam, {
          visitorIndex: nsVisitorParam,
          skipBrief: nsSkipBrief,
          lockdown: nsLockdownParam,
        });
        if (nsVisitorParam === undefined && !nsLockdownParam) {
          input.requestLock();
        }
        return;
      }
      started = true;
      pauseOpen = false;
      if (escapeHuntState.startTimerId !== null) {
        window.clearTimeout(escapeHuntState.startTimerId);
        escapeHuntState.startTimerId = null;
      }
      escapeHuntState.active = false;
      escapeHuntState.pendingResetAfterGrab = false;
      substitute.setChaseKinematics(null);
      narrationDirector.reset();
      apparitionDirector.reset();
      lastMovedAt = performance.now();
      lastHeartbeatAt = performance.now();
      nextHeartbeatCooldownMs = AtmosphereController.nextHeartbeatBurstCooldownMs(0);
      lastChildEchoAt = 0;
      pendingSurpriseGrab2 = false;
      period1VanishDone = false;
      inEpilogueSequence = false;
      blackoutArmed = false;
      saveStore.clearAll();
      photoSystem.hydratePhotos([]);
      const baseState = createInitialGameState();
      const periodBase =
        requestedPeriod === 2 ||
        requestedPeriod === 3 ||
        requestedPeriod === 4 ||
        requestedPeriod === 5
          ? {
              ...baseState,
              beat: 'CORRIDOR_SHIFTED' as const,
              layer: (requestedPeriod >= 5
                ? 5
                : requestedPeriod >= 4
                  ? 4
                  : requestedPeriod >= 3
                    ? 3
                    : 2) as 2 | 3 | 4 | 5,
              tension:
                requestedPeriod >= 5 ? 78 : requestedPeriod >= 4 ? 42 : requestedPeriod >= 3 ? 34 : 28,
              ledger: {
                ...baseState.ledger,
                pickedUpKeys: true,
                pickedUpCamera: true,
              },
              investigation: CampaignDirector.advanceToPeriod(baseState.investigation, requestedPeriod),
            }
          : baseState;
      const bootState =
        initialRoom !== 'apartment' &&
        requestedPeriod !== 2 &&
        requestedPeriod !== 3 &&
        requestedPeriod !== 4 &&
        requestedPeriod !== 5
          ? {
              ...periodBase,
              beat: 'ROOM_204_ENTERED' as const,
              ledger: {
                ...periodBase.ledger,
                pickedUpKeys: true,
                pickedUpCamera: true,
              },
            }
          : periodBase;
      horrorDirector.setState(bootState);
      if (requestedPeriod >= 3) {
        horrorDirector.primeImpersonator();
      }
      audio.unlock();
      input.setFrozen(false);
      input.requestLock();
      void enterRoom(initialRoom, null, initialRoom === 'apartment').then(() => {
        if (demoGrabMode) {
          window.setTimeout(() => {
            if (!chapterEnded && !modalOpen && !pauseOpen) {
              horrorDirector.triggerShoulderGrabEvent(Date.now(), true);
            }
          }, 550);
        }
      });
    },
    onContinueClick: () => {
      const latestSaved = saveStore.loadState() ?? savedSnapshot;
      if (!latestSaved) return;
      started = true;
      pauseOpen = false;
      narrationDirector.hydratePlayed(latestSaved.ledger.playedNarrationIds ?? []);
      apparitionDirector.reset();
      lastMovedAt = performance.now();
      lastHeartbeatAt = performance.now();
      nextHeartbeatCooldownMs = AtmosphereController.nextHeartbeatBurstCooldownMs(latestSaved.tension);
      pendingSurpriseGrab2 = false;
      horrorDirector.setState(latestSaved);
      void saveStore.loadPhotos().then((photos) => {
        photoSystem.hydratePhotos(photos);
      });
      audio.unlock();
      input.setFrozen(false);
      input.requestLock();
      void enterRoom(latestSaved.currentRoom);
    },
    onResumeClick: () => setPaused(false),
    onMainMenuClick: () => {
      if (gameMode === 'nightshift') {
        nightShiftRuntime?.stopToMenu();
        pauseOpen = false;
        started = false;
        input.setFrozen(true);
        input.exitLock();
        hud.setStartMenuVisible(true, false);
        return;
      }
      clearRollCallTimers();
      closeViewfinder();
      modalOpen = false;
      pauseOpen = false;
      started = false;
      input.setFrozen(true);
      input.exitLock();
      const latest = horrorDirector.getState();
      if (latest.beat !== 'APARTMENT_INTRO' && latest.beat !== 'CHAPTER_1_END') {
        saveStore.saveState(latest);
      }
      const canCont =
        latest.beat !== 'APARTMENT_INTRO' && latest.beat !== 'CHAPTER_1_END';
      hud.setStartMenuVisible(true, canCont);
    },
    onSettingsChange: (nextSettings) => {
      const langChanged = nextSettings.language !== currentSettings.language;
      currentSettings = settingsStore.save(nextSettings);
      audio.setVolumes({
        master: currentSettings.masterVolume,
        narration: currentSettings.narrationVolume,
        sfx: currentSettings.sfxVolume,
      });
      input.setSensitivity(currentSettings.mouseSensitivity);
      if (langChanged) {
        i18n.setLang(currentSettings.language);
        audio.setLanguage(currentSettings.language);
        substitute.setLanguage(currentSettings.language);
        if (gameMode === 'nightshift') {
          nightShiftRuntime?.onLanguageChanged();
        } else {
          void rebuildCurrentRoomForLanguage();
        }
      }
      hud.applySettings(currentSettings);
    },
    onRestartClick: () => {
      saveStore.clearAll();
      window.location.reload();
    },
    onCloseModal: () => closeActiveModal(),
    onOpenPhoto: (photoId) => {
      const res = photoSystem.markPhotoOpened(photoId);
      if (!res) return null;
      horrorDirector.onPhotoInspected(photoId);
      if (res.photo.hasDisappearingAnomaly) {
        narrationDirector.onPhotoAnomalyInspected(Date.now());
      }
      void saveStore.savePhoto(res.photo);
      return res.displayUrl;
    },
    getPhotos: () => photoSystem.getPhotos(),
    getShotList: () => {
      const labels = i18n.t().gallery.shotLabels;
      return photoSystem
        .getShotListStatus(horrorDirector.getState().ledger.photographedTargets)
        .map((item) => ({ ...item, label: labels[item.id] ?? item.label }));
    },
    getHiddenCluesCount: () => horrorDirector.getState().ledger.hiddenCluesFound.length,
    onBreakerAttempt: (seq) => {
      const res = horrorDirector.attemptBreakerSequence(seq);
      saveStore.saveState(res.state);
      if (res.solved && activeRoom?.breakerLed) {
        const mat = activeRoom.breakerLed.material as THREE.MeshStandardMaterial;
        mat.color.setHex(0x38d068);
        mat.emissive.setHex(0x26b850);
      }
      if (res.solved) {
        hud.showToast(i18n.t().toasts.breakerSolved);
      }
      return { solved: res.solved };
    },
    onMasterRegisterAction: (action) => {
      const res = horrorDirector.onMasterRegisterAction(action);
      saveStore.saveState(res.state);
      if (res.immediateEnding) {
        escapeHuntState.active = false;
        escapeHuntState.pendingResetAfterGrab = false;
        substitute.setChaseKinematics(null);
        substitute.setSighting(false);
        modalOpen = false;
        chapterEnded = true;
        input.setFrozen(true);
        input.exitLock();
        return;
      }
      const t = i18n.t();
      if (action === 'sign_dismissed') {
        escapeHuntState.active = false;
        escapeHuntState.pendingResetAfterGrab = false;
        substitute.setChaseKinematics(null);
        substitute.setSighting(false);
        refreshHallExitDoorPrompt();
        closeActiveModal();
        hud.showToast(
          res.state.investigation.period >= 5
            ? t.investigation.toasts.period5ContinuityRestored
            : t.toasts.ledgerDismissed,
        );
      } else if (action === 'cross_out') {
        refreshHallExitDoorPrompt();
        closeActiveModal();
        if (res.state.investigation.period >= 5) {
          hud.showToast(t.investigation.toasts.period5FullHunt);
          horrorDirector.startPeriodEscapeHunt();
          const spawnCorner = pickFarthestHuntCorner(
            player.position.x,
            player.position.z,
            'attendance_hall',
          );
          substituteAI.startHunt(
            5,
            activeRoom?.colliders ?? collision.getColliders(),
            ATTENDANCE_HALL_PATROL_WAYPOINTS,
            horrorDirector.getEscapeHuntSpeedMultiplier(),
            Date.now(),
          );
          substitute.setSighting(true, spawnCorner, 0, 'stare');
          substitute.faceToward(player.position.x, player.position.z);
          escapeHuntState.active = true;
          escapeHuntState.cooldownUntil =
            performance.now() + substituteAI.getEncounterConfig().initialAlertDelayMs;
          saveStore.saveState(horrorDirector.getState());
        } else {
          hud.showToast(t.toasts.line21StruckOut);
        }
      }
    },
  });

  bus.on('evidence:added', ({ title }) => {
    hud.showToast(i18n.t().investigation.toasts.evidenceLogged(title));
  });

  bus.on('period:escape_started', ({ message }) => {
    focusedTargetId = null;
    focusedPromptText = null;
    hud.showToast(message);
  });

  function openArchive(): void {
    archivePanel.open(horrorDirector.getState().investigation, i18n.getLang(), {
      onQueryRecord: (recordId: string) => {
        const prevCount = horrorDirector.getState().investigation.evidence.length;
        const next = horrorDirector.queryArchiveRecord(recordId);
        saveStore.saveState(next);
        if (recordId === 'photo_1994_daniel' && next.investigation.evidence.length > prevCount) {
          atmosphere.triggerShock(0.4);
          bus.emit('hallucination:pulse', { intensity: 0.55, durationMs: 240, silent: false });
          hud.showToast(i18n.t().investigation.toasts.danielPhotoReveal);
        } else if (
          recordId === 'halcyon_contract_daniel' &&
          next.investigation.evidence.length > prevCount
        ) {
          atmosphere.triggerShock(0.48);
          bus.emit('hallucination:pulse', { intensity: 0.65, durationMs: 260, silent: false });
          hud.showToast(i18n.t().investigation.toasts.danielMemoryReveal);
        }
        openArchive();
      },
      onClose: () => closeActiveModal(),
    });
  }

  function openNotebook(npcId: string): void {
    notebookModal.open(npcId, horrorDirector.getState().investigation, i18n.getLang(), {
      onLogNotebook: (id: string) => {
        const next = horrorDirector.inspectStudentNotebook(id);
        saveStore.saveState(next);
        openNotebook(id);
      },
      onClose: () => closeActiveModal(),
    });
  }

  function openInterrogation(npcId: string, lastReplyNotice?: string): void {
    interrogationPanel.open(
      npcId,
      horrorDirector.getState().investigation,
      i18n.getLang(),
      {
        onAskTopic: (id: string, topic: InterrogationTopic) => {
          const res = horrorDirector.interrogateNpc(id, topic);
          const postNpc = res.state.npcStates[id];
          const hasStareTell = MimicSystem.hasTell(id, 'prolonged_stare', res.state);
          if (res.repeatedMemoryGlitch) {
            bus.emit('audio:cue', { cue: 'chalk_scratch' });
            hud.showToast(i18n.t().investigation.toasts.repeatMemoryGlitch);
          } else if (res.impersonatorGlitch) {
            bus.emit('audio:cue', { cue: 'substitute_breath' });
            hud.showToast(i18n.t().investigation.toasts.impersonatorTellToast);
          }
          npcRoomController.triggerInterrogationReaction(
            id,
            topic,
            postNpc?.trust ?? 50,
            id === 'stu_204_oliver' || Boolean(res.impersonatorGlitch),
            hasStareTell || Boolean(res.impersonatorGlitch),
          );
          saveStore.saveState(horrorDirector.getState());
          openInterrogation(id, res.reply);
        },
        onClose: () => closeActiveModal(),
      },
      lastReplyNotice,
    );
  }

  function openCaseboard(
    initialTab?: CaseboardTab,
    linkFeedback: CaseboardLinkFeedback | null = null,
  ): void {
    caseboardPanel.open(
      horrorDirector.getState().investigation,
      i18n.getLang(),
      {
        getShotList: () => {
          const labels = i18n.t().gallery.shotLabels;
          return photoSystem
            .getShotListStatus(horrorDirector.getState().ledger.photographedTargets)
            .map((item) => ({ ...item, label: labels[item.id] ?? item.label }));
        },
        getPhotos: () => photoSystem.getPhotos(),
        onOpenPhoto: (photoId) => {
          const res = photoSystem.markPhotoOpened(photoId);
          if (!res) return null;
          horrorDirector.onPhotoInspected(photoId);
          if (res.photo.hasDisappearingAnomaly) {
            narrationDirector.onPhotoAnomalyInspected(Date.now());
          }
          void saveStore.savePhoto(res.photo);
          return res.displayUrl;
        },
        getHiddenCluesCount: () => horrorDirector.getState().ledger.hiddenCluesFound.length,
        onMarkSuspect: (npcId: string, mark: SuspectMark) => {
          horrorDirector.markSuspect(npcId, mark);
          saveStore.saveState(horrorDirector.getState());
          openCaseboard('suspects');
        },
        onLinkEvidence: (evidenceIdA: string, evidenceIdB: string) => {
          const linkRes = horrorDirector.linkEvidencePair(evidenceIdA, evidenceIdB);
          saveStore.saveState(linkRes.state);
          const tInv = i18n.t().investigation;
          let feedback: CaseboardLinkFeedback;
          if (linkRes.result.status === 'contradiction_confirmed') {
            if (!linkRes.result.alreadyLinked) {
              hud.showToast(tInv.toasts.deductionConfirmed(linkRes.result.summary));
              feedback = { tone: 'ok', text: linkRes.result.summary };
            } else {
              feedback = { tone: 'info', text: tInv.toasts.deductionAlreadyLinked };
            }
          } else if (linkRes.result.status === 'corroborated') {
            feedback = { tone: 'info', text: linkRes.result.message };
          } else {
            feedback = { tone: 'warn', text: linkRes.result.message };
          }
          openCaseboard('evidence', feedback);
        },
        onSubmitQuarantine: (npcId: string) => {
          const res = horrorDirector.submitQuarantineVote(npcId);
          if (res.outcome === 'wrong_innocent') {
            horrorDirector.triggerAdaptiveTampering();
          }
          saveStore.saveState(horrorDirector.getState());
          npcRoomController.hideNpc(npcId);
          closeActiveModal();
          const tInv = i18n.t().investigation.toasts;
          const npcName = horrorDirector.getCharacterDisplayName(npcId);
          const correctToast =
            res.state.investigation.period === 4
              ? tInv.quarantineCorrectP4(npcName)
              : res.state.investigation.period === 3
                ? tInv.quarantineCorrectP3(npcName)
                : res.state.investigation.period === 2
                  ? tInv.quarantineCorrectP2(npcName)
                  : tInv.quarantineCorrect(npcName);
          hud.showToast(
            res.outcome === 'correct_mimic'
              ? correctToast
              : tInv.quarantineWrong(npcName),
          );
          if (escapeHuntState.startTimerId !== null) {
            window.clearTimeout(escapeHuntState.startTimerId);
          }
          escapeHuntState.startTimerId = window.setTimeout(() => {
            escapeHuntState.startTimerId = null;
            if (!started || chapterEnded) return;
            const cur = horrorDirector.getState();
            const meta = CampaignDirector.getPeriodMeta(cur.investigation.period);
            if (!meta.investigationRooms.includes(cur.currentRoom)) return;
            horrorDirector.startPeriodEscapeHunt();
            for (const mimicId of InfectionDirector.getActiveMimicIds(cur.investigation)) {
              npcRoomController.hideNpc(mimicId);
            }
            const spawnCorner = pickFarthestHuntCorner(
              player.position.x,
              player.position.z,
              cur.currentRoom,
            );
            const patrolWaypoints =
              cur.currentRoom === 'faculty_office'
                ? FACULTY_OFFICE_PATROL_WAYPOINTS
                : cur.currentRoom === 'infinite_classroom'
                  ? INFINITE_CLASSROOM_PATROL_WAYPOINTS
                  : cur.currentRoom === 'attendance_hall'
                    ? ATTENDANCE_HALL_PATROL_WAYPOINTS
                    : CLASSROOM_204_PATROL_WAYPOINTS;
            substituteAI.startHunt(
              cur.investigation.period,
              activeRoom?.colliders ?? collision.getColliders(),
              patrolWaypoints,
              horrorDirector.getEscapeHuntSpeedMultiplier(),
              Date.now(),
            );
            substitute.setSighting(true, spawnCorner, 0, 'stare');
            substitute.faceToward(player.position.x, player.position.z);
            escapeHuntState.active = true;
            escapeHuntState.cooldownUntil =
              performance.now() + substituteAI.getEncounterConfig().initialAlertDelayMs;
            saveStore.saveState(horrorDirector.getState());
          }, 2600);
        },
        onClose: () => closeActiveModal(),
      },
      initialTab,
      linkFeedback,
    );
  }

  function refreshHallExitDoorPrompt(): void {
    if (!activeRoom) return;
    const idx = activeRoom.interactables.findIndex((i) => i.id === 'hall_exit_door');
    if (idx < 0) return;
    const prev = activeRoom.interactables[idx]!;
    const nextPrompt = i18n.t().prompts.stepOutExitDoor;
    activeRoom.interactables[idx] = { ...prev, prompt: nextPrompt };
    if (focusedTargetId === 'hall_exit_door') {
      focusedPromptText = nextPrompt;
      bus.emit('interact:prompt', { text: nextPrompt, targetId: 'hall_exit_door' });
    }
  }

  async function triggerUnauthorizedDslrFrame(stage: 3 | 4 | 5): Promise<void> {
    if (photoSystem.getPhotos().some((p) => p.unauthorizedStage === stage)) return;
    const full = i18n.t();
    const caption =
      stage === 5
        ? full.investigation.labels.unauthorizedPhotoP5Caption
        : stage === 4
          ? full.investigation.labels.unauthorizedPhotoP4Caption
          : full.investigation.labels.unauthorizedPhotoP3Caption;
    const photo = photoSystem.injectUnauthorizedPhoto(
      stage,
      full.gallery.shotLabels.fallback,
      caption,
    );
    bus.emit('audio:cue', { cue: 'shutter' });
    hud.showToast(
      stage === 5
        ? full.investigation.toasts.period5SelfBehindSelf
        : stage === 4
          ? full.investigation.toasts.period4DanielPhoto
          : full.investigation.toasts.unauthorizedPhotoInjected,
    );
    emitInventory();
    await saveStore.savePhoto(photo);
  }

  async function playEndingWithVisualEpilogue(
    mode: 'departure' | 'replacement' | 'continuity',
  ): Promise<void> {
    if (inEpilogueSequence) return;
    inEpilogueSequence = true;
    escapeHuntState.active = false;
    escapeHuntState.pendingResetAfterGrab = false;
    substitute.setChaseKinematics(null);
    substitute.setSighting(false);
    closeViewfinder();
    chapterEnded = true;
    modalOpen = false;
    input.setFrozen(true);
    input.exitLock();

    const invT = i18n.t().investigation;
    if (mode === 'replacement') {
      cameraFocus.focusOn(
        camera,
        new THREE.Vector3(0, 1.85, -7.4),
        new THREE.Vector3(0, 1.15, 2.0),
        38,
        'interrogation',
      );
      hud.showToast(invT.labels.epilogueBannerReplacement);
      window.setTimeout(() => {
        horrorDirector.triggerEnding();
        saveStore.saveState(horrorDirector.getState());
      }, 2200);
      return;
    }

    await enterRoom('apartment', null, false, mode);
    cameraFocus.focusOn(
      camera,
      new THREE.Vector3(0.35, 1.38, -1.05),
      new THREE.Vector3(0.92, 0.78, -2.08),
      36,
      'interrogation',
    );
    hud.showToast(
      mode === 'continuity'
        ? invT.labels.epilogueBannerContinuity
        : invT.labels.epilogueBannerDeparture,
    );
    window.setTimeout(() => {
      horrorDirector.triggerEnding();
      saveStore.saveState(horrorDirector.getState());
    }, 2600);
  }

  async function enterRoom(
    roomId: RoomId,
    fromDoorId: string | null = null,
    persist = true,
    epilogueMode?: 'departure' | 'continuity',
  ): Promise<void> {
    clearRollCallTimers();
    if (escapeHuntState.startTimerId !== null) {
      window.clearTimeout(escapeHuntState.startTimerId);
      escapeHuntState.startTimerId = null;
    }
    escapeHuntState.active = false;
    escapeHuntState.pendingResetAfterGrab = false;
    substitute.setChaseKinematics(null);
    cameraFocus.cancelImmediate(camera);
    windowPeekActive = false;
    currentFromDoorId = fromDoorId;
    npcRoomController.clear(scene);
    if (activeRoom) {
      scene.remove(activeRoom.root);
      RoomFactory.disposeRoomGroup(activeRoom.root);
    }
    if (roomId === 'infinite_corridor' && horrorDirector.getState().ledger.loopDepth === 0) {
      horrorDirector.onEnterInfiniteWing();
    }

    const nextState = horrorDirector.onEnterRoom(roomId, fromDoorId);
    if (roomId === 'main_corridor' && spatialDirector.shouldShiftCorridor(nextState)) {
      horrorDirector.onCorridorShifted();
    }

    const latest = horrorDirector.getState();
    const lang = i18n.getLang();
    const delta = spatialDirector.computeActiveDelta(roomId, latest, inBlackout, lang);

    if (roomId === 'night_shift_hub') {
      renderer.toneMappingExposure = 0.78;
      scene.background = new THREE.Color(0x06080b);
      scene.fog = new THREE.FogExp2(0x07090c, 0.038);
      camera.layers.enable(2);
    } else if (roomId === 'gate_entrance') {
      renderer.toneMappingExposure = 0.96;
      scene.background = new THREE.Color(0x080c14);
      scene.fog = new THREE.FogExp2(0x080c14, 0.032);
    } else {
      renderer.toneMappingExposure = 0.96;
      const fogDensity =
        roomId === 'apartment'
          ? 0.015
          : roomId === 'attendance_hall'
            ? 0.044
            : delta.layer >= 2
              ? 0.052
              : 0.036;
      scene.background = new THREE.Color(0x090b0d);
      scene.fog = new THREE.FogExp2(0x07090b, fogDensity);
    }

    activeRoom = await buildChapter1Room(
      roomId,
      roomFactory,
      delta,
      {
        pickedUpKeys: latest.ledger.pickedUpKeys,
        pickedUpCamera: latest.ledger.pickedUpCamera,
      },
      fromDoorId,
      lang,
      latest.investigation.period,
      epilogueMode,
    );
    scene.add(activeRoom.root);
    if (activeRoom.npcPlacements && activeRoom.npcPlacements.length > 0) {
      await npcRoomController.mountRoomNpcs(
        activeRoom.root,
        activeRoom.npcPlacements,
        latest.investigation,
        activeRoom.interactables,
        lang,
      );
    }
    baseLightIntensities = activeRoom.lights.map((l) => l.intensity);
    collision.setColliders(activeRoom.colliders);
    player.setSpawn(activeRoom.spawn, activeRoom.spawnYaw);

    const showAttendanceSub = roomId === 'attendance_hall';
    const showWindowPeek =
      Boolean(activeRoom.windowPeekAnchor) && (latest.layer >= 2 || latest.tension >= 25);

    apparitionDirector.onRoomEntered(
      roomId,
      activeRoom.hallucinationAnchors ?? [],
      latest,
      Date.now(),
    );

    if (showWindowPeek && activeRoom.windowPeekAnchor) {
      windowPeekActive = true;
      substitute.setSighting(
        true,
        activeRoom.windowPeekAnchor.position,
        activeRoom.windowPeekAnchor.yaw,
        'stare',
      );
    } else if (showAttendanceSub && activeRoom.substituteAnchor) {
      substitute.setSighting(true, activeRoom.substituteAnchor, -0.3, 'stare');
    } else {
      substitute.setSighting(false);
    }

    if (started && !demoGrabMode && !epilogueMode) {
      narrationDirector.onRoomEntered(roomId, fromDoorId, latest, Date.now());
      if (latest.investigation.period === 3 && roomId === 'faculty_office') {
        void triggerUnauthorizedDslrFrame(3);
      } else if (latest.investigation.period === 4 && roomId === 'infinite_classroom') {
        void triggerUnauthorizedDslrFrame(4);
      } else if (latest.investigation.period === 5 && roomId === 'attendance_hall') {
        void triggerUnauthorizedDslrFrame(5);
      }
    }

    const canTriggerRollCall =
      started &&
      !modalOpen &&
      !chapterEnded &&
      latest.ledger.paResponses.length < 2 &&
      (roomId === 'faculty_office' ||
        (roomId === 'infinite_corridor' && latest.ledger.loopDepth >= 2 && latest.ledger.paResponses.length === 0));
    if (canTriggerRollCall) {
      rollCallState.triggerDelayId = window.setTimeout(() => {
        rollCallState.triggerDelayId = null;
        if (!started || modalOpen || chapterEnded || rollCallState.active) return;
        rollCallState.active = true;
        rollCallState.startedAt = performance.now();
        rollCallState.anchorPos.copy(player.position);
        rollCallState.movedTooMuch = false;
        const durationMs = 6500;
        bus.emit('audio:cue', { cue: 'heartbeat' });
        horrorDirector.triggerRollCallTest(Date.now(), durationMs);
        rollCallState.timerId = window.setTimeout(() => {
          const passed = !player.isFlashlightOn() && !rollCallState.movedTooMuch;
          rollCallState.active = false;
          rollCallState.timerId = null;
          const afterRoll = horrorDirector.resolveRollCallTest(
            passed ? 'silent_dark' : 'moved_or_lit',
          );
          if (!passed && afterRoll.ledger.shoulderGrabCount === 1) {
            pendingSurpriseGrab2 = true;
          }
          saveStore.saveState(horrorDirector.getState());
        }, durationMs);
      }, 2400);
    }

    if (gameMode === 'nightshift' && roomId === 'night_shift_hub') {
      hud.setNightShiftMode(true);
      nightShiftRuntime?.attachRoom(activeRoom);
    }
    if (persist) {
      saveStore.saveState(latest);
    }
    emitInventory();
  }

  async function handleInteract(): Promise<void> {
    if (!started || pauseOpen || inDriveTransition || chapterEnded || !activeRoom || modalOpen) return;
    const focused = player.findFocusedInteractable(activeRoom.interactables);
    if (!focused) return;
    const t = i18n.t();

    if (focused.kind === 'keys') {
      horrorDirector.onItemPicked('keys');
      focused.object.visible = false;
      emitInventory();
      saveStore.saveState(horrorDirector.getState());
      hud.showToast(t.toasts.pickedKeys);
      return;
    }

    if (focused.kind === 'camera') {
      horrorDirector.onItemPicked('camera');
      focused.object.visible = false;
      emitInventory();
      saveStore.saveState(horrorDirector.getState());
      hud.showToast(t.toasts.pickedCamera);
      return;
    }

    if (focused.kind === 'register') {
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      if (focused.id === 'hall_register') {
        horrorDirector.openMasterRegister();
        narrationDirector.onMasterRegisterOpened(Date.now());
      } else {
        horrorDirector.onRegisterInspected();
      }
      saveStore.saveState(horrorDirector.getState());
      return;
    }

    if (focused.kind === 'note') {
      horrorDirector.onStaffMemoRead();
      saveStore.saveState(horrorDirector.getState());
      hud.showToast(t.toasts.staffMemo);
      return;
    }

    if (focused.kind === 'breaker') {
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      bus.emit('breaker:open', { solved: horrorDirector.getState().ledger.breakerSolved });
      return;
    }

    if (focused.kind === 'archive_terminal') {
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      if (activeRoom.crtCameraTarget) {
        cameraFocus.focusOn(
          camera,
          activeRoom.crtCameraTarget.position,
          activeRoom.crtCameraTarget.lookAt,
          44,
          'crt',
        );
      }
      openArchive();
      return;
    }

    if (focused.kind === 'notebook' && focused.npcId) {
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      openNotebook(focused.npcId);
      return;
    }

    if (focused.kind === 'npc' && focused.npcId) {
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      const camTgt = npcRoomController.getNpcCameraTarget(focused.npcId);
      if (camTgt) {
        cameraFocus.focusOn(camera, camTgt.position, camTgt.lookAt, 42, 'interrogation');
      }
      openInterrogation(focused.npcId);
      return;
    }

    if (focused.kind === 'seat') {
      escapeHuntState.active = false;
      escapeHuntState.pendingResetAfterGrab = false;
      substitute.setChaseKinematics(null);
      substitute.setSighting(false);
      closeViewfinder();
      chapterEnded = true;
      input.setFrozen(true);
      input.exitLock();
      horrorDirector.onMasterRegisterAction('mark_present');
      saveStore.saveState(horrorDirector.getState());
      return;
    }

    if (focused.kind === 'door' && focused.doorId) {
      const curState = horrorDirector.getState();
      const curMeta = CampaignDirector.getPeriodMeta(curState.investigation.period);
      if (curState.investigation.period < 5 && curMeta.escapeExitDoorIds.includes(focused.doorId) && curState.investigation.periodPhase === 'escape_hunt') {
        const escapedDoorId = focused.doorId;
        escapeHuntState.active = false;
        escapeHuntState.pendingResetAfterGrab = false;
        substitute.setChaseKinematics(null);
        substitute.setSighting(false);
        const completed = horrorDirector.completePeriodEscape();
        saveStore.saveState(completed);
        closeViewfinder();
        modalOpen = true;
        input.setFrozen(true);
        input.exitLock();
        debriefPanel.open(completed.investigation, i18n.getLang(), {
          onAdvancePeriod: () => {
            closeActiveModal();
            const advanced = horrorDirector.advanceToNextPeriod();
            saveStore.saveState(advanced);
            if (advanced.investigation.period === 5) {
              hud.showToast(i18n.t().investigation.toasts.period5Start);
              void enterRoom('attendance_hall', null);
            } else if (advanced.investigation.period === 4) {
              hud.showToast(i18n.t().investigation.toasts.period4Start);
              void enterRoom('infinite_classroom', null);
            } else if (advanced.investigation.period === 3) {
              hud.showToast(i18n.t().investigation.toasts.period3Start);
              void enterRoom('faculty_office', null);
            } else {
              hud.showToast(i18n.t().investigation.toasts.period2Start);
              void enterRoom('classroom_205', null);
            }
          },
          onExplore: () => {
            closeActiveModal();
            void enterRoom('main_corridor', escapedDoorId);
          },
          onReplay: () => {
            closeActiveModal();
            const fresh = createInitialGameState();
            horrorDirector.setState({
              ...fresh,
              beat: 'ROOM_204_ENTERED',
              ledger: { ...fresh.ledger, pickedUpKeys: true, pickedUpCamera: true },
            });
            photoSystem.hydratePhotos([]);
            saveStore.clearAll();
            void enterRoom('classroom_204', null, false);
          },
        });
        return;
      }
      if (curState.currentRoom === 'apartment') {
        if (!horrorDirector.canLeaveApartment()) {
          hud.showToast(t.toasts.needGearFirst);
          return;
        }
        closeViewfinder();
        inDriveTransition = true;
        horrorDirector.onNightDriveStart();
        input.setFrozen(true);
        setTimeout(() => {
          void enterRoom('gate_entrance', 'apt_front_door').then(() => {
            inDriveTransition = false;
            input.setFrozen(false);
          });
        }, 3400);
        return;
      }

      if (
        curState.currentRoom === 'archive_door' &&
        focused.doorId === 'enter_infinite_wing' &&
        !curState.ledger.breakerSolved
      ) {
        hud.showToast(t.toasts.breakerLocked);
        return;
      }

      if (curState.currentRoom === 'attendance_hall' && focused.doorId === 'hall_exit_door') {
        const l = curState.ledger;
        if (!l.crossedOutName && !l.alteredMasterRegister && !l.paResponses.includes('answered')) {
          hud.showToast(t.toasts.hallExitLocked);
          return;
        }
        bus.emit('audio:cue', { cue: 'door' });
        if (curState.investigation.period >= 5) {
          const evalRes = EndingDirector.evaluateCampaignEnding(curState);
          const epMode =
            evalRes.endingId === 'CONTINUITY'
              ? 'continuity'
              : evalRes.endingId === 'REPLACEMENT'
                ? 'replacement'
                : 'departure';
          await playEndingWithVisualEpilogue(epMode);
        } else {
          escapeHuntState.active = false;
          escapeHuntState.pendingResetAfterGrab = false;
          substitute.setChaseKinematics(null);
          substitute.setSighting(false);
          closeViewfinder();
          chapterEnded = true;
          input.setFrozen(true);
          input.exitLock();
          horrorDirector.triggerEnding();
          saveStore.saveState(horrorDirector.getState());
        }
        return;
      }

      if (
        curState.currentRoom === 'infinite_corridor' &&
        (focused.doorId === 'inf_north_door' || focused.doorId === 'inf_south_door')
      ) {
        bus.emit('audio:cue', { cue: 'door' });
        if (curState.ledger.loopProgress >= 3 && focused.doorId === 'inf_north_door') {
          hud.showToast(t.toasts.hallBreaksOpen);
          await enterRoom('attendance_hall', focused.doorId);
          return;
        }
        const stepRes = horrorDirector.onInfiniteDoorChoice(
          focused.doorId === 'inf_north_door' ? 'north' : 'south',
        );
        if (stepRes.unlockedAttendanceHall) {
          hud.showToast(t.toasts.hallUnlocked);
          await enterRoom('attendance_hall', focused.doorId);
        } else if (stepRes.correct) {
          hud.showToast(t.toasts.wingCleared(stepRes.state.ledger.loopProgress));
          await enterRoom('infinite_corridor', focused.doorId);
        } else {
          hud.showToast(t.toasts.wrongTurn);
          if (stepRes.state.ledger.shoulderGrabCount === 1) {
            pendingSurpriseGrab2 = true;
          }
          await enterRoom('infinite_corridor', focused.doorId);
          narrationDirector.onLoopReset(Date.now());
        }
        return;
      }

      const nextRoom = spatialDirector.resolveDoor(
        curState.currentRoom,
        focused.doorId,
        curState,
      );
      if (nextRoom) {
        bus.emit('audio:cue', { cue: 'door' });
        if (
          curState.currentRoom === 'reception' &&
          focused.doorId === 'reception_exit_door' &&
          nextRoom === 'main_corridor'
        ) {
          hud.showToast(t.toasts.frontDoorsLooped);
        }
        await enterRoom(nextRoom, focused.doorId);
      }
    }
  }

  async function handleShutter(): Promise<void> {
    if (!started || pauseOpen || inDriveTransition || chapterEnded || !viewfinderOpen || !activeRoom) return;
    bus.emit('audio:cue', { cue: 'shutter' });

    const labels = i18n.t().gallery.shotLabels;
    const zone = activeRoom.shotTargetZone;
    const matched = zone && photoSystem.isTargetFramed(camera, zone.center) ? zone.id : null;
    const label = matched ? labels[matched] : labels.fallback;

    const stateBefore = horrorDirector.getState();
    const isFirst204 =
      matched === 'classroom_204' &&
      !stateBefore.ledger.photographedTargets.includes('classroom_204');

    const clue = activeRoom.photoOnlyClue;
    const clueMatched =
      Boolean(clue) &&
      (isFirst204 || photoSystem.isTargetFramed(camera, clue!.center, 11));

    let framedSubj: { npcId: string; anomalyObj?: THREE.Object3D } | undefined;
    if (activeRoom.dslrSubjects && activeRoom.dslrSubjects.length > 0) {
      let bestDist = Infinity;
      for (const subj of activeRoom.dslrSubjects) {
        if (stateBefore.investigation.npcStates[subj.npcId]?.vanished) continue;
        if (photoSystem.isTargetFramed(camera, subj.center, 11)) {
          const dist = camera.position.distanceTo(subj.center);
          if (dist < bestDist) {
            bestDist = dist;
            framedSubj = subj;
          }
        }
      }
    }

    const anomalyObj = isFirst204
      ? activeRoom.anomalyChairAnchor
      : clueMatched
        ? clue!.object
        : framedSubj?.anomalyObj;
    const clueMeta = clueMatched && clue ? { id: clue.id, caption: clue.caption } : undefined;
    const finalLabel = matched ? label : clueMatched ? labels.hiddenEvidence : label;

    const stBeforeShot = horrorDirector.getState();
    const useSubtleDslr =
      Boolean(framedSubj) &&
      stBeforeShot.investigation.period >= 2 &&
      stBeforeShot.investigation.profiler.countermeasure === 'corrupt_dslr';
    const captured = photoSystem.capturePhoto(
      () => {
        renderer.render(scene, camera);
        return canvas.toDataURL('image/jpeg', 0.88);
      },
      matched,
      finalLabel,
      anomalyObj,
      Date.now(),
      clueMeta,
      useSubtleDslr,
    );

    horrorDirector.onPhotoCaptured(captured.id, matched);
    if (escapeHuntState.active) {
      substituteAI.reportNoise(player.position.x, player.position.z, 6.5);
    }
    if (clueMatched && clue) {
      horrorDirector.onHiddenClueDiscovered(clue.id, clue.caption);
    }
    if (framedSubj) {
      const subjRes = horrorDirector.recordDslrSubjectEvidence(
        framedSubj.npcId,
        captured.primaryDataUrl,
      );
      const subjName = horrorDirector.getCharacterDisplayName(framedSubj.npcId);
      hud.showToast(
        i18n.t().investigation.toasts.dslrSubjectLogged(subjName, subjRes.isAnomalous),
      );
    }
    emitInventory();
    await saveStore.savePhoto(captured);
    saveStore.saveState(horrorDirector.getState());
  }

  bus.on('narration:play', ({ id }) => {
    if (!started) return;
    const updated = horrorDirector.recordNarrationPlayed(id);
    if (updated.beat !== 'APARTMENT_INTRO' && updated.beat !== 'CHAPTER_1_END') {
      saveStore.saveState(updated);
    }
  });

  bus.on('atmosphere:tension', ({ tension }) => {
    audio.setTension(tension);
  });

  bus.on('atmosphere:jolt', ({ intensity }) => {
    atmosphere.triggerShock(intensity);
  });

  bus.on('shoulder:grab', () => {
    closeViewfinder();
    cameraFocus.cancelImmediate(camera);
    apparitionDirector.cancel();
    windowPeekActive = false;
    input.setFrozen(true);
    narrationDirector.onShoulderGrab(Date.now());
    bus.emit('audio:cue', { cue: 'substitute_breath' });
    bus.emit('audio:cue', { cue: 'heartbeat' });

    const fwd = player.getForwardXZ();
    const candidates = [
      new THREE.Vector2(-fwd.x * 1.18, -fwd.y * 1.18),
      new THREE.Vector2(-fwd.x * 0.85 + fwd.y * 0.72, -fwd.y * 0.85 - fwd.x * 0.72),
      new THREE.Vector2(-fwd.x * 0.85 - fwd.y * 0.72, -fwd.y * 0.85 + fwd.x * 0.72),
    ];
    let bestPos = player.position.clone().add(new THREE.Vector3(-fwd.x * 1.15, 0, -fwd.y * 1.15));
    let bestDist = 0;
    for (const c of candidates) {
      const resolved = collision.resolveMovement(player.position, c.x, c.y);
      const d = Math.hypot(resolved.x - player.position.x, resolved.z - player.position.z);
      if (d > bestDist) {
        bestDist = d;
        bestPos = resolved;
      }
      if (d >= 0.82) break;
    }

    substitute.setSighting(true, [bestPos.x, 0, bestPos.z], 0, 'grab_reach');
    substitute.faceToward(player.position.x, player.position.z);
    substitute.playGrabPose(true);

    const { yaw, pitch } = input.getLookAngles();
    const rawTargetYaw = Math.atan2(
      -(bestPos.x - player.position.x),
      -(bestPos.z - player.position.z),
    );
    let deltaYaw = rawTargetYaw - yaw;
    while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
    while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;

    grabSequence.active = true;
    grabSequence.startedAt = performance.now();
    grabSequence.startYaw = yaw;
    grabSequence.targetYaw = yaw + deltaYaw;
    grabSequence.startPitch = pitch;
    grabSequence.raspFired = false;
    grabSequence.vanishFired = false;
    atmosphere.triggerShock(0.45);
  });

  bus.on('lighting:blackout', ({ durationMs }) => {
    inBlackout = true;
    apparitionDirector.cancel();
    if (activeRoom) {
      for (const l of activeRoom.lights) l.intensity = 0;
    }
    setTimeout(() => {
      inBlackout = false;
      if (!escapeHuntState.active) {
        substitute.setSighting(false);
      }
      if (activeRoom) {
        activeRoom.lights.forEach((l, idx) => {
          l.intensity = baseLightIntensities[idx] ?? l.intensity;
        });
      }
    }, durationMs);
  });

  bus.on('pa:announcement', () => {
    if (horrorDirector.getState().currentRoom === 'main_corridor') {
      apparitionDirector.triggerPaLungeEncounter(Date.now());
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  if (gameMode === 'nightshift') {
    nightShiftRuntime = new NightShiftRuntime({
      scene,
      camera,
      renderer,
      canvas,
      hudRoot,
      bus,
      loader,
      i18n,
      input,
      player,
      collision,
      atmosphere,
      substitute,
      onReturnToMenu: () => {
        nightShiftRuntime?.stopToMenu();
        pauseOpen = false;
        started = false;
        input.setFrozen(true);
        input.exitLock();
        hud.setStartMenuVisible(true, false);
      },
    });
    hud.setNightShiftMode(true);
  }

  await enterRoom(initialRoom, null, false);

  let lastStealthKey = '';
  let lastSubStateEmit = '';
  let prevTime = performance.now();
  function tick(now: number): void {
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;
    const timeSec = now * 0.001;

    if (gameMode === 'nightshift') {
      const snap = input.getMovementSnapshot();
      const isMoving = snap.forward !== 0 || snap.strafe !== 0;
      const breath = AtmosphereController.computeBreathingRig(
        timeSec,
        nightShiftRuntime?.isActive() ? 35 : 10,
        isMoving,
      );
      const shock = atmosphere.sampleShock(dt, timeSec);
      if (started && !pauseOpen) {
        player.update(dt, () => bus.emit('audio:cue', { cue: 'footstep' }), {
          breathY: breath.offsetY,
          rollZ: breath.rollZ,
          shockPitch: shock.pitchOffset,
          shockYaw: shock.yawOffset,
          shockRoll: shock.rollOffset,
        });
      }
      nightShiftRuntime?.update(dt, now);
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
      return;
    }

    const st = horrorDirector.getState();

    const snap = input.getMovementSnapshot();
    const isMoving = snap.forward !== 0 || snap.strafe !== 0;
    if (isMoving || !started || pauseOpen || modalOpen || grabSequence.active || inDriveTransition) {
      lastMovedAt = now;
    } else if (!chapterEnded && !rollCallState.active) {
      narrationDirector.onIdleCheck(st.currentRoom, now - lastMovedAt, Date.now());
    }
    const breath = AtmosphereController.computeBreathingRig(timeSec, st.tension, isMoving);
    const shock = atmosphere.sampleShock(dt, timeSec);
    const focusOwnsCamera = cameraFocus.update(camera, dt);
    const prevPX = player.position.x;
    const prevPZ = player.position.z;
    if (!focusOwnsCamera) {
      player.update(dt, () => bus.emit('audio:cue', { cue: 'footstep' }), {
        breathY: breath.offsetY,
        rollZ: breath.rollZ,
        shockPitch: shock.pitchOffset,
        shockYaw: shock.yawOffset,
        shockRoll: shock.rollOffset,
      });
    }
    lastPlayerSpeed =
      dt > 0.001 ? Math.hypot(player.position.x - prevPX, player.position.z - prevPZ) / dt : 0;
    const stealth = StealthSystem.computeProfile({
      playerX: player.position.x,
      playerZ: player.position.z,
      isMoving,
      slowWalk: snap.slowWalk,
      crouching: player.isCrouching(),
      flashlightOn: player.isFlashlightOn(),
      colliders: activeRoom?.colliders ?? collision.getColliders(),
      tension: st.tension,
    });
    const stealthKey = `${stealth.crouching}:${stealth.inCover}:${stealth.posture as StealthPosture}:${escapeHuntState.active}`;
    if (started && stealthKey !== lastStealthKey) {
      lastStealthKey = stealthKey;
      bus.emit('stealth:changed', {
        crouching: stealth.crouching,
        inCover: stealth.inCover,
        posture: stealth.posture,
        hunted: escapeHuntState.active,
      });
    }

    const isSchoolInterior =
      st.currentRoom !== 'apartment' && st.currentRoom !== 'gate_entrance';

    // Drive finite-lifespan unpredictable hallucination sightings across school rooms
    let appLampDim = 1.0;
    const manageApparition =
      started &&
      !pauseOpen &&
      !inDriveTransition &&
      !chapterEnded &&
      !grabSequence.active &&
      !escapeHuntState.active &&
      !windowPeekActive &&
      st.currentRoom !== 'attendance_hall';

    if (manageApparition) {
      const playerFwd = player.getForwardXZ();
      const wasActive = apparitionDirector.isActive();
      const app = apparitionDirector.update({
        nowMs: Date.now(),
        state: st,
        playerPos: { x: player.position.x, z: player.position.z },
        playerFwd: { x: playerFwd.x, z: playerFwd.y },
        blocked: modalOpen || rollCallState.active || inBlackout,
      });
      appLampDim = app.lampDimMultiplier;

      if (app.visible) {
        if (!substitute.group.visible || !wasActive) {
          substitute.setSighting(
            true,
            [app.position[0], app.position[1], app.position[2]],
            app.yaw,
            app.clip,
          );
        } else {
          substitute.playClip(app.clip, 0.14, app.clip === 'lunge' ? 1.25 : 1.0);
        }
        if (app.facePlayer) {
          substitute.faceToward(player.position.x, player.position.z);
        }
        substitute.setHallucinationOpacity(app.opacity);
        substitute.setRootOffset(app.rootOffset[0], app.rootOffset[1], app.rootOffset[2]);
      } else if (substitute.group.visible) {
        substitute.setSighting(false);
        if (st.beat === 'SUBSTITUTE_SIGHTED' && !blackoutArmed) {
          blackoutArmed = true;
          horrorDirector.triggerBlackoutVanish();
          saveStore.saveState(horrorDirector.getState());
        }
      }
    }

    let staringAtSubstitute = false;
    if (substitute.group.visible) {
      const dist = player.position.distanceTo(substitute.group.position);
      const toSub = new THREE.Vector2(
        substitute.group.position.x - player.position.x,
        substitute.group.position.z - player.position.z,
      ).normalize();
      staringAtSubstitute = dist < 24 && player.getForwardXZ().dot(toSub) > 0.72;
    }
    substitute.update(dt, {
      playerLooking: staringAtSubstitute,
      highTension: st.tension >= 60,
    });
    npcRoomController.update(
      dt,
      player.position,
      player.getForwardXZ(),
      st.tension,
      interrogationPanel.getActiveNpcId(),
      {
        playerSpeed: lastPlayerSpeed,
        activeImpersonatorNpcId: st.investigation.activeImpersonatorNpcId,
        anyVanished: Object.values(st.investigation.npcStates).some((n) => n.vanished),
      },
    );

    // Period 1 mid-investigation horror event: Hannah Park vanishes unseen once 2+ clues are logged
    if (
      started &&
      !pauseOpen &&
      !modalOpen &&
      !chapterEnded &&
      !period1VanishDone &&
      st.currentRoom === 'classroom_204' &&
      st.investigation.period === 1 &&
      st.investigation.periodPhase === 'investigate' &&
      st.investigation.evidence.length >= 2
    ) {
      const hannahEnt = npcRoomController.getEntity('stu_204_hannah');
      if (hannahEnt && hannahEnt.group.visible) {
        const toHannah = new THREE.Vector2(
          hannahEnt.group.position.x - player.position.x,
          hannahEnt.group.position.z - player.position.z,
        );
        if (spatialDirector.isZoneOccluded(player.getForwardXZ(), toHannah)) {
          period1VanishDone = true;
          npcRoomController.hideNpc('stu_204_hannah');
          horrorDirector.markStudentVanished('stu_204_hannah');
          saveStore.saveState(horrorDirector.getState());
          bus.emit('audio:cue', { cue: 'chair_scrape' });
          hud.showToast(i18n.t().investigation.toasts.period1Vanish);
        }
      }
    }

    // Period 5 Attendance Hall lockdown tremor pulses during active hunt
    if (
      started &&
      !chapterEnded &&
      escapeHuntState.active &&
      st.currentRoom === 'attendance_hall' &&
      st.investigation.period >= 5 &&
      now - lastHallTremorAt >= 4500
    ) {
      lastHallTremorAt = now;
      atmosphere.triggerShock(0.28);
    }

    const activePeriodMeta = CampaignDirector.getPeriodMeta(st.investigation.period);
    if (
      escapeHuntState.active &&
      activePeriodMeta.investigationRooms.includes(st.currentRoom) &&
      started &&
      !pauseOpen &&
      !modalOpen &&
      !grabSequence.active &&
      !chapterEnded
    ) {
      if (!substitute.group.visible) {
        substitute.setSighting(
          true,
          [substitute.group.position.x, 0, substitute.group.position.z],
          substitute.group.rotation.y,
          'stare',
        );
      }

      const dx = player.position.x - substitute.group.position.x;
      const dz = player.position.z - substitute.group.position.z;
      const dist = Math.hypot(dx, dz);
      const proximity01 = Math.max(0, Math.min(1, 1 - (dist - 1.1) / 5.8));

      if (now < escapeHuntState.cooldownUntil) {
        const turnRate = substitute.faceTowardSharp(player.position.x, player.position.z, dt, 12);
        substitute.playClip('stare', 0.1, 2.0);
        substitute.setHallucinationOpacity(1);
        substitute.setChaseKinematics({
          active: true,
          mode: 'freeze_twitch',
          speed: 0,
          turnRate,
          proximity01,
        });
      } else {
        const step = substituteAI.updatePredator({
          dt,
          nowMs: Date.now(),
          subX: substitute.group.position.x,
          subZ: substitute.group.position.z,
          subYaw: substitute.group.rotation.y,
          playerX: player.position.x,
          playerZ: player.position.z,
          stealth,
          colliders: activeRoom?.colliders ?? collision.getColliders(),
        });

        const subEmitKey = `${step.predatorSubState}:${Math.round(step.perception.awareness / 10)}`;
        if (step.subStateChanged || subEmitKey !== lastSubStateEmit) {
          lastSubStateEmit = subEmitKey;
          bus.emit('substitute:state', {
            behavior: step.behavior,
            predatorSubState: step.predatorSubState,
            awareness: step.perception.awareness,
          });
        }

        if (step.didTeleportBlink) {
          substitute.group.position.x = step.nextX;
          substitute.group.position.z = step.nextZ;
        } else {
          const moveDx = step.nextX - substitute.group.position.x;
          const moveDz = step.nextZ - substitute.group.position.z;
          const resolved = collision.resolveMovement(substitute.group.position, moveDx, moveDz, 0.18);
          substitute.group.position.x = resolved.x;
          substitute.group.position.z = resolved.z;
        }

        const turnRate = substitute.faceTowardSharp(
          step.lookX,
          step.lookZ,
          dt,
          step.mode === 'explosive_sprint' ? 18 : 13,
        );
        substitute.playClip(step.clip, 0.09, step.clipTimeScale);
        substitute.setHallucinationOpacity(step.opacity);
        appLampDim = Math.min(appLampDim, step.lampDimMultiplier);
        substitute.setChaseKinematics({
          active: true,
          mode: step.mode,
          speed: step.speed,
          turnRate,
          proximity01,
        });

        for (const cue of step.audioCues) {
          bus.emit('audio:cue', { cue });
        }
        if (step.triggerHallucinationPulse) {
          bus.emit('hallucination:pulse', { intensity: 0.72, durationMs: 200, silent: true });
          atmosphere.triggerShock(0.45);
        }

        const caught =
          ((dist < 1.05 && step.perception.seesPlayer) || dist < 0.72) &&
          substitute.group.visible;
        if (caught) {
          substitute.setChaseKinematics(null);
          horrorDirector.recordEscapeBlackoutReset();
          const unauthorized = photoSystem.capturePhoto(
            () => {
              renderer.render(scene, camera);
              return canvas.toDataURL('image/jpeg', 0.85);
            },
            null,
            i18n.t().investigation.labels.unauthorizedPhotoCaption,
            undefined,
            Date.now(),
          );
          void saveStore.savePhoto(unauthorized);
          escapeHuntState.pendingResetAfterGrab = true;
          horrorDirector.triggerShoulderGrabEvent(Date.now(), true);
        }
      }
    } else if (!escapeHuntState.active) {
      substitute.setChaseKinematics(null);
    }

    // Realistic irregular fluorescent ballast flicker across indoor school lamps
    if (activeRoom && !inBlackout && isSchoolInterior) {
      let buzzedThisFrame = false;
      activeRoom.lights.forEach((light, idx) => {
        if (!(light instanceof THREE.PointLight)) return;
        const base = baseLightIntensities[idx] ?? light.intensity;
        const { multiplier, sputterTriggered } = AtmosphereController.computeLampFlickerMultiplier(
          idx,
          timeSec,
          st.tension,
          st.layer,
        );
        light.intensity = base * multiplier * appLampDim;
        if (sputterTriggered && !buzzedThisFrame && now - lastBuzzAt > 3600) {
          buzzedThisFrame = true;
          lastBuzzAt = now;
          bus.emit('audio:cue', { cue: 'fluorescent_buzz' });
        }
      });
    }

    // Flashlight voltage-sag flicker under high tension or near The Substitute
    if (player.isFlashlightOn()) {
      const eff = AtmosphereController.computeFlashlightIntensity(
        11.5,
        timeSec,
        st.tension,
        staringAtSubstitute,
      );
      player.setFlashlightEffectiveIntensity(eff);
    }

    // Smooth dread tunnel-vision FOV (skip while CameraFocusController owns camera FOV)
    if (!cameraFocus.isEngaged()) {
      const targetFov = grabSequence.active
        ? 48
        : AtmosphereController.computeTargetFov(st.tension, staringAtSubstitute, viewfinderOpen);
      const nextFov = camera.fov + (targetFov - camera.fov) * Math.min(1, dt * 4.5);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    // Scripted smooth 3-beat shoulder-grab jumpscare sequence
    if (grabSequence.active) {
      const elapsedMs = now - grabSequence.startedAt;
      if (elapsedMs >= 420 && elapsedMs <= 1450) {
        const u = (elapsedMs - 420) / 1030;
        const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const curYaw = grabSequence.startYaw + (grabSequence.targetYaw - grabSequence.startYaw) * ease;
        const curPitch = grabSequence.startPitch + (0.12 - grabSequence.startPitch) * ease;
        input.setLookAngles(curYaw, curPitch);
      } else if (elapsedMs > 1450 && elapsedMs < 2450) {
        input.setLookAngles(grabSequence.targetYaw, 0.12);
      }
      if (elapsedMs >= 1450 && !grabSequence.raspFired) {
        grabSequence.raspFired = true;
        substitute.triggerRevealSnap();
        bus.emit('audio:cue', { cue: 'substitute_rasp' });
        bus.emit('hallucination:pulse', { intensity: 1.0, durationMs: 280, silent: false });
        bus.emit('atmosphere:jolt', { intensity: 1.0 });
        atmosphere.triggerShock(1.0);
      }
      if (elapsedMs >= 2450 && !grabSequence.vanishFired) {
        grabSequence.vanishFired = true;
        bus.emit('audio:cue', { cue: 'blackout' });
        bus.emit('lighting:blackout', { durationMs: 320 });
        substitute.playGrabPose(false);
        substitute.setSighting(false);
      }
      if (elapsedMs >= 2770) {
        grabSequence.active = false;
        if (!modalOpen && !pauseOpen && !chapterEnded) {
          input.setFrozen(false);
        }
        if (escapeHuntState.pendingResetAfterGrab) {
          escapeHuntState.pendingResetAfterGrab = false;
          const resetPos = activeRoom?.spawn.clone() ?? new THREE.Vector3(-3.35, 1.65, 2.6);
          const resetYaw = activeRoom?.spawnYaw ?? 1.48;
          player.setSpawn(resetPos, resetYaw);
          const curHuntState = horrorDirector.getState();
          const resetWaypoints =
            curHuntState.currentRoom === 'faculty_office'
              ? FACULTY_OFFICE_PATROL_WAYPOINTS
              : curHuntState.currentRoom === 'infinite_classroom'
                ? INFINITE_CLASSROOM_PATROL_WAYPOINTS
                : curHuntState.currentRoom === 'attendance_hall'
                  ? ATTENDANCE_HALL_PATROL_WAYPOINTS
                  : CLASSROOM_204_PATROL_WAYPOINTS;
          substituteAI.startHunt(
            curHuntState.investigation.period,
            activeRoom?.colliders ?? collision.getColliders(),
            resetWaypoints,
            horrorDirector.getEscapeHuntSpeedMultiplier(),
            Date.now(),
          );
          const resetCorner = pickFarthestHuntCorner(
            resetPos.x,
            resetPos.z,
            curHuntState.currentRoom,
          );
          substitute.setSighting(true, resetCorner, 0, 'stare');
          substitute.faceToward(player.position.x, player.position.z);
          escapeHuntState.cooldownUntil = now + 2200;
          focusedTargetId = null;
          focusedPromptText = null;
          saveStore.saveState(horrorDirector.getState());
          hud.showToast(i18n.t().investigation.toasts.blackoutReset);
        } else {
          saveStore.saveState(horrorDirector.getState());
          hud.showToast(i18n.t().toasts.shoulderGrabAfter);
        }
      }
    }

    if (activeRoom && started && !pauseOpen && !inDriveTransition && !chapterEnded) {
      narrationDirector.tick(st.currentRoom, Date.now());

      const focused = grabSequence.active
        ? null
        : player.findFocusedInteractable(activeRoom.interactables);
      const nextId = focused ? focused.id : null;
      const curEscapeMeta = CampaignDirector.getPeriodMeta(st.investigation.period);
      const promptText =
        focused?.doorId &&
        curEscapeMeta.escapeExitDoorIds.includes(focused.doorId) &&
        st.investigation.periodPhase === 'escape_hunt'
          ? i18n.t().investigation.prompts.escapeClassroom
          : focused
            ? focused.prompt
            : null;
      if (nextId !== focusedTargetId || promptText !== focusedPromptText) {
        focusedTargetId = nextId;
        focusedPromptText = promptText;
        bus.emit('interact:prompt', {
          text: promptText,
          targetId: nextId,
        });
      }

      // Intermittent heartbeat bursts synced to rare intrigue intervals (never constant spam)
      if (
        !modalOpen &&
        !grabSequence.active &&
        AtmosphereController.shouldTriggerAmbientHeartbeatBurst(
          st.tension,
          isSchoolInterior,
          now,
          lastHeartbeatAt,
          nextHeartbeatCooldownMs,
        )
      ) {
        lastHeartbeatAt = now;
        nextHeartbeatCooldownMs = AtmosphereController.nextHeartbeatBurstCooldownMs(st.tension);
        bus.emit('audio:cue', { cue: 'heartbeat' });
      }
      if (
        isSchoolInterior &&
        st.tension >= 40 &&
        !modalOpen &&
        now - lastKnockAt > 24_000 &&
        horrorDirector.canTriggerMinorEvent(Date.now())
      ) {
        lastKnockAt = now;
        bus.emit('audio:cue', { cue: 'distant_knock' });
      }

      // Occlusion swap: silently spin all classroom chairs around while player's back is turned
      if (
        activeRoom.occlusionSwap &&
        !activeRoom.occlusionSwap.triggered &&
        player.position.z < -1.0
      ) {
        const toZone = new THREE.Vector2(
          activeRoom.occlusionSwap.zoneCenter.x - player.position.x,
          activeRoom.occlusionSwap.zoneCenter.z - player.position.z,
        );
        if (
          spatialDirector.isZoneOccluded(player.getForwardXZ(), toZone) &&
          horrorDirector.onOcclusionChairSwap(st.currentRoom, Date.now())
        ) {
          activeRoom.occlusionSwap.triggered = true;
          for (const chair of activeRoom.occlusionSwap.chairs) {
            chair.rotation.y += Math.PI;
          }
          saveStore.saveState(horrorDirector.getState());
        }
      }

      // Distant children laughing & screaming echoes (rare, silence-gated, never in apartment)
      if (!modalOpen && !grabSequence.active && !rollCallState.active && now - lastEchoRollAt >= 4000) {
        lastEchoRollAt = now;
        const echoCue = NarrationDirector.shouldTriggerChildEcho(
          st.currentRoom,
          st.tension,
          st.layer,
          now,
          lastChildEchoAt,
          Math.random(),
        );
        if (echoCue) {
          lastChildEchoAt = now;
          bus.emit('audio:cue', { cue: echoCue });
        }
      }

      // Interior corridor window peek vanish with earned stinger
      if (windowPeekActive && activeRoom.windowPeekAnchor && substitute.group.visible) {
        const wc = activeRoom.windowPeekAnchor.windowCenter;
        const toWin = new THREE.Vector2(wc.x - player.position.x, wc.z - player.position.z);
        if (
          player.position.distanceTo(wc) < 2.25 ||
          spatialDirector.isZoneOccluded(player.getForwardXZ(), toWin)
        ) {
          windowPeekActive = false;
          substitute.setSighting(false);
          bus.emit('audio:cue', { cue: 'chalk_scratch' });
          bus.emit('audio:cue', { cue: 'stinger' });
          bus.emit('atmosphere:jolt', { intensity: 0.7 });
          narrationDirector.onWindowPeekVanished(Date.now());
        }
      }

      // Roll-call freeze check (1.2s grace window so player can halt & turn off flashlight)
      if (rollCallState.active && now - rollCallState.startedAt > 1200) {
        if (player.position.distanceTo(rollCallState.anchorPos) > 0.45) {
          rollCallState.movedTooMuch = true;
        }
      }

      // Natural mid-game Shoulder-Grab (#1) plus surprise Grab #2 after failed loop/roll-call
      const eligibleGrab1 =
        st.ledger.shoulderGrabCount === 0 &&
        ((st.currentRoom === 'main_corridor' && st.layer >= 2 && st.tension >= 50 && player.position.z < 5) ||
          (st.currentRoom === 'infinite_corridor' && st.ledger.loopDepth >= 2 && player.position.z < 4) ||
          ((st.currentRoom === 'classroom_205' || st.currentRoom === 'classroom_206') && st.tension >= 55));
      const eligibleGrab2 =
        pendingSurpriseGrab2 &&
        st.ledger.shoulderGrabCount === 1 &&
        isSchoolInterior &&
        !apparitionDirector.isActive();

      if (
        !grabSequence.active &&
        !rollCallState.active &&
        !modalOpen &&
        !windowPeekActive &&
        (eligibleGrab1 || eligibleGrab2) &&
        horrorDirector.canTriggerMinorEvent(Date.now())
      ) {
        if (horrorDirector.triggerShoulderGrabEvent(Date.now())) {
          pendingSurpriseGrab2 = false;
        }
      }

      if (
        st.currentRoom === 'main_corridor' &&
        st.beat === 'PA_ANNOUNCEMENT' &&
        substitute.group.visible &&
        !blackoutArmed &&
        staringAtSubstitute
      ) {
        horrorDirector.onSubstituteSighted(Date.now());
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

void bootstrap();
