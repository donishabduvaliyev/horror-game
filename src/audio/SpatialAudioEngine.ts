/** Web Audio API soundscape loading ElevenLabs MP3s when present, with crisp procedural synthesis fallbacks. */
import type { EventBus } from '../core/EventBus.ts';
import type { RoomId } from '../core/GameState.ts';

export class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private humGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private currentTension = 0;
  private lastRoomId: RoomId = 'apartment';
  private readonly bufferCache = new Map<string, AudioBuffer | null>();

  constructor(bus: EventBus) {
    bus.on('audio:cue', ({ cue }) => this.playCue(cue));
    bus.on('room:enter', ({ roomId }) => {
      this.lastRoomId = roomId;
      this.updateRoomAmbience(roomId);
    });
    bus.on('lighting:blackout', ({ durationMs }) => this.onBlackout(durationMs));
  }

  unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.startAmbienceBeds();
    }
    this.updateRoomAmbience(this.lastRoomId);
    this.setTension(this.currentTension);
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  setTension(tension: number): void {
    this.currentTension = tension;
    if (!this.ctx || !this.droneGain) return;
    const norm = tension < 30 ? 0 : Math.min(1, (tension - 30) / 70);
    this.droneGain.gain.setTargetAtTime(norm * 0.045, this.ctx.currentTime, 0.5);
  }

  private startAmbienceBeds(): void {
    if (!this.ctx) return;
    // 60Hz fluorescent ballast hum (kept subtle; silent in apartment)
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 60;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0;
    osc.connect(lp).connect(this.humGain).connect(this.ctx.destination);
    osc.start();

    // Soft filtered noise bed for evening rain on apartment/gate glass
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.35;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 0.7;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.035;
    noise.connect(bp).connect(this.rainGain).connect(this.ctx.destination);
    noise.start();

    // Sub-bass infrasound dread drone (silent in calm moments, swells cleanly with tension)
    const drone = this.ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 34;
    const droneLp = this.ctx.createBiquadFilter();
    droneLp.type = 'lowpass';
    droneLp.frequency.value = 75;
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0;
    drone.connect(droneLp).connect(this.droneGain).connect(this.ctx.destination);
    drone.start();
  }

  private updateRoomAmbience(roomId: RoomId): void {
    if (!this.ctx || !this.humGain || !this.rainGain) return;
    const t = this.ctx.currentTime;
    const isOutdoorOrApt = roomId === 'apartment' || roomId === 'gate_entrance';
    this.rainGain.gain.setTargetAtTime(isOutdoorOrApt ? (roomId === 'gate_entrance' ? 0.07 : 0.03) : 0.006, t, 0.3);
    this.humGain.gain.setTargetAtTime(isOutdoorOrApt ? 0 : 0.014, t, 0.3);
  }

  private onBlackout(durationMs: number): void {
    if (!this.ctx || !this.humGain) return;
    const t = this.ctx.currentTime;
    this.humGain.gain.setValueAtTime(0, t);
    this.humGain.gain.setValueAtTime(0.018, t + durationMs / 1000);
  }

  private async tryPlayFile(url: string, gainVal = 0.65): Promise<boolean> {
    if (!this.ctx) return false;
    let buf = this.bufferCache.get(url);
    if (buf === undefined) {
      try {
        const res = await fetch(url);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || contentType.includes('text/html')) {
          this.bufferCache.set(url, null);
          return false;
        }
        const arr = await res.arrayBuffer();
        buf = await this.ctx.decodeAudioData(arr);
        this.bufferCache.set(url, buf);
      } catch {
        this.bufferCache.set(url, null);
        return false;
      }
    }
    if (!buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = gainVal;
    src.connect(g).connect(this.ctx.destination);
    src.start();
    return true;
  }

  private playCue(
    cue:
      | 'pickup'
      | 'door'
      | 'shutter'
      | 'footstep'
      | 'pa_chime'
      | 'pa_voice'
      | 'chair_scrape'
      | 'chalk_scratch'
      | 'heartbeat'
      | 'stinger'
      | 'fluorescent_buzz'
      | 'distant_knock'
      | 'shoulder_grab'
      | 'substitute_rasp'
      | 'blackout'
      | 'drive_wipers',
  ): void {
    if (!this.ctx) return;

    const fileMap: Partial<Record<typeof cue, string>> = {
      shutter: '/assets/audio/sfx_dslr_shutter_flash.mp3',
      footstep: '/assets/audio/sfx_terrazzo_footstep.mp3',
      pa_chime: '/assets/audio/sfx_pa_three_tone_chime.mp3',
      pa_voice: '/assets/audio/pa_final_bell_call.mp3',
      chair_scrape: '/assets/audio/sfx_chair_scrape.mp3',
      blackout: '/assets/audio/sfx_blackout_breaker.mp3',
      drive_wipers: '/assets/audio/sfx_night_drive_wipers.mp3',
    };

    const fileUrl = fileMap[cue];
    if (fileUrl) {
      void this.tryPlayFile(fileUrl).then((played) => {
        if (!played) this.playSynthFallback(cue);
      });
      return;
    }
    this.playSynthFallback(cue);
  }

  private playSynthFallback(cue: string): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    if (cue === 'footstep') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115 + Math.random() * 18, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.06);
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
      return;
    }

    if (cue === 'shutter') {
      // Mechanical mirror slap + subtle flash capacitor whine
      const click = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      click.type = 'square';
      click.frequency.setValueAtTime(920, t);
      click.frequency.exponentialRampToValueAtTime(140, t + 0.045);
      cg.gain.setValueAtTime(0.12, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      click.connect(cg).connect(this.ctx.destination);
      click.start(t);
      click.stop(t + 0.055);

      const whine = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      whine.type = 'sine';
      whine.frequency.setValueAtTime(2200, t + 0.06);
      whine.frequency.exponentialRampToValueAtTime(6400, t + 0.9);
      wg.gain.setValueAtTime(0.001, t + 0.06);
      wg.gain.linearRampToValueAtTime(0.018, t + 0.2);
      wg.gain.exponentialRampToValueAtTime(0.0005, t + 0.95);
      whine.connect(wg).connect(this.ctx.destination);
      whine.start(t + 0.06);
      whine.stop(t + 1.0);
      return;
    }

    if (cue === 'pa_chime') {
      const notes = [523.25, 440.0, 349.23];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1100;
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = t + idx * 0.42;
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.11, start + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
        osc.connect(bp).connect(g).connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.7);
      });
      return;
    }

    if (cue === 'drive_wipers') {
      [0.35, 1.85].forEach((offset) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, t + offset);
        osc.frequency.linearRampToValueAtTime(240, t + offset + 0.18);
        osc.frequency.linearRampToValueAtTime(135, t + offset + 0.42);
        g.gain.setValueAtTime(0.001, t + offset);
        g.gain.linearRampToValueAtTime(0.045, t + offset + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.46);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.5);
      });
      return;
    }

    if (cue === 'chair_scrape') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.exponentialRampToValueAtTime(115, t + 0.42);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620, t);
      bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      osc.connect(bp).connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
      return;
    }

    if (cue === 'chalk_scratch') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const hp = this.ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2400, t);
      osc.frequency.linearRampToValueAtTime(1750, t + 0.25);
      hp.type = 'highpass';
      hp.frequency.value = 1600;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.032, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.34);
      osc.connect(hp).connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
      return;
    }

    if (cue === 'heartbeat') {
      [0, 0.22].forEach((offset, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 58 : 48, t + offset);
        osc.frequency.exponentialRampToValueAtTime(30, t + offset + 0.14);
        g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.10, t + offset);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.16);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.18);
      });
      return;
    }

    if (cue === 'stinger') {
      [73.42, 103.83].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const bp = this.ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(idx === 0 ? 480 : 920, t);
        bp.frequency.exponentialRampToValueAtTime(220, t + 0.85);
        bp.Q.value = 2.6;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.88);
        osc.connect(bp).connect(g).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.9);
      });
      return;
    }

    if (cue === 'fluorescent_buzz') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, t);
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 2.0;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(bp).connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
      return;
    }

    if (cue === 'distant_knock') {
      [0, 0.24, 0.50].forEach((offset) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(102, t + offset);
        osc.frequency.exponentialRampToValueAtTime(48, t + offset + 0.08);
        g.gain.setValueAtTime(0.055, t + offset);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.09);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.11);
      });
      return;
    }

    if (cue === 'shoulder_grab') {
      // Sudden physical shoulder thud + cloth-grip rush
      const thud = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(78, t);
      thud.frequency.exponentialRampToValueAtTime(34, t + 0.14);
      tg.gain.setValueAtTime(0.18, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      thud.connect(tg).connect(this.ctx.destination);
      thud.start(t);
      thud.stop(t + 0.18);

      const len = Math.floor(this.ctx.sampleRate * 0.35);
      const nbuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = nbuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const nsrc = this.ctx.createBufferSource();
      nsrc.buffer = nbuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(900, t);
      bp.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.09, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      nsrc.connect(bp).connect(ng).connect(this.ctx.destination);
      nsrc.start(t);
      return;
    }

    if (cue === 'substitute_rasp') {
      // Hollow-throat vocalization + sweeping formant breath + dissonant sting
      [88, 124].forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const bp = this.ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.linearRampToValueAtTime(freq * 0.86, t + 0.72);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(440, t);
        bp.frequency.linearRampToValueAtTime(1280, t + 0.25);
        bp.frequency.exponentialRampToValueAtTime(310, t + 0.78);
        bp.Q.value = 3.6;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.80);
        osc.connect(bp).connect(g).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.82);
      });

      const len = Math.floor(this.ctx.sampleRate * 0.75);
      const nbuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = nbuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const nsrc = this.ctx.createBufferSource();
      nsrc.buffer = nbuf;
      const rbp = this.ctx.createBiquadFilter();
      rbp.type = 'bandpass';
      rbp.frequency.setValueAtTime(750, t);
      rbp.frequency.linearRampToValueAtTime(1450, t + 0.3);
      rbp.Q.value = 2.4;
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.001, t);
      rg.gain.linearRampToValueAtTime(0.10, t + 0.06);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      nsrc.connect(rbp).connect(rg).connect(this.ctx.destination);
      nsrc.start(t);
      return;
    }

    if (cue === 'blackout' || cue === 'door' || cue === 'pickup') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(cue === 'pickup' ? 420 : 180, t);
      osc.frequency.exponentialRampToValueAtTime(cue === 'pickup' ? 680 : 52, t + 0.08);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }
}
