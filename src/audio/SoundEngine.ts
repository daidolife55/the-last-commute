const AUDIO_SETTINGS_KEY = 'tlc_audio_v1';

interface AudioSettings {
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
}

interface TrackDef {
  tempo: number;
  leadType: OscillatorType;
  bassType: OscillatorType;
  lead: number[];
  bass: number[];
}

// MIDI-style note helper (0 = rest)
const N = {
  R: 0,
  C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59,
  C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
  C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81
};

// 10 original Thai-pentatonic & 16-bit action-RPG chiptune loops
const TRACKS: Record<string, TrackDef> = {
  title: {
    tempo: 132,
    leadType: 'square',
    bassType: 'triangle',
    lead: [N.G4, N.A4, N.C5, N.D5, N.E5, N.D5, N.C5, N.A4, N.G4, N.E4, N.G4, N.A4, N.C5, N.R, N.D5, N.R],
    bass: [N.C3, N.G3, N.A3, N.E3, N.F3, N.C3, N.G3, N.G3]
  },
  stage1: {
    // Cheerful Bang Khae morning market Thai-pentatonic bounce
    tempo: 144,
    leadType: 'square',
    bassType: 'triangle',
    lead: [N.C5, N.D5, N.E5, N.G5, N.E5, N.D5, N.C5, N.R, N.A4, N.C5, N.D5, N.E5, N.D5, N.C5, N.A4, N.G4],
    bass: [N.C3, N.G3, N.C3, N.G3, N.A3, N.E3, N.F3, N.G3]
  },
  stage2: {
    // Phetkasem Road motorbike rush
    tempo: 164,
    leadType: 'sawtooth',
    bassType: 'square',
    lead: [N.E5, N.E5, N.G5, N.E5, N.D5, N.C5, N.D5, N.E5, N.A4, N.C5, N.D5, N.G5, N.E5, N.R, N.D5, N.R],
    bass: [N.A3, N.A3, N.G3, N.G3, N.F3, N.F3, N.E3, N.G3]
  },
  stage3: {
    // Old Town tourist street & cheeky tuk-tuk rhythm
    tempo: 150,
    leadType: 'square',
    bassType: 'triangle',
    lead: [N.G4, N.C5, N.E5, N.G5, N.A5, N.G5, N.E5, N.C5, N.D5, N.E5, N.D5, N.C5, N.A4, N.G4, N.C5, N.R],
    bass: [N.C3, N.E3, N.G3, N.E3, N.F3, N.A3, N.G3, N.D3]
  },
  stage4: {
    // Yaowarat midnight neon synth-chiptune
    tempo: 148,
    leadType: 'sawtooth',
    bassType: 'triangle',
    lead: [N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.D5, N.C5, N.D5, N.F5, N.E5, N.D5, N.C5, N.A4, N.E4, N.R],
    bass: [N.A3, N.E3, N.A3, N.E3, N.D3, N.A3, N.E3, N.E3]
  },
  stage5: {
    // Silom park groove into neon funk
    tempo: 138,
    leadType: 'square',
    bassType: 'sawtooth',
    lead: [N.D5, N.F5, N.A5, N.G5, N.F5, N.D5, N.C5, N.A4, N.C5, N.D5, N.F5, N.G5, N.A5, N.R, N.G5, N.R],
    bass: [N.D3, N.A3, N.C3, N.G3, N.F3, N.C3, N.G3, N.A3]
  },
  stage6: {
    // Khlong Toei monsoon flood march
    tempo: 140,
    leadType: 'triangle',
    bassType: 'square',
    lead: [N.E4, N.G4, N.A4, N.C5, N.B4, N.A4, N.G4, N.E4, N.F4, N.A4, N.C5, N.E5, N.D5, N.C5, N.B4, N.R],
    bass: [N.E3, N.E3, N.A3, N.A3, N.F3, N.F3, N.G3, N.B3]
  },
  stage7: {
    // Sukhumvit corporate tower climb
    tempo: 156,
    leadType: 'sawtooth',
    bassType: 'square',
    lead: [N.C5, N.G4, N.C5, N.D5, N.E5, N.C5, N.G5, N.E5, N.F5, N.E5, N.D5, N.C5, N.B4, N.C5, N.D5, N.R],
    bass: [N.C3, N.C3, N.G3, N.G3, N.A3, N.A3, N.F3, N.G3]
  },
  boss: {
    // Intense Bangkok boss showdown
    tempo: 176,
    leadType: 'sawtooth',
    bassType: 'square',
    lead: [N.A4, N.A4, N.C5, N.A4, N.D5, N.A4, N.E5, N.F5, N.E5, N.D5, N.C5, N.B4, N.C5, N.A4, N.E5, N.R],
    bass: [N.A3, N.A3, N.F3, N.F3, N.D3, N.D3, N.E3, N.E3]
  },
  ending: {
    // Warm golden sunset freedom theme
    tempo: 116,
    leadType: 'triangle',
    bassType: 'triangle',
    lead: [N.C5, N.E5, N.G5, N.A5, N.G5, N.E5, N.D5, N.C5, N.F5, N.E5, N.D5, N.C5, N.D5, N.E5, N.C5, N.R],
    bass: [N.C3, N.G3, N.A3, N.E3, N.F3, N.C3, N.G3, N.C3]
  }
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings;
  private currentTrack = '';
  private stepIdx = 0;
  private timerId: number | null = null;

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): AudioSettings {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(AUDIO_SETTINGS_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AudioSettings>;
        return {
          bgmVolume: typeof parsed.bgmVolume === 'number' ? parsed.bgmVolume : 0.35,
          sfxVolume: typeof parsed.sfxVolume === 'number' ? parsed.sfxVolume : 0.55,
          muted: Boolean(parsed.muted)
        };
      }
    } catch {
      // ignore
    }
    return { bgmVolume: 0.35, sfxVolume: 0.55, muted: false };
  }

  private saveSettings(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // ignore
    }
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  setBgmVolume(v: number): void {
    this.settings.bgmVolume = Math.max(0, Math.min(1, v));
    this.saveSettings();
  }

  setSfxVolume(v: number): void {
    this.settings.sfxVolume = Math.max(0, Math.min(1, v));
    this.saveSettings();
  }

  toggleMute(): boolean {
    this.settings.muted = !this.settings.muted;
    this.saveSettings();
    return this.settings.muted;
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  playTrack(trackName: string): void {
    if (this.currentTrack === trackName && this.timerId !== null) return;
    this.stopTrack();
    const def = TRACKS[trackName] ?? TRACKS.stage1!;
    this.currentTrack = trackName;
    this.stepIdx = 0;

    const stepMs = Math.round((60 / def.tempo / 2) * 1000);
    if (typeof window !== 'undefined') {
      this.timerId = window.setInterval(() => {
        this.tickSequencer(def);
      }, stepMs);
    }
  }

  stopTrack(): void {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentTrack = '';
  }

  private tickSequencer(def: TrackDef): void {
    if (this.settings.muted || this.settings.bgmVolume <= 0.01) return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const leadNote = def.lead[this.stepIdx % def.lead.length] ?? 0;
    const bassNote =
      this.stepIdx % 2 === 0
        ? (def.bass[Math.floor(this.stepIdx / 2) % def.bass.length] ?? 0)
        : 0;

    const now = this.ctx.currentTime;
    const vol = this.settings.bgmVolume * 0.12;

    if (leadNote > 0) {
      this.scheduleTone(midiToFreq(leadNote), def.leadType, now, 0.14, vol);
    }
    if (bassNote > 0) {
      this.scheduleTone(midiToFreq(bassNote), def.bassType, now, 0.24, vol * 1.15);
    }

    this.stepIdx = (this.stepIdx + 1) % (def.lead.length * 2);
  }

  private scheduleTone(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    gainPeak: number,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playSfx(
    kind:
      | 'jump'
      | 'attack'
      | 'hit'
      | 'crit'
      | 'skill'
      | 'coin'
      | 'heal'
      | 'levelup'
      | 'quest'
      | 'save'
      | 'hurt'
      | 'talk'
      | 'shop'
  ): void {
    this.unlock();
    if (this.settings.muted || this.settings.sfxVolume <= 0.01) return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const v = this.settings.sfxVolume * 0.22;

    switch (kind) {
      case 'jump':
        this.scheduleTone(240, 'square', now, 0.11, v, 520);
        break;
      case 'attack':
        this.scheduleTone(320, 'triangle', now, 0.08, v, 130);
        break;
      case 'hit':
        this.scheduleTone(190, 'sawtooth', now, 0.09, v * 1.1, 80);
        break;
      case 'crit':
        this.scheduleTone(520, 'square', now, 0.07, v * 1.2, 880);
        this.scheduleTone(780, 'square', now + 0.06, 0.11, v * 1.2, 1040);
        break;
      case 'skill':
        this.scheduleTone(330, 'sawtooth', now, 0.18, v * 1.1, 660);
        break;
      case 'coin':
        this.scheduleTone(988, 'square', now, 0.06, v * 0.85);
        this.scheduleTone(1319, 'square', now + 0.06, 0.12, v * 0.85);
        break;
      case 'heal':
        this.scheduleTone(440, 'triangle', now, 0.08, v);
        this.scheduleTone(554, 'triangle', now + 0.07, 0.08, v);
        this.scheduleTone(659, 'triangle', now + 0.14, 0.14, v);
        break;
      case 'levelup':
      case 'quest':
        this.scheduleTone(523, 'square', now, 0.09, v);
        this.scheduleTone(659, 'square', now + 0.09, 0.09, v);
        this.scheduleTone(784, 'square', now + 0.18, 0.09, v);
        this.scheduleTone(1046, 'square', now + 0.27, 0.22, v);
        break;
      case 'save':
        this.scheduleTone(587, 'triangle', now, 0.11, v);
        this.scheduleTone(880, 'triangle', now + 0.1, 0.18, v);
        break;
      case 'hurt':
        this.scheduleTone(210, 'sawtooth', now, 0.16, v * 1.15, 75);
        break;
      case 'talk':
        this.scheduleTone(620, 'square', now, 0.035, v * 0.5, 680);
        break;
      case 'shop':
        this.scheduleTone(740, 'square', now, 0.06, v * 0.8);
        this.scheduleTone(988, 'square', now + 0.06, 0.1, v * 0.8);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
