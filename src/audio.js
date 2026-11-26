// Unified Procedural Web Audio Synthesizer & Foley Crossfader (Zero Audio Assets)
(function (G) {
  'use strict';

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
      this.ambience = {};
      this.muted = false;
      this.running = false;
      this.lastStep = -1;
      this.bpm = 112;
      this.stepDur = 60 / this.bpm / 2; // eighth-note steps
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      // Master bus with gentle limiter & procedural hall reverb
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.72;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      // Shared white noise buffer for wind, rain, ocean, percussion
      const sr = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, sr * 2, sr);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      // Simple stereo impulse reverb
      const revLen = Math.floor(sr * 1.4);
      const revBuf = this.ctx.createBuffer(2, revLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = revBuf.getChannelData(ch);
        for (let i = 0; i < revLen; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revLen, 2.8) * 0.35;
        }
      }
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = revBuf;
      this.revGain = this.ctx.createGain();
      this.revGain.gain.value = 0.24;
      this.reverb.connect(this.revGain);
      this.revGain.connect(this.master);

      // Continuous ambience beds (storm rain/wind + coastal waves)
      this._initAmbience('storm', 680, 'bandpass', 1.2);
      this._initAmbience('waves', 320, 'lowpass', 0.7);
      this.running = true;
    }

    _initAmbience(name, freq, type, q) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filt = this.ctx.createBiquadFilter();
      filt.type = type;
      filt.frequency.value = freq;
      filt.Q.value = q;
      const g = this.ctx.createGain();
      g.gain.value = 0.0001;
      src.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      src.start();
      this.ambience[name] = { gain: g, filt };
    }

    setMuted(m) {
      this.muted = m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(m ? 0.0001 : 0.72, this.ctx.currentTime, 0.05);
      }
    }

    // Play a pitched synth note with timbre preset
    playNote(midi, dur, gainVal, timbre, when) {
      if (!this.ctx || gainVal < 0.004 || midi == null) return;
      const t = when || this.ctx.currentTime;
      const freq = midiToFreq(midi);
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();

      let attack = 0.012, decay = dur * 0.9, wet = false;
      if (timbre === 'marimba') {
        osc.type = 'triangle'; filt.type = 'lowpass'; filt.frequency.value = 2200; decay = Math.min(dur, 0.22);
      } else if (timbre === 'flute') {
        osc.type = 'sine'; filt.type = 'lowpass'; filt.frequency.value = 1800; attack = 0.05; wet = true;
      } else if (timbre === 'accordion') {
        osc.type = 'sawtooth'; filt.type = 'bandpass'; filt.frequency.value = 1100; filt.Q.value = 1.4; attack = 0.025;
      } else if (timbre === 'pluck') {
        osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.setValueAtTime(2400, t);
        filt.frequency.exponentialRampToValueAtTime(340, t + 0.18); decay = 0.24;
      } else if (timbre === 'storm') {
        osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.value = 460; attack = 0.08; wet = true;
      } else if (timbre === 'harp') {
        osc.type = 'triangle'; filt.type = 'lowpass'; filt.frequency.value = 2600; decay = 0.45; wet = true;
      } else if (timbre === 'folk') {
        osc.type = 'square'; filt.type = 'bandpass'; filt.frequency.value = 1350; filt.Q.value = 2.2; attack = 0.018;
      } else if (timbre === 'brass') {
        osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.value = 1400; attack = 0.06; wet = true;
      } else if (timbre === 'musicbox') {
        osc.type = 'sine'; filt.type = 'highpass'; filt.frequency.value = 300; decay = 0.55; wet = true;
      } else {
        // glockenspiel
        osc.type = 'sine'; filt.type = 'lowpass'; filt.frequency.value = 4200; decay = 0.6; wet = true;
      }

      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainVal, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.03, decay));

      osc.connect(filt);
      filt.connect(env);
      env.connect(this.master);
      if (wet && this.reverb) env.connect(this.reverb);

      osc.start(t);
      osc.stop(t + Math.max(attack + 0.05, decay + 0.05));
    }

    // Procedural percussion / foley hit
    playFoley(type, gainVal) {
      if (!this.ctx || gainVal < 0.005) return;
      const t = this.ctx.currentTime;
      if (type === 'tick' || type === 'tabla') {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(type === 'tabla' ? 240 : 180, t);
        osc.frequency.exponentialRampToValueAtTime(type === 'tabla' ? 110 : 65, t + 0.09);
        env.gain.setValueAtTime(gainVal, t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        osc.connect(env); env.connect(this.master);
        osc.start(t); osc.stop(t + 0.11);
      } else if (type === 'bell') {
        this.playNote(91, 0.35, gainVal * 0.7, 'glockenspiel', t);
        this.playNote(96, 0.25, gainVal * 0.45, 'glockenspiel', t + 0.06);
      } else if (type === 'thunder') {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass'; filt.frequency.value = 180;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(gainVal * 0.9, t + 0.06);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        src.connect(filt); filt.connect(env); env.connect(this.master);
        src.start(t); src.stop(t + 1.25);
      } else if (type === 'splash') {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass'; filt.frequency.value = 1400; filt.Q.value = 1.5;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(gainVal * 0.45, t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        src.connect(filt); filt.connect(env); env.connect(this.master);
        src.start(t); src.stop(t + 0.18);
      } else if (type === 'owl') {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(490, t);
        osc.frequency.exponentialRampToValueAtTime(380, t + 0.32);
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(gainVal * 0.5, t + 0.05);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
        osc.connect(env); env.connect(this.reverb);
        osc.start(t); osc.stop(t + 0.4);
      }
    }

    // Called every animation frame with current pelican worldX and time t
    update(worldX, t) {
      if (!this.ctx || !this.running || this.muted) return;

      // Compute smooth equal-power weights for active worlds around pelican
      const wx = G.C.wrapX(worldX);
      const pos = wx / G.C.WORLD_WIDTH; // 0..10
      const curIdx = Math.floor(pos) % G.C.NUM_WORLDS;
      const frac = pos - Math.floor(pos);

      const weights = new Float32Array(G.C.NUM_WORLDS);
      const blendZone = 0.16;
      if (frac < blendZone) {
        const u = (frac + blendZone) / (blendZone * 2); // 0.5..1
        weights[curIdx] = Math.sin(u * Math.PI * 0.5);
        weights[G.C.wrapIdx(curIdx - 1)] = Math.cos(u * Math.PI * 0.5);
      } else if (frac > 1 - blendZone) {
        const u = (frac - (1 - blendZone)) / (blendZone * 2); // 0..0.5
        weights[curIdx] = Math.cos(u * Math.PI * 0.5);
        weights[G.C.wrapIdx(curIdx + 1)] = Math.sin(u * Math.PI * 0.5);
      } else {
        weights[curIdx] = 1.0;
      }

      // Update continuous ambience beds
      const now = this.ctx.currentTime;
      if (this.ambience.storm) {
        this.ambience.storm.gain.gain.setTargetAtTime(weights[4] * 0.16 + 0.0001, now, 0.15);
      }
      if (this.ambience.waves) {
        this.ambience.waves.gain.gain.setTargetAtTime((weights[7] * 0.11 + weights[8] * 0.07) + 0.0001, now, 0.15);
      }

      // Step-based sequencer locked to t
      const step = Math.floor(t / this.stepDur);
      if (step === this.lastStep) return;
      this.lastStep = step;

      for (let i = 0; i < G.C.NUM_WORLDS; i++) {
        const w = weights[i];
        if (w < 0.03) continue;
        const world = G.WORLDS[i];
        if (!world || !world.music) continue;
        const m = world.music;
        const mNote = m.melody[step % m.melody.length];
        const bNote = m.bass[step % m.bass.length];
        if (mNote) this.playNote(mNote, this.stepDur * 1.4, 0.16 * w, m.timbre);
        if (bNote) this.playNote(bNote, this.stepDur * 1.9, 0.12 * w, m.bassTimbre || 'pluck');
        if (m.foley && m.foley[step % m.foley.length]) {
          this.playFoley(m.foley[step % m.foley.length], 0.18 * w);
        }
      }
    }
  }

  G.Sound = new SoundEngine();
})(window);
