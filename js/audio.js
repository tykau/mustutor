const AudioEngine = {
  ctx: null,

  getCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },

  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  },

  playNote(freq, startTime, duration) {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    const vol = 0.3;
    const attack = 0.04;
    const decay = 0.15;
    const sustain = 0.7;
    const release = 0.2;

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + attack);
    gain.gain.linearRampToValueAtTime(vol * sustain, startTime + attack + decay);
    gain.gain.setValueAtTime(vol * sustain, startTime + duration - release);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  },

  playInterval(rootMidi, semitones, mode = 'melodic', duration = 0.7) {
    const ctx = this.getCtx();
    const rootFreq = this.midiToFreq(rootMidi);
    const intFreq = this.midiToFreq(rootMidi + semitones);
    const now = ctx.currentTime;

    if (mode === 'harmonic') {
      this.playNote(rootFreq, now, duration * 1.2);
      this.playNote(intFreq, now, duration * 1.2);
    } else if (mode === 'descending') {
      this.playNote(intFreq, now, duration);
      this.playNote(rootFreq, now + duration + 0.15, duration);
    } else {
      this.playNote(rootFreq, now, duration);
      this.playNote(intFreq, now + duration + 0.15, duration);
    }
  }
};
