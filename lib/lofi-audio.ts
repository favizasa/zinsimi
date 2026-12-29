// Sintetizador ambiental Lo-Fi suave (sin archivos externos)
class LofiAmbientPlayer {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private playing = false;

  // Progresión cálida Lo-Fi: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ];

  public start() {
    if (this.playing || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.playing = true;
    this.playChord();
    this.timer = setInterval(() => {
      if (this.playing) this.playChord();
    }, 3400);
  }

  public stop() {
    this.playing = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private playChord() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = this.chords[this.step % this.chords.length];
    this.step += 1;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(440, now);

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.045, now + 0.8);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    filter.connect(masterGain);
    masterGain.connect(this.ctx.destination);

    chord.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      // Ligera desafinación cálida estilo cinta Lo-Fi
      osc.frequency.setValueAtTime(freq + (idx % 2 === 0 ? 0.4 : -0.4), now);
      osc.connect(filter);
      osc.start(now + idx * 0.06);
      osc.stop(now + 3.3);
    });
  }
}

export const lofiPlayer = new LofiAmbientPlayer();