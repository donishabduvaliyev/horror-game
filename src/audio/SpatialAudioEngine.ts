/**
 * Pure real-audio soundscape with zero procedural synth sound effects.
 * Plays user-supplied ElevenLabs MP3s & free CC0/Pixabay SFX resolved from `/assets/audio/available.json`
 * (preventing 404 console errors when files haven't been dropped in yet), routed through a live Web Audio horror DSP rack:
 * - Procedural hallway impulse-response ConvolverNode
 * - Act I 1994 tape bandpass -> Stage 3/4 skull-presence EQ
 * - Hellblade-style dual-voice pitch-shifted binaural whisper echo
 * - Behind-the-door distance muffling & stereo panning for children's laughs/screams
 */
import type { EventBus, GameEventMap } from '../core/EventBus.ts';
import type { RoomId } from '../core/GameState.ts';
import type { NarrationStage } from '../directors/NarrationDirector.ts';
import type { Language } from '../i18n/types.ts';

type AudioCue = GameEventMap['audio:cue']['cue'];
type NarrationPayload = GameEventMap['narration:play'];

const EXTS = ['.mp3', '.ogg', '.wav'] as const;

const CUE_BASE_PATHS: Record<AudioCue, readonly string[]> = {
  pickup: ['/assets/audio/sfx/pickup'],
  door: ['/assets/audio/sfx/door'],
  shutter: ['/assets/audio/sfx/shutter', '/assets/audio/sfx_dslr_shutter_flash'],
  footstep: ['/assets/audio/sfx/footstep', '/assets/audio/sfx_terrazzo_footstep'],
  pa_chime: ['/assets/audio/sfx/pa_chime', '/assets/audio/sfx_pa_three_tone_chime'],
  pa_voice: ['/assets/audio/sfx/pa_voice', '/assets/audio/pa_final_bell_call'],
  chair_scrape: ['/assets/audio/sfx/chair_scrape', '/assets/audio/sfx/chair_scrape_02', '/assets/audio/sfx_chair_scrape'],
  chalk_scratch: ['/assets/audio/sfx/chalk_scratch'],
  heartbeat: ['/assets/audio/sfx/heartbeat'],
  stinger: ['/assets/audio/sfx/stinger', '/assets/audio/sfx/stinger_02'],
  fluorescent_buzz: [
    '/assets/audio/sfx/fluorescent_buzz',
    '/assets/audio/sfx/fluorescent_buzz_02',
    '/assets/audio/sfx/fluorescent_buzz_03',
    '/assets/audio/sfx/fluorescent_buzz_04',
    '/assets/audio/sfx_fluorescent_hum_60hz',
  ],
  distant_knock: ['/assets/audio/sfx/distant_knock'],
  shoulder_grab: ['/assets/audio/sfx/shoulder_grab'],
  substitute_breath: ['/assets/audio/sfx/substitute_breath'],
  substitute_rasp: ['/assets/audio/sfx/substitute_rasp'],
  blackout: ['/assets/audio/sfx/blackout', '/assets/audio/sfx_blackout_breaker'],
  drive_wipers: ['/assets/audio/sfx/drive_wipers', '/assets/audio/sfx_night_drive_wipers', '/assets/audio/sfx/amb_rain_window'],
  child_laugh: [
    '/assets/audio/sfx/child_laugh_01',
    '/assets/audio/sfx/child_laugh_02',
    '/assets/audio/sfx/child_laugh_03',
    '/assets/audio/sfx/child_laugh_04',
  ],
  child_scream: ['/assets/audio/sfx/child_scream_01', '/assets/audio/sfx/child_scream_02'],
};

interface AmbienceBed {
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
}

