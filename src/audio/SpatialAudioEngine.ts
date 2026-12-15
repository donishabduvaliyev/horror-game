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
  chair_scrape: ['/assets/audio/sfx/chair_scrape', '/assets/audio/sfx_chair_scrape'],
  chalk_scratch: ['/assets/audio/sfx/chalk_scratch'],
  heartbeat: ['/assets/audio/sfx/heartbeat'],
  stinger: ['/assets/audio/sfx/stinger'],
  fluorescent_buzz: ['/assets/audio/sfx/fluorescent_buzz', '/assets/audio/sfx_fluorescent_hum_60hz'],
  distant_knock: ['/assets/audio/sfx/distant_knock'],
  shoulder_grab: ['/assets/audio/sfx/shoulder_grab'],
  substitute_rasp: ['/assets/audio/sfx/substitute_rasp'],
  blackout: ['/assets/audio/sfx/blackout', '/assets/audio/sfx_blackout_breaker'],
  drive_wipers: ['/assets/audio/sfx/drive_wipers', '/assets/audio/sfx_night_drive_wipers'],
  child_laugh: ['/assets/audio/sfx/child_laugh_01', '/assets/audio/sfx/child_laugh_02', '/assets/audio/sfx/child_laugh_03'],
  child_scream: ['/assets/audio/sfx/child_scream_01', '/assets/audio/sfx/child_scream_02'],
};

interface AmbienceBed {
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
}

export class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbBus: GainNode | null = null;
  private availableFiles: Set<string> | null = null;
  private indexPromise: Promise<Set<string>> | null = null;
  private readonly bufferCache = new Map<string, AudioBuffer | null>();

  private rainBed: AmbienceBed | null = null;
  private hallBed: AmbienceBed | null = null;
  private droneBed: AmbienceBed | null = null;
  private bedsStarted = false;

  private activeNarratorNodes: AudioBufferSourceNode[] = [];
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
    this.reverbNode.connect(this.reverbBus).connect(this.ctx.destination);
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
      source.connect(gain).connect(this.ctx.destination);
      source.start();
      return { source, gain };
    };

    const [rain, hall, drone] = await Promise.all([
      spawnBed(['/assets/audio/sfx/amb_rain_window', '/assets/audio/sfx_rain_apartment_window']),
      spawnBed(['/assets/audio/sfx/amb_school_hallway', '/assets/audio/sfx_fluorescent_hum_60hz']),
      spawnBed(['/assets/audio/sfx/amb_dread_drone']),
    ]);
    this.rainBed = rain;
    this.hallBed = hall;
    this.droneBed = drone;
    this.updateRoomAmbience(this.lastRoomId);
    this.setTension(this.currentTension);
  }

  private updateRoomAmbience(roomId: RoomId): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const isOutdoorOrApt = roomId === 'apartment' || roomId === 'gate_entrance';
    if (this.rainBed) {
      this.rainBed.gain.gain.setTargetAtTime(
        isOutdoorOrApt ? (roomId === 'gate_entrance' ? 0.32 : 0.16) : 0.04,
        t,
        0.35,
      );
    }
    if (this.hallBed) {
      this.hallBed.gain.gain.setTargetAtTime(isOutdoorOrApt ? 0 : 0.18, t, 0.35);
    }
  }

  private onBlackout(durationMs: number): void {
    if (!this.ctx || !this.hallBed) return;
    const t = this.ctx.currentTime;
    this.hallBed.gain.gain.setValueAtTime(0, t);
    this.hallBed.gain.gain.setValueAtTime(0.2, t + durationMs / 1000);
  }

  private stopActiveNarrator(): void {
    for (const src of this.activeNarratorNodes) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    }
    this.activeNarratorNodes = [];
  }

  private async playNarration(payload: NarrationPayload): Promise<void> {
    if (!this.ctx) return;
    await this.loadIndex();
    const matches = this.resolveAvailable([payload.audioUrl]);
    if (matches.length === 0) return;

    const buf = await this.decodeBuffer(matches[0]!);
    if (!buf || !this.ctx) return;

    this.stopActiveNarrator();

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
    head.connect(dryGain).connect(panner).connect(this.ctx.destination);

    if (this.reverbNode) {
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = stage === 1 ? 0.14 : stage === 2 ? 0.24 : 0.34;
      panner.connect(wetGain).connect(this.reverbNode);
    }

    mainSrc.start(t);
    this.activeNarratorNodes.push(mainSrc);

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
      echoPan.connect(this.ctx.destination);
      if (this.reverbNode) {
        const echoWet = this.ctx.createGain();
        echoWet.gain.value = 0.55;
        echoPan.connect(echoWet).connect(this.reverbNode);
      }
      echoSrc.start(t + 0.115);
      this.activeNarratorNodes.push(echoSrc);
    }
  }

  private async playCue(cue: AudioCue): Promise<void> {
    if (!this.ctx) return;
    await this.loadIndex();
    const candidates = this.resolveAvailable(CUE_BASE_PATHS[cue]);
    if (candidates.length === 0) return;

    const chosenUrl = candidates[Math.floor(Math.random() * candidates.length)]!;
    const buf = await this.decodeBuffer(chosenUrl);
    if (!buf || !this.ctx) return;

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

      src.connect(muffle).connect(g).connect(pan);
      pan.connect(this.ctx.destination);
      if (this.reverbNode) {
        const wet = this.ctx.createGain();
        wet.gain.value = 0.6;
        pan.connect(wet).connect(this.reverbNode);
      }
      src.start();
      return;
    }

    // Standard real SFX cues with subtle hallway reverb
    const g = this.ctx.createGain();
    g.gain.value = cue === 'footstep' ? 0.42 : cue === 'substitute_rasp' ? 0.82 : 0.65;
    src.connect(g).connect(this.ctx.destination);
    if (this.reverbNode && cue !== 'pickup' && cue !== 'shutter' && cue !== 'drive_wipers') {
      const wet = this.ctx.createGain();
      wet.gain.value = cue === 'pa_voice' || cue === 'pa_chime' || cue === 'distant_knock' ? 0.42 : 0.22;
      g.connect(wet).connect(this.reverbNode);
    }
    src.start();
  }
}
