/** Main Desktop-First Three.js runtime orchestrating Directors, Rooms, Camera, Audio, and SaveStore. */
import * as THREE from 'three';
import { EventBus } from './core/EventBus.ts';
import { createInitialGameState, type RoomId } from './core/GameState.ts';
import { AssetLoader } from './core/AssetLoader.ts';
import { HorrorDirector } from './directors/HorrorDirector.ts';
import { SpatialDirector } from './directors/SpatialDirector.ts';
import { CollisionSystem } from './world/CollisionSystem.ts';
import { RoomFactory, type RoomBuildResult } from './world/RoomFactory.ts';
import { SubstituteEntity } from './world/SubstituteEntity.ts';
import { buildChapter1Room } from './world/rooms/chapter1Rooms.ts';
import { InputController } from './player/InputController.ts';
import { PlayerController } from './player/PlayerController.ts';
import { PhotoAnomalySystem } from './camera-tool/PhotoAnomalySystem.ts';
import { SpatialAudioEngine } from './audio/SpatialAudioEngine.ts';
import { SaveStore } from './persistence/SaveStore.ts';
import { HudController } from './ui/HudController.ts';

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
  const savedSnapshot = saveStore.loadState();
  const canContinueSave =
    savedSnapshot !== null &&
    savedSnapshot.beat !== 'APARTMENT_INTRO' &&
    savedSnapshot.beat !== 'CHAPTER_1_END';

  const horrorDirector = new HorrorDirector(bus, createInitialGameState());
  const spatialDirector = new SpatialDirector();
  const collision = new CollisionSystem();
  const loader = new AssetLoader();
  const roomFactory = new RoomFactory(loader);
  const photoSystem = new PhotoAnomalySystem();
  const audio = new SpatialAudioEngine(bus);
  const substitute = new SubstituteEntity();
  await substitute.init(loader);
  scene.add(substitute.group);

  let activeRoom: RoomBuildResult | null = null;
  let viewfinderOpen = false;
  let modalOpen = false;
  let phoneVisible = true;
  let inBlackout = false;
  let started = false;
  let inDriveTransition = false;
  let chapterEnded = false;
  let blackoutArmed = false;
  let focusedTargetId: string | null = null;
  let windowPeekActive = false;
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

    if (horrorDirector.getState().beat === 'REGISTER_REVEAL') {
      chapterEnded = true;
      input.setFrozen(true);
      input.exitLock();
      setTimeout(() => {
        horrorDirector.triggerChapter1End();
      }, 700);
      return;
    }

    if (started && !inDriveTransition && !chapterEnded) {
      input.setFrozen(false);
      input.requestLock();
    }
  }

  const input = new InputController(canvas, {
    onInteract: () => void handleInteract(),
    onToggleFlashlight: () => {
      if (!started || inDriveTransition || chapterEnded) return;
      if (horrorDirector.getState().currentRoom === 'apartment') return;
      player.toggleFlashlight();
      emitInventory();
    },
    onToggleViewfinder: () => {
      if (!started || inDriveTransition || chapterEnded || modalOpen) return;
      if (!horrorDirector.getState().ledger.pickedUpCamera) return;
      viewfinderOpen = !viewfinderOpen;
      camera.fov = viewfinderOpen ? 46 : 64;
      camera.updateProjectionMatrix();
      bus.emit('viewfinder:toggle', { active: viewfinderOpen });
      emitInventory();
    },
    onShutter: () => void handleShutter(),
    onToggleGallery: () => {
      if (!started || inDriveTransition || chapterEnded) return;
      if (modalOpen) {
        closeActiveModal();
        return;
      }
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      bus.emit('gallery:toggle', { open: true });
    },
    onTogglePhone: () => {
      if (!started || inDriveTransition || chapterEnded) return;
      phoneVisible = !phoneVisible;
      bus.emit('phone:toggle', { open: phoneVisible });
    },
    onAnswerRollCall: () => {
      if (!started || !rollCallState.active || chapterEnded) return;
      clearRollCallTimers();
      horrorDirector.resolveRollCallTest('answered');
      saveStore.saveState(horrorDirector.getState());
    },
  });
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
  ]);
  const requestedRoomRaw = new URLSearchParams(window.location.search).get('room') as RoomId | null;
  const initialRoom: RoomId = requestedRoomRaw && allowedRooms.has(requestedRoomRaw) ? requestedRoomRaw : 'apartment';

  const hud = new HudController(hudRoot, bus, {
    hasSavedShift: canContinueSave,
    onBeginClick: () => {
      started = true;
      saveStore.clearAll();
      photoSystem.hydratePhotos([]);
      horrorDirector.setState(createInitialGameState());
      audio.unlock();
      input.setFrozen(false);
      input.requestLock();
      void enterRoom(initialRoom, null, initialRoom === 'apartment');
    },
    onContinueClick: () => {
      if (!savedSnapshot) return;
      started = true;
      horrorDirector.setState(savedSnapshot);
      void saveStore.loadPhotos().then((photos) => {
        photoSystem.hydratePhotos(photos);
      });
      audio.unlock();
      input.setFrozen(false);
      input.requestLock();
      void enterRoom(savedSnapshot.currentRoom);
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
      void saveStore.savePhoto(res.photo);
      return res.displayUrl;
    },
    getPhotos: () => photoSystem.getPhotos(),
    getShotList: () => photoSystem.getShotListStatus(horrorDirector.getState().ledger.photographedTargets),
    getHiddenCluesCount: () => horrorDirector.getState().ledger.hiddenCluesFound.length,
  });

  async function enterRoom(roomId: RoomId, fromDoorId: string | null = null, persist = true): Promise<void> {
    clearRollCallTimers();
    windowPeekActive = false;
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
    const delta = spatialDirector.computeActiveDelta(roomId, latest, inBlackout);

    if (roomId === 'gate_entrance') {
      scene.background = new THREE.Color(0x080c14);
      scene.fog = new THREE.FogExp2(0x080c14, 0.032);
    } else {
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
    );
    scene.add(activeRoom.root);
    collision.setColliders(activeRoom.colliders);
    player.setSpawn(activeRoom.spawn, activeRoom.spawnYaw);

    const showMainCorridorSub =
      roomId === 'main_corridor' &&
      (latest.beat === 'PA_ANNOUNCEMENT' || latest.beat === 'SUBSTITUTE_SIGHTED');
    const showInfiniteSub =
      roomId === 'infinite_corridor' && delta.infiniteAnomaly === 'substitute_far';
    const showAttendanceSub = roomId === 'attendance_hall';
    const showWindowPeek =
      Boolean(activeRoom.windowPeekAnchor) && (latest.layer >= 2 || latest.tension >= 25);

    if (showWindowPeek && activeRoom.windowPeekAnchor) {
      windowPeekActive = true;
      substitute.setSighting(
        true,
        activeRoom.windowPeekAnchor.position,
        activeRoom.windowPeekAnchor.yaw,
      );
    } else if ((showMainCorridorSub || showInfiniteSub || showAttendanceSub) && activeRoom.substituteAnchor) {
      const subYaw =
        roomId === 'main_corridor' && fromDoorId === 'back_from_archive'
          ? Math.PI
          : roomId === 'attendance_hall'
            ? -0.3
            : 0;
      substitute.setSighting(true, activeRoom.substituteAnchor, subYaw);
    } else {
      substitute.setSighting(false);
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
        horrorDirector.triggerRollCallTest(Date.now(), durationMs);
        rollCallState.timerId = window.setTimeout(() => {
          const passed = !player.isFlashlightOn() && !rollCallState.movedTooMuch;
          rollCallState.active = false;
          rollCallState.timerId = null;
          horrorDirector.resolveRollCallTest(passed ? 'silent_dark' : 'moved_or_lit');
          saveStore.saveState(horrorDirector.getState());
        }, durationMs);
      }, 2400);
    }

    if (persist) {
      saveStore.saveState(latest);
    }
    emitInventory();
  }

  async function handleInteract(): Promise<void> {
    if (!started || inDriveTransition || chapterEnded || !activeRoom || modalOpen) return;
    const focused = player.findFocusedInteractable(activeRoom.interactables);
    if (!focused) return;

    if (focused.kind === 'keys') {
      horrorDirector.onItemPicked('keys');
      focused.object.visible = false;
      emitInventory();
      saveStore.saveState(horrorDirector.getState());
      hud.showToast('Picked up Alderbrook keys (Gate Code 0419).');
      return;
    }

    if (focused.kind === 'camera') {
      horrorDirector.onItemPicked('camera');
      focused.object.visible = false;
      emitInventory();
      saveStore.saveState(horrorDirector.getState());
      hud.showToast('Picked up Inspection DSLR. Press [RMB] or [C] to aim.');
      return;
    }

    if (focused.kind === 'register') {
      closeViewfinder();
      modalOpen = true;
      input.setFrozen(true);
      input.exitLock();
      horrorDirector.onRegisterInspected();
      saveStore.saveState(horrorDirector.getState());
      return;
    }

    if (focused.kind === 'note') {
      horrorDirector.onStaffMemoRead();
      saveStore.saveState(horrorDirector.getState());
      hud.showToast(
        'Staff Memo: In the North Wing, go NORTH only if all 20 seats & lights look normal. If anything is wrong, turn back SOUTH (3x in a row).',
      );
      return;
    }

    if (focused.kind === 'breaker') {
      hud.showToast(
        'Municipal Breaker Panel (Rooms 204 / 205 / 206) — Interactive sequence unlocks in Phase 3. Check the clock in each room.',
      );
      return;
    }

    if (focused.kind === 'door' && focused.doorId) {
      const curState = horrorDirector.getState();
      if (curState.currentRoom === 'apartment') {
        if (!horrorDirector.canLeaveApartment()) {
          hud.showToast('Grab your keys and DSLR camera from the desk first.');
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
        curState.currentRoom === 'infinite_corridor' &&
        (focused.doorId === 'inf_north_door' || focused.doorId === 'inf_south_door')
      ) {
        bus.emit('audio:cue', { cue: 'door' });
        if (curState.ledger.loopProgress >= 3 && focused.doorId === 'inf_north_door') {
          hud.showToast('The corridor breaks open — The Attendance Hall lies ahead.');
          await enterRoom('attendance_hall', focused.doorId);
          return;
        }
        const stepRes = horrorDirector.onInfiniteDoorChoice(
          focused.doorId === 'inf_north_door' ? 'north' : 'south',
        );
        if (stepRes.unlockedAttendanceHall) {
          hud.showToast('The corridor finally breaks open — Attendance Hall unlocked.');
          await enterRoom('attendance_hall', focused.doorId);
        } else if (stepRes.correct) {
          hud.showToast(
            `Wing cleared (${stepRes.state.ledger.loopProgress}/3). Deeper into the North Wing...`,
          );
          await enterRoom('infinite_corridor', focused.doorId);
        } else {
          hud.showToast('Wrong turn — the hallway repeats (Loop 0/3).');
          await enterRoom('infinite_corridor', focused.doorId);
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
          hud.showToast('The front doors opened back into the Main Corridor...');
        }
        await enterRoom(nextRoom, focused.doorId);
      }
    }
  }

  async function handleShutter(): Promise<void> {
    if (!started || inDriveTransition || chapterEnded || !viewfinderOpen || !activeRoom) return;
    bus.emit('audio:cue', { cue: 'shutter' });

    const zone = activeRoom.shotTargetZone;
    const matched = zone && photoSystem.isTargetFramed(camera, zone.center) ? zone.id : null;
    const labelMap: Record<string, string> = {
      reception: 'Reception Hall',
      main_corridor: 'Main Corridor',
      classroom_204: 'Classroom 204',
      archive_door: '2nd-Floor Archive Door',
    };
    const label = matched ? labelMap[matched]! : 'School Interior';

    const stateBefore = horrorDirector.getState();
    const isFirst204 =
      matched === 'classroom_204' &&
      !stateBefore.ledger.photographedTargets.includes('classroom_204');

    const clue = activeRoom.photoOnlyClue;
    const clueMatched =
      Boolean(clue) &&
      (isFirst204 || photoSystem.isTargetFramed(camera, clue!.center, 11));

    const anomalyObj = isFirst204
      ? activeRoom.anomalyChairAnchor
      : clueMatched
        ? clue!.object
        : undefined;
    const clueMeta = clueMatched && clue ? { id: clue.id, caption: clue.caption } : undefined;
    const finalLabel = matched ? label : clueMatched ? 'Hidden Evidence (DSLR Lens)' : label;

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
    );

    horrorDirector.onPhotoCaptured(captured.id, matched);
    if (clueMatched && clue) {
      horrorDirector.onHiddenClueDiscovered(clue.id, clue.caption);
    }
    emitInventory();
    await saveStore.savePhoto(captured);
    saveStore.saveState(horrorDirector.getState());
  }

  bus.on('lighting:blackout', ({ durationMs }) => {
    inBlackout = true;
    if (activeRoom) {
      for (const l of activeRoom.lights) l.intensity = 0;
    }
    setTimeout(() => {
      inBlackout = false;
      substitute.setSighting(false);
      if (activeRoom) {
        for (const l of activeRoom.lights) {
          l.intensity = l instanceof THREE.AmbientLight ? 0.35 : 2.1;
        }
      }
    }, durationMs);
  });

  bus.on('pa:announcement', () => {
    if (horrorDirector.getState().currentRoom === 'main_corridor' && activeRoom?.substituteAnchor) {
      substitute.setSighting(true, activeRoom.substituteAnchor, 0);
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  await enterRoom(initialRoom, null, false);

  let prevTime = performance.now();
  function tick(now: number): void {
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;

    player.update(dt, () => bus.emit('audio:cue', { cue: 'footstep' }));
    substitute.update(dt);

    if (activeRoom?.flickerLight && !inBlackout && horrorDirector.getState().layer >= 2) {
      const wave = Math.sin(now * 0.017) * Math.sin(now * 0.053);
      activeRoom.flickerLight.intensity = wave > 0.72 ? 0.35 : 2.1;
    }

    if (activeRoom && started && !inDriveTransition && !chapterEnded) {
      const focused = player.findFocusedInteractable(activeRoom.interactables);
      const nextId = focused ? focused.id : null;
      if (nextId !== focusedTargetId) {
        focusedTargetId = nextId;
        bus.emit('interact:prompt', {
          text: focused ? focused.prompt : null,
          targetId: nextId,
        });
      }

      const st = horrorDirector.getState();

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
          horrorDirector.onOcclusionChairSwap(st.currentRoom, now)
        ) {
          activeRoom.occlusionSwap.triggered = true;
          for (const chair of activeRoom.occlusionSwap.chairs) {
            chair.rotation.y += Math.PI;
          }
          saveStore.saveState(horrorDirector.getState());
        }
      }

      // Interior corridor window peek vanish when approached or looked away from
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
        }
      }

      // Roll-call freeze check (1.2s grace window so player can halt & turn off flashlight)
      if (rollCallState.active && now - rollCallState.startedAt > 1200) {
        if (player.position.distanceTo(rollCallState.anchorPos) > 0.45) {
          rollCallState.movedTooMuch = true;
        }
      }

      if (
        st.currentRoom === 'main_corridor' &&
        st.beat === 'PA_ANNOUNCEMENT' &&
        substitute.group.visible &&
        !blackoutArmed
      ) {
        const toSub = new THREE.Vector2(
          substitute.group.position.x - player.position.x,
          substitute.group.position.z - player.position.z,
        ).normalize();
        if (player.getForwardXZ().dot(toSub) > 0.78) {
          blackoutArmed = true;
          horrorDirector.onSubstituteSighted(now);
          setTimeout(() => {
            horrorDirector.triggerBlackoutVanish();
            saveStore.saveState(horrorDirector.getState());
          }, 2200);
        }
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

void bootstrap();
