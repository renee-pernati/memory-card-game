(() => {
const KEY = "memoryArcade:v1";

const defaultState = {
  settings: {
    animations: true,
    sounds: true,
    darkMode: true,
    flipSpeed: 420,
    musicVolume: 0.18,
    effectsVolume: 0.55
  },
  stats: {
    highestScore: 0,
    fastestTime: null,
    leastMoves: null,
    gamesPlayed: 0,
    wins: 0,
    currentWinStreak: 0,
    longestWinStreak: 0,
    bestCombo: 0,
    themeBestScores: {},
    difficultyBestScores: {},
    achievements: {}
  }
};

function read() {
  try {
    return { ...structuredClone(defaultState), ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
  } catch {
    return structuredClone(defaultState);
  }
}

function write(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

class StorageManager {
  constructor() {
    this.state = read();
    this.state.settings = { ...defaultState.settings, ...this.state.settings };
    this.state.stats = { ...defaultState.stats, ...this.state.stats };
    write(this.state);
  }

  get settings() {
    return this.state.settings;
  }

  get stats() {
    return this.state.stats;
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    write(this.state);
  }

  recordGameStart() {
    this.state.stats.gamesPlayed += 1;
    write(this.state);
  }

  recordWin(result) {
    const stats = this.state.stats;
    stats.wins += 1;
    stats.currentWinStreak += 1;
    stats.longestWinStreak = Math.max(stats.longestWinStreak, stats.currentWinStreak);
    stats.highestScore = Math.max(stats.highestScore, result.score);
    stats.fastestTime = stats.fastestTime === null ? result.time : Math.min(stats.fastestTime, result.time);
    stats.leastMoves = stats.leastMoves === null ? result.moves : Math.min(stats.leastMoves, result.moves);
    stats.bestCombo = Math.max(stats.bestCombo, result.bestCombo);
    stats.themeBestScores[result.theme] = Math.max(stats.themeBestScores[result.theme] || 0, result.score);
    stats.difficultyBestScores[result.difficulty] = Math.max(stats.difficultyBestScores[result.difficulty] || 0, result.score);

    const earned = {
      firstWin: stats.wins >= 1,
      perfect: result.accuracy === 100,
      speedRunner: result.time <= result.parTime,
      flawlessStreak: stats.currentWinStreak >= 3,
      comboMaster: result.bestCombo >= 5,
      expert: result.difficulty === "extreme"
    };
    Object.entries(earned).forEach(([key, value]) => {
      if (value) stats.achievements[key] = true;
    });
    write(this.state);
  }

  resetStats() {
    this.state.stats = structuredClone(defaultState.stats);
    write(this.state);
  }
}

window.StorageManager = StorageManager;
})();
