/**
 * Web Audio API synthesizer for authentic JRPG melodies and sound effects.
 * Synthesizes Mitsuda/Kato-inspired atmospheric themes, battle battle-cries, and SFX.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private currentTrackTimer: number | null = null;
  private currentTrackName: string | null = null;
  private isMuted: boolean = false;
  private bgmVolume: number = 0.35;
  private sfxVolume: number = 0.5;
  private isInitialized: boolean = false;

  public init() {
    if (this.isInitialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.isMuted ? 0 : this.bgmVolume, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.isMuted ? 0 : this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);

      this.isInitialized = true;
    } catch {
      // AudioContext not allowed or not supported
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    this.setMute(this.isMuted);
    return this.isMuted;
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.bgmGain && this.sfxGain) {
      this.bgmGain.gain.setValueAtTime(muted ? 0 : this.bgmVolume, this.ctx.currentTime);
      this.sfxGain.gain.setValueAtTime(muted ? 0 : this.sfxVolume, this.ctx.currentTime);
    }
  }

  public getMute(): boolean {
    return this.isMuted;
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.bgmGain && !this.isMuted) {
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.sfxGain && !this.isMuted) {
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
  }

  public playSfx(type: 'click' | 'slash' | 'thrust' | 'magic' | 'heal' | 'buff' | 'af_activate' | 'af_hit' | 'victory' | 'levelup' | 'chest' | 'defeat' | 'switch' | 'encounter' | 'sparkle' | 'cat_meow' | 'sticker_peel' | 'sticker_stick') {
    this.init();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    gain.connect(this.sfxGain);
    osc.connect(gain);

    switch (type) {
      case 'sticker_peel': {
        // Soft tactile vinyl peel sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }

      case 'sticker_stick': {
        // Satisfying soft stamp / stick pop
        [650, 1100].forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const sOsc = this.ctx.createOscillator();
          const sGain = this.ctx.createGain();
          sGain.connect(this.sfxGain);
          sOsc.connect(sGain);
          sOsc.type = 'sine';
          sOsc.frequency.setValueAtTime(freq, now + i * 0.04);
          sGain.gain.setValueAtTime(0.28, now + i * 0.04);
          sGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.1);
          sOsc.start(now + i * 0.04);
          sOsc.stop(now + i * 0.04 + 0.1);
        });
        return;
      }

      case 'sparkle':
      case 'click':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;

      case 'cat_meow':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(900, now + 0.15);
        osc.frequency.linearRampToValueAtTime(700, now + 0.3);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;

      case 'encounter':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.2);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'slash': {
        // White noise burst + pitch glide
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }

      case 'thrust':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.linearRampToValueAtTime(120, now + 0.12);
        gain.gain.setValueAtTime(0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
        break;

      case 'magic': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      }

      case 'heal': {
        // Arpeggiated chime
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const chimeOsc = this.ctx.createOscillator();
          const chimeGain = this.ctx.createGain();
          chimeGain.connect(this.sfxGain);
          chimeOsc.connect(chimeGain);
          chimeOsc.type = 'triangle';
          chimeOsc.frequency.setValueAtTime(freq, now + i * 0.06);
          chimeGain.gain.setValueAtTime(0.3, now + i * 0.06);
          chimeGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.3);
          chimeOsc.start(now + i * 0.06);
          chimeOsc.stop(now + i * 0.06 + 0.3);
        });
        return;
      }

      case 'buff':
      case 'switch': {
        [440, 554.37, 659.25, 880].forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const bOsc = this.ctx.createOscillator();
          const bGain = this.ctx.createGain();
          bGain.connect(this.sfxGain);
          bOsc.connect(bGain);
          bOsc.type = 'sine';
          bOsc.frequency.setValueAtTime(freq, now + i * 0.05);
          bGain.gain.setValueAtTime(0.35, now + i * 0.05);
          bGain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.05 + 0.2);
          bOsc.start(now + i * 0.05);
          bOsc.stop(now + i * 0.05 + 0.2);
        });
        return;
      }

      case 'af_activate': {
        // Dramatic cosmic chime
        [329.63, 440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const afOsc = this.ctx.createOscillator();
          const afGain = this.ctx.createGain();
          afGain.connect(this.sfxGain);
          afOsc.connect(afGain);
          afOsc.type = 'sawtooth';
          afOsc.frequency.setValueAtTime(freq, now + i * 0.04);
          afGain.gain.setValueAtTime(0.3, now + i * 0.04);
          afGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.5);
          afOsc.start(now + i * 0.04);
          afOsc.stop(now + i * 0.04 + 0.5);
        });
        return;
      }

      case 'af_hit': {
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'victory': {
        // Classic JRPG fanfare: C, G, C, E, G, C(high)
        const notes = [261.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
        const times = [0, 0.12, 0.24, 0.36, 0.48, 0.65];
        const durations = [0.1, 0.1, 0.1, 0.1, 0.15, 0.8];
        notes.forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const vOsc = this.ctx.createOscillator();
          const vGain = this.ctx.createGain();
          vGain.connect(this.sfxGain);
          vOsc.connect(vGain);
          vOsc.type = 'triangle';
          vOsc.frequency.setValueAtTime(freq, now + times[i]);
          vGain.gain.setValueAtTime(0.4, now + times[i]);
          vGain.gain.exponentialRampToValueAtTime(0.001, now + times[i] + durations[i]);
          vOsc.start(now + times[i]);
          vOsc.stop(now + times[i] + durations[i]);
        });
        return;
      }

      case 'levelup': {
        const notes = [440, 554.37, 659.25, 880, 1108.73];
        notes.forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const lOsc = this.ctx.createOscillator();
          const lGain = this.ctx.createGain();
          lGain.connect(this.sfxGain);
          lOsc.connect(lGain);
          lOsc.type = 'sine';
          lOsc.frequency.setValueAtTime(freq, now + i * 0.08);
          lGain.gain.setValueAtTime(0.35, now + i * 0.08);
          lGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
          lOsc.start(now + i * 0.08);
          lOsc.stop(now + i * 0.08 + 0.3);
        });
        return;
      }

      case 'chest': {
        const notes = [330, 440, 550, 660, 880];
        notes.forEach((freq, i) => {
          if (!this.ctx || !this.sfxGain) return;
          const cOsc = this.ctx.createOscillator();
          const cGain = this.ctx.createGain();
          cGain.connect(this.sfxGain);
          cOsc.connect(cGain);
          cOsc.type = 'sine';
          cOsc.frequency.setValueAtTime(freq, now + i * 0.07);
          cGain.gain.setValueAtTime(0.3, now + i * 0.07);
          cGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.25);
          cOsc.start(now + i * 0.07);
          cOsc.stop(now + i * 0.07 + 0.25);
        });
        return;
      }

      case 'defeat': {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(55, now + 0.8);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        osc.start(now);
        osc.stop(now + 0.8);
        break;
      }
    }
  }

  public playBgm(track: 'town' | 'field' | 'battle' | 'boss' | 'rift' | 'af') {
    if (this.currentTrackName === track) return;
    this.stopBgm();
    this.currentTrackName = track;
    this.init();
    if (!this.ctx || !this.bgmGain) return;

    let step = 0;
    const bpm = track === 'battle' ? 136 : track === 'af' ? 148 : track === 'boss' ? 140 : track === 'town' ? 88 : 100;
    const intervalMs = (60 / bpm) * 250; // sixteenth notes

    // Melodic sequence tables for procedurally synthesized JRPG motifs
    const townBass = [220, 220, 261.63, 220, 196, 196, 220, 246.94];
    const townMelody = [440, 523.25, 659.25, 587.33, 523.25, 493.88, 440, 392, 440, 493.88, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25];
    
    const fieldBass = [130.81, 130.81, 164.81, 174.61, 196.00, 196.00, 174.61, 164.81];
    const fieldMelody = [329.63, 392.00, 440.00, 523.25, 493.88, 440.00, 392.00, 329.63, 293.66, 329.63, 392.00, 440.00, 587.33, 523.25, 493.88, 440.00];

    const battleBass = [110, 110, 130.81, 110, 146.83, 110, 164.81, 146.83];
    const battleMelody = [440, 440, 523.25, 587.33, 659.25, 587.33, 523.25, 440, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 493.88];

    const bossBass = [98, 98, 123.47, 98, 130.81, 98, 146.83, 130.81];
    const bossMelody = [392, 440, 493.88, 587.33, 523.25, 493.88, 440, 392, 587.33, 659.25, 783.99, 880, 987.77, 880, 783.99, 659.25];

    const riftChords = [261.63, 329.63, 392.00, 523.25, 311.13, 392.00, 466.16, 622.25];

    this.currentTrackTimer = window.setInterval(() => {
      if (!this.ctx || !this.bgmGain || this.isMuted) return;
      const now = this.ctx.currentTime;

      if (track === 'town') {
        if (step % 4 === 0) {
          const bassFreq = townBass[(step / 4) % townBass.length];
          this.playBgmNote(bassFreq * 0.5, 'triangle', 0.15, 0.4, now);
        }
        if (step % 2 === 0) {
          const melodyFreq = townMelody[(step / 2) % townMelody.length];
          this.playBgmNote(melodyFreq, 'sine', 0.12, 0.25, now);
        }
      } else if (track === 'field') {
        if (step % 4 === 0) {
          const bassFreq = fieldBass[(step / 4) % fieldBass.length];
          this.playBgmNote(bassFreq, 'triangle', 0.18, 0.4, now);
        }
        if (step % 2 === 0) {
          const melodyFreq = fieldMelody[(step / 2) % fieldMelody.length];
          this.playBgmNote(melodyFreq, 'sine', 0.14, 0.3, now);
        }
      } else if (track === 'battle') {
        // Fast bassline + energetic pulse
        const bassFreq = battleBass[step % battleBass.length];
        this.playBgmNote(bassFreq, 'sawtooth', 0.12, 0.18, now);
        
        if (step % 2 === 0) {
          const melodyFreq = battleMelody[(step / 2) % battleMelody.length];
          this.playBgmNote(melodyFreq, 'square', 0.10, 0.2, now);
        }
      } else if (track === 'boss' || track === 'af') {
        // High tempo rush
        const bassFreq = bossBass[step % bossBass.length];
        this.playBgmNote(bassFreq, 'sawtooth', 0.15, 0.15, now);
        const melodyFreq = bossMelody[(step % bossMelody.length)];
        this.playBgmNote(melodyFreq, 'square', 0.12, 0.18, now);
      } else if (track === 'rift') {
        if (step % 2 === 0) {
          const noteFreq = riftChords[(step / 2) % riftChords.length];
          this.playBgmNote(noteFreq, 'sine', 0.25, 0.6, now);
        }
      }

      step++;
    }, intervalMs);
  }

  private playBgmNote(freq: number, type: OscillatorType, gainVal: number, duration: number, time: number) {
    if (!this.ctx || !this.bgmGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      gain.connect(this.bgmGain);
      osc.connect(gain);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(gainVal, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      osc.start(time);
      osc.stop(time + duration);
    } catch {
      // Ignore audio glitch
    }
  }

  public playKeylonticHarmonic(freqHz: number, durationSeconds: number = 1.5) {
    this.init();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      
      // Main fundamental crystal tone
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      gain1.connect(this.sfxGain);
      osc1.connect(gain1);
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freqHz, now);
      gain1.gain.setValueAtTime(0.35, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);
      osc1.start(now);
      osc1.stop(now + durationSeconds);

      // Sub-harmonic overtone (octave + chime)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      gain2.connect(this.sfxGain);
      osc2.connect(gain2);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freqHz * 2, now);
      gain2.gain.setValueAtTime(0.12, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + (durationSeconds * 0.7));
      osc2.start(now);
      osc2.stop(now + (durationSeconds * 0.7));
    } catch {
      // Ignore
    }
  }

  public stopBgm() {
    if (this.currentTrackTimer !== null) {
      clearInterval(this.currentTrackTimer);
      this.currentTrackTimer = null;
    }
    this.currentTrackName = null;
  }
}

export const soundService = new SoundEngine();
