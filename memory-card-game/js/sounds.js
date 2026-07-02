(() => {
class SoundManager {
  constructor(storage) {
    this.storage = storage;
    this.context = null;
    this.musicOscillator = null;
    this.musicGain = null;
  }

  ensureContext() {
    if (!this.context) {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.context.state === "suspended") this.context.resume();
  }

  play(type) {
    const { sounds, effectsVolume } = this.storage.settings;
    if (!sounds) return;
    this.ensureContext();
    const presets = {
      flip: [460, 0.045, "triangle"],
      match: [720, 0.13, "sine"],
      wrong: [160, 0.18, "sawtooth"],
      victory: [920, 0.45, "sine"],
      button: [320, 0.055, "square"]
    };
    const [frequency, duration, wave] = presets[type] || presets.button;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, effectsVolume), this.context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  toggleMusic(enabled) {
    if (!enabled || !this.storage.settings.sounds) {
      if (this.musicOscillator) this.musicOscillator.stop();
      this.musicOscillator = null;
      return;
    }
    this.ensureContext();
    if (this.musicOscillator) return;
    this.musicOscillator = this.context.createOscillator();
    this.musicGain = this.context.createGain();
    this.musicOscillator.type = "sine";
    this.musicOscillator.frequency.value = 96;
    this.musicGain.gain.value = this.storage.settings.musicVolume * 0.08;
    this.musicOscillator.connect(this.musicGain).connect(this.context.destination);
    this.musicOscillator.start();
  }
}

window.SoundManager = SoundManager;
})();
