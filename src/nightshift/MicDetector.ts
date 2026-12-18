/**
 * Opt-in local-only browser microphone RMS detector (doc 01 Section 9).
 * Default OFF; never requests permission on load; never records/uploads audio.
 */
import { clampMicThreshold } from './VisitorMemoryStore.ts';
import type { MicDetectorSnapshot } from './types.ts';

export class MicDetector {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private data: Uint8Array<ArrayBuffer> | null = null;

  private status: MicDetectorSnapshot['status'] = 'off';
  private threshold = 0.24;
  private level01 = 0;
  private aboveThresholdSec = 0;
  private cooldownSec = 0;
  private isSpiking = false;

  constructor(initialThreshold = 0.24) {
    this.threshold = clampMicThreshold(initialThreshold);
  }

  setThreshold(next: number): number {
    this.threshold = clampMicThreshold(next, this.threshold);
    return this.threshold;
  }

  getThreshold(): number {
    return this.threshold;
  }

  getStatus(): MicDetectorSnapshot['status'] {
    return this.status;
  }

  async enable(): Promise<MicDetectorSnapshot['status']> {
    if (this.status === 'active') return 'active';
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function' ||
      typeof window === 'undefined'
    ) {
      this.status = 'unsupported';
      return this.status;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      this.status = 'unsupported';
      return this.status;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.ctx = new AudioCtx();
      const source = this.ctx.createMediaStreamSource(this.stream);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      source.connect(this.analyser);
      this.data = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
      this.status = 'active';
      this.aboveThresholdSec = 0;
      this.cooldownSec = 0;
      return 'active';
    } catch {
      this.stop();
      this.status = 'denied';
      return 'denied';
    }
  }

  disable(): void {
    this.stop();
    this.status = 'off';
  }

  stop(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      this.stream = null;
    }
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
    this.analyser = null;
    this.data = null;
    this.level01 = 0;
    this.aboveThresholdSec = 0;
    this.cooldownSec = 0;
    this.isSpiking = false;
  }

  sample(dtRaw: number): MicDetectorSnapshot {
    const dt = Math.max(0, Math.min(0.1, dtRaw));
    this.isSpiking = false;

    if (this.status !== 'active' || !this.analyser || !this.data) {
      this.level01 *= 0.85;
      return {
        status: this.status,
        level01: this.level01,
        threshold: this.threshold,
        isSpiking: false,
      };
    }

    this.analyser.getByteTimeDomainData(this.data);
    let sumSq = 0;
    for (let i = 0; i < this.data.length; i++) {
      const sample = ((this.data[i] ?? 128) - 128) / 128;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / this.data.length);
    const instantLevel = Math.min(1, rms * 3.2);
    this.level01 = Math.max(instantLevel, this.level01 * 0.85);

    if (this.cooldownSec > 0) {
      this.cooldownSec = Math.max(0, this.cooldownSec - dt);
      this.aboveThresholdSec = 0;
    } else if (rms >= this.threshold) {
      this.aboveThresholdSec += dt;
      if (this.aboveThresholdSec >= 0.18) {
        this.isSpiking = true;
        this.cooldownSec = 1.0;
        this.aboveThresholdSec = 0;
      }
    } else {
      this.aboveThresholdSec = Math.max(0, this.aboveThresholdSec - dt * 2);
    }

    return {
      status: this.status,
      level01: this.level01,
      threshold: this.threshold,
      isSpiking: this.isSpiking,
    };
  }
}