export class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterBus: GainNode | null = null;
  private narrationBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbBus: GainNode | null = null;
  private narrationReverbNode: ConvolverNode | null = null;
  private narrationReverbBus: GainNode | null = null;
  private availableFiles: Set<string> | null = null;
  private indexPromise: Promise<Set<string>> | null = null;
  private readonly bufferCache = new Map<string, AudioBuffer | null>();

  private masterVolume = 0.9;
  private narrationVolume = 1.0;
  private sfxVolume = 0.9;
  private currentLang: Language = 'en';

  private rainBed: AmbienceBed | null = null;
  private hallBed: AmbienceBed | null = null;
  private humBed: AmbienceBed | null = null;
  private deepHallBed: AmbienceBed | null = null;
  private droneBed: AmbienceBed | null = null;
  private bedsStarted = false;

  private activeNarratorNodes: AudioBufferSourceNode[] = [];
  private activeNarratorGains: GainNode[] = [];
  private narrationToken = 0;
  private readonly activeCueUntil = new Map<AudioCue, number>();
  private currentTension = 0;
  private lastRoomId: RoomId = 'apartment';

  constructor(bus: EventBus) {
    bus.on('audio:cue', ({ cue }) => void this.playCue(cue));
    bus.on('narration:play', (payload) => void this.playNarration(payload));
    bus.on('room:enter', ({ roomId }) => {
      this.lastRoomId = roomId;
      this.updateRoomAmbience(roomId);
    });
    bus.on('lighting:blackout', ({ durationMs }) => this.onBlackout(durationMs));
  }

  setVolumes(vols: { master: number; narration: number; sfx: number }): void {
    this.masterVolume = Math.max(0, Math.min(1, vols.master));
    this.narrationVolume = Math.max(0, Math.min(1, vols.narration));
    this.sfxVolume = Math.max(0, Math.min(1, vols.sfx));
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.masterBus?.gain.setTargetAtTime(this.masterVolume, t, 0.05);
    this.narrationBus?.gain.setTargetAtTime(this.narrationVolume, t, 0.05);
    this.sfxBus?.gain.setTargetAtTime(this.sfxVolume, t, 0.05);
  }

  setLanguage(lang: Language): void {
    if (this.currentLang === lang) return;
    this.currentLang = lang;
    this.stopActiveNarrator();
  }

  unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.initReverbBus();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    void this.loadIndex().then(() => {
      if (!this.bedsStarted) {
        this.bedsStarted = true;
        void this.startAvailableBeds();
      } else {
        this.updateRoomAmbience(this.lastRoomId);
        this.setTension(this.currentTension);
      }
    });
  }

  setTension(tension: number): void {
    this.currentTension = tension;
    if (!this.ctx || !this.droneBed) return;
    const norm = tension < 30 ? 0 : Math.min(1, (tension - 30) / 70);
    this.droneBed.gain.gain.setTargetAtTime(norm * 0.24, this.ctx.currentTime, 0.5);
  }

  private async loadIndex(): Promise<Set<string>> {
    if (this.availableFiles) return this.availableFiles;
    if (!this.indexPromise) {
      this.indexPromise = fetch('/assets/audio/available.json')
        .then(async (res) => {
          if (!res.ok) return new Set<string>();
          const data = (await res.json()) as { files?: unknown };
          const list = Array.isArray(data.files)
            ? data.files.filter((x): x is string => typeof x === 'string')
            : [];
          return new Set(list);
        })
        .catch(() => new Set<string>())
        .then((set) => {
          this.availableFiles = set;
          return set;
        });
    }
    return this.indexPromise;
  }

  private resolveAvailable(basePaths: readonly string[]): string[] {
    if (!this.availableFiles || this.availableFiles.size === 0) return [];
    const found: string[] = [];
    for (const base of basePaths) {
      if (this.availableFiles.has(base)) {
        found.push(base);
        continue;
      }
      for (const ext of EXTS) {
        const cand = `${base}${ext}`;
        if (this.availableFiles.has(cand)) {
          found.push(cand);
          break;
        }
      }
    }
    return found;
  }

  private initReverbBus(): void {
    if (!this.ctx) return;
    this.masterBus = this.ctx.createGain();
    this.masterBus.gain.value = this.masterVolume;
    this.masterBus.connect(this.ctx.destination);

    this.narrationBus = this.ctx.createGain();
    this.narrationBus.gain.value = this.narrationVolume;
    this.narrationBus.connect(this.masterBus);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.sfxVolume;
    this.sfxBus.connect(this.masterBus);

    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * 1.9);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.7);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
    }
    this.reverbNode = this.ctx.createConvolver();
    this.reverbNode.buffer = impulse;
    this.reverbBus = this.ctx.createGain();
    this.reverbBus.gain.value = 0.72;
    this.reverbNode.connect(this.reverbBus).connect(this.sfxBus);

    this.narrationReverbNode = this.ctx.createConvolver();
    this.narrationReverbNode.buffer = impulse;
    this.narrationReverbBus = this.ctx.createGain();
    this.narrationReverbBus.gain.value = 0.72;
    this.narrationReverbNode.connect(this.narrationReverbBus).connect(this.narrationBus);
  }

  private async decodeBuffer(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    const cached = this.bufferCache.get(url);
    if (cached !== undefined) return cached;
    try {
      const res = await fetch(url);
      if (!res.ok) {
        this.bufferCache.set(url, null);
        return null;
      }
      const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
      this.bufferCache.set(url, buf);
      return buf;
    } catch {
      this.bufferCache.set(url, null);
      return null;
    }
  }

  private async startAvailableBeds(): Promise<void> {
    await this.loadIndex();
    if (!this.ctx) return;
    const spawnBed = async (bases: readonly string[]): Promise<AmbienceBed | null> => {
      const matches = this.resolveAvailable(bases);
      if (matches.length === 0) return null;
      const buf = await this.decodeBuffer(matches[0]!);
      if (!buf || !this.ctx) return null;
      const source = this.ctx.createBufferSource();
      source.buffer = buf;
      source.loop = true;
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      source.connect(gain).connect(this.sfxBus ?? this.ctx.destination);
      source.start();
      return { source, gain };
    };

    const [rain, hall, hum, deepHall, drone] = await Promise.all([
      spawnBed(['/assets/audio/sfx/amb_rain_window', '/assets/audio/sfx_rain_apartment_window']),
      spawnBed(['/assets/audio/sfx/amb_school_hallway']),
      spawnBed(['/assets/audio/sfx/amb_fluorescent_hum', '/assets/audio/sfx_fluorescent_hum_60hz']),
      spawnBed(['/assets/audio/sfx/amb_school_deep']),
      spawnBed(['/assets/audio/sfx/amb_dread_drone']),
    ]);
    this.rainBed = rain;
    this.hallBed = hall;
    this.humBed = hum;
    this.deepHallBed = deepHall;
    this.droneBed = drone;
    this.updateRoomAmbience(this.lastRoomId);
    this.setTension(this.currentTension);
  }

  private updateRoomAmbience(roomId: RoomId): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const isOutdoorOrApt = roomId === 'apartment' || roomId === 'gate_entrance';
    const isDeepZone =
      roomId === 'infinite_corridor' ||
      roomId === 'infinite_classroom' ||
      roomId === 'attendance_hall' ||
      roomId === 'classroom_205' ||
      roomId === 'classroom_206' ||
      roomId === 'archive_door';

    if (this.rainBed) {
      this.rainBed.gain.gain.setTargetAtTime(
        isOutdoorOrApt ? (roomId === 'gate_entrance' ? 0.30 : 0.15) : 0.03,
        t,
        0.35,
      );
    }
    if (this.hallBed) {
      this.hallBed.gain.gain.setTargetAtTime(isOutdoorOrApt ? 0 : 0.16, t, 0.35);
    }
    if (this.humBed) {
      this.humBed.gain.gain.setTargetAtTime(isOutdoorOrApt ? 0 : 0.075, t, 0.35);
    }
    if (this.deepHallBed) {
      this.deepHallBed.gain.gain.setTargetAtTime(!isOutdoorOrApt && isDeepZone ? 0.19 : 0, t, 0.45);
    }
  }

  private onBlackout(durationMs: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const durSec = durationMs / 1000;
    for (const [bed, target] of [
      [this.hallBed, 0.16],
      [this.humBed, 0.075],
    ] as const) {
      if (!bed) continue;
      bed.gain.gain.setValueAtTime(0, t);
      bed.gain.gain.setValueAtTime(target, t + durSec);
    }
  }

  private stopActiveNarrator(): void {
    this.narrationToken += 1;
    const now = this.ctx?.currentTime ?? 0;
    for (const g of this.activeNarratorGains) {
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, 0.015);
      } catch {
        // ignore disconnected gain
      }
    }
    this.activeNarratorGains = [];

    for (const src of this.activeNarratorNodes) {
      try {
        src.stop(now + 0.065);
      } catch {
        // already stopped
      }
    }
    this.activeNarratorNodes = [];
  }

  private async playNarration(payload: NarrationPayload): Promise<void> {
    if (!this.ctx) return;
    // Invalidate any in-flight narration decode immediately so 2 voices can never overlap
    this.stopActiveNarrator();
    const token = this.narrationToken;

    await this.loadIndex();
    if (token !== this.narrationToken) return;

    const matches = this.resolveAvailable([payload.audioUrl]);
    if (matches.length === 0) return;

    const buf = await this.decodeBuffer(matches[0]!);
    if (!buf || !this.ctx || token !== this.narrationToken) return;

    const t = this.ctx.currentTime;
    const stage: NarrationStage = payload.stage;
    const pan = Math.max(-0.95, Math.min(0.95, payload.binauralPan ?? 0));

    // Primary voice routed through stage-specific EQ & spatial panner
    const mainSrc = this.ctx.createBufferSource();
    mainSrc.buffer = buf;

    let head: AudioNode = mainSrc;
    if (stage === 1) {
      // Warm 1994 clinical documentary tape coloration
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 175;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4300;
      head.connect(hp).connect(lp);
      head = lp;
    } else if (stage === 2) {
      // Deeper proximity warmth + slight unsettling downward shift
      mainSrc.playbackRate.value = 0.96;
      const ls = this.ctx.createBiquadFilter();
      ls.type = 'lowshelf';
      ls.frequency.value = 180;
      ls.gain.value = 3.8;
      head.connect(ls);
      head = ls;
    } else {
      // Stage 3-4: Uncanny hyper-intimate skull presence
      mainSrc.playbackRate.value = stage === 4 ? 0.94 : 0.96;
      const pk = this.ctx.createBiquadFilter();
      pk.type = 'peaking';
      pk.frequency.value = 2850;
      pk.Q.value = 1.2;
      pk.gain.value = 4.2;
      head.connect(pk);
      head = pk;
    }

    const dryGain = this.ctx.createGain();
    dryGain.gain.value = stage >= 3 ? 0.92 : 0.85;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;
    const narOut = this.narrationBus ?? this.ctx.destination;
    head.connect(dryGain).connect(panner).connect(narOut);

    if (this.narrationReverbNode) {
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = stage === 1 ? 0.14 : stage === 2 ? 0.24 : 0.34;
      panner.connect(wetGain).connect(this.narrationReverbNode);
      this.activeNarratorGains.push(wetGain);
    }

    mainSrc.start(t);
    this.activeNarratorNodes.push(mainSrc);
    this.activeNarratorGains.push(dryGain);

    // Hellblade-style dual-voice binaural shadow whisper in opposite ear (Stage 3-4)
    if (payload.dualVoiceEcho) {
      const echoSrc = this.ctx.createBufferSource();
      echoSrc.buffer = buf;
      echoSrc.playbackRate.value = 0.84;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1450;
      bp.Q.value = 0.85;

      const echoGain = this.ctx.createGain();
      echoGain.gain.value = 0.32;

      const echoPan = this.ctx.createStereoPanner();
      echoPan.pan.value = pan >= 0 ? -0.82 : 0.82;

      echoSrc.connect(bp).connect(echoGain).connect(echoPan);
      echoPan.connect(narOut);
      if (this.narrationReverbNode) {
        const echoWet = this.ctx.createGain();
        echoWet.gain.value = 0.55;
        echoPan.connect(echoWet).connect(this.narrationReverbNode);
        this.activeNarratorGains.push(echoWet);
      }
      echoSrc.start(t + 0.115);
      this.activeNarratorNodes.push(echoSrc);
      this.activeNarratorGains.push(echoGain);
    }
  }

  private async playCue(cue: AudioCue): Promise<void> {
    if (!this.ctx) return;
    const nowMs = performance.now();
    if (nowMs < (this.activeCueUntil.get(cue) ?? 0)) return;

    await this.loadIndex();
    const candidates = this.resolveAvailable(CUE_BASE_PATHS[cue]);
    if (candidates.length === 0) return;

    const chosenUrl = candidates[Math.floor(Math.random() * candidates.length)]!;
    const buf = await this.decodeBuffer(chosenUrl);
    if (!buf || !this.ctx) return;

    // Prevent long multi-second horror cues from stacking harshly over themselves
    if (
      cue === 'heartbeat' ||
      cue === 'fluorescent_buzz' ||
      cue === 'substitute_breath' ||
      cue === 'stinger' ||
      cue === 'pa_voice'
    ) {
      const capMs = cue === 'heartbeat' || cue === 'fluorescent_buzz' ? 4800 : 7500;
      this.activeCueUntil.set(cue, performance.now() + Math.min(buf.duration * 1000 * 0.9, capMs));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    // Behind-the-door distant echoes for children laughing/screaming
    if (cue === 'child_laugh' || cue === 'child_scream') {
      src.playbackRate.value = 0.85 + Math.random() * 0.09;
      const muffle = this.ctx.createBiquadFilter();
      muffle.type = 'lowpass';
      muffle.frequency.value = cue === 'child_scream' ? 1450 : 1050;

      const g = this.ctx.createGain();
      g.gain.value = cue === 'child_scream' ? 0.34 : 0.28;

      const side = Math.random() < 0.5 ? -1 : 1;
      const pan = this.ctx.createStereoPanner();
      pan.pan.value = side * (0.68 + Math.random() * 0.24);

      const sfxOut = this.sfxBus ?? this.ctx.destination;
      src.connect(muffle).connect(g).connect(pan);
      pan.connect(sfxOut);
      if (this.reverbNode) {
        const wet = this.ctx.createGain();
        wet.gain.value = 0.6;
        pan.connect(wet).connect(this.reverbNode);
      }
      src.start();
      return;
    }

    if (cue === 'footstep') {
      src.playbackRate.value = 0.93 + Math.random() * 0.14;
    }

    // Close-behind breath cue during the initial Shoulder-Grab slow turn
    if (cue === 'substitute_breath') {
      const g = this.ctx.createGain();
      g.gain.value = 0.46;
      const pan = this.ctx.createStereoPanner();
      pan.pan.value = -0.35;
      src.connect(g).connect(pan).connect(this.sfxBus ?? this.ctx.destination);
      if (this.reverbNode) {
        const wet = this.ctx.createGain();
        wet.gain.value = 0.28;
        pan.connect(wet).connect(this.reverbNode);
      }
      src.start();
      return;
    }

    // Standard real SFX cues with subtle hallway reverb & clean trim on drive transition
    const g = this.ctx.createGain();
    g.gain.value =
      cue === 'footstep'
        ? 0.4
        : cue === 'substitute_rasp'
          ? 0.85
          : cue === 'fluorescent_buzz'
            ? 0.34
            : cue === 'heartbeat'
              ? 0.5
              : 0.65;
    src.connect(g).connect(this.sfxBus ?? this.ctx.destination);
    if (this.reverbNode && cue !== 'pickup' && cue !== 'shutter' && cue !== 'drive_wipers') {
      const wet = this.ctx.createGain();
      wet.gain.value = cue === 'pa_voice' || cue === 'pa_chime' || cue === 'distant_knock' ? 0.42 : 0.22;
      g.connect(wet).connect(this.reverbNode);
    }
    const now = this.ctx.currentTime;
    src.start(now);
    if (cue === 'drive_wipers' && buf.duration > 3.5) {
      g.gain.setValueAtTime(0.45, now + 2.4);
      g.gain.linearRampToValueAtTime(0.001, now + 3.4);
      src.stop(now + 3.45);
    }
  }
}
