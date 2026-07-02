(() => {
const { themes, getTheme } = window.MemoryData;

class UIManager {
  constructor(storage, sounds) {
    this.storage = storage;
    this.sounds = sounds;
    this.screens = document.querySelectorAll(".screen");
    this.board = document.getElementById("gameBoard");
    this.confetti = document.getElementById("confettiCanvas");
    this.ctx = this.confetti.getContext("2d");
    this.resizeConfetti();
    window.addEventListener("resize", () => this.resizeConfetti());
  }

  init(game) {
    this.game = game;
    this.populateThemes();
    this.bindNavigation();
    this.bindControls();
    this.applySettings();
    this.renderLeaderboard();
    this.renderHomeStats();
  }

  bindNavigation() {
    document.querySelectorAll(".nav-target").forEach((button) => {
      button.addEventListener("click", () => {
        const target = button.dataset.screen;
        if (target) this.showScreen(target);
      });
    });
  }

  bindControls() {
    const byId = (id) => document.getElementById(id);
    byId("newGameBtn").addEventListener("click", () => this.game.newGame());
    byId("restartBtn").addEventListener("click", () => this.game.restart());
    byId("pauseBtn").addEventListener("click", () => this.game.togglePause());
    byId("shuffleBtn").addEventListener("click", () => this.game.shuffleActiveCards());
    byId("hintBtn").addEventListener("click", () => this.game.hint());
    byId("previewBtn").addEventListener("click", () => this.game.preview());
    byId("undoBtn").addEventListener("click", () => this.game.undo());
    byId("dailyBtn").addEventListener("click", () => this.game.dailyChallenge());
    byId("randomThemeBtn").addEventListener("click", () => this.game.randomTheme());
    byId("playAgainBtn").addEventListener("click", () => {
      byId("resultDialog").close();
      this.game.newGame();
    });
    byId("closeDialogBtn").addEventListener("click", () => byId("resultDialog").close());
    byId("themeSelect").addEventListener("change", (event) => this.game.setTheme(event.target.value));
    byId("difficultySelect").addEventListener("change", (event) => this.game.setDifficulty(event.target.value));
    byId("modeBtn").addEventListener("click", () => this.updateSetting("darkMode", !this.storage.settings.darkMode));
    byId("muteBtn").addEventListener("click", () => this.updateSetting("sounds", !this.storage.settings.sounds));
    byId("resetStatsBtn").addEventListener("click", () => {
      if (confirm("Reset all local statistics and achievements?")) {
        this.storage.resetStats();
        this.renderLeaderboard();
        this.renderHomeStats();
      }
    });

    ["animations", "sounds", "dark"].forEach((name) => {
      const key = name === "dark" ? "darkMode" : name;
      byId(`${name}Toggle`).addEventListener("change", (event) => this.updateSetting(key, event.target.checked));
    });
    ["flipSpeed", "musicVolume", "effectsVolume"].forEach((key) => {
      byId(key).addEventListener("input", (event) => this.updateSetting(key, Number(event.target.value)));
    });
  }

  updateSetting(key, value) {
    this.storage.updateSettings({ [key]: value });
    this.sounds.play("button");
    this.applySettings();
  }

  showScreen(id) {
    this.screens.forEach((screen) => screen.classList.toggle("active", screen.id === id));
    document.querySelectorAll(".nav-target[data-screen]").forEach((button) => button.classList.toggle("active", button.dataset.screen === id));
    if (id === "scores") this.renderLeaderboard();
    this.sounds.play("button");
  }

  populateThemes() {
    const select = document.getElementById("themeSelect");
    const strip = document.getElementById("themeStrip");
    select.innerHTML = "";
    strip.innerHTML = "";
    const wins = this.storage.stats.wins;
    themes.forEach((theme) => {
      const locked = wins < theme.unlock;
      const option = new Option(`${theme.name}${locked ? ` - unlock at ${theme.unlock} wins` : ""}`, theme.id, false, false);
      option.disabled = locked;
      select.append(option);
      const button = document.createElement("button");
      button.className = "theme-chip";
      button.disabled = locked;
      button.type = "button";
      button.innerHTML = `<span>${theme.icons[0]}</span><small>${locked ? "Locked" : theme.name}</small>`;
      button.setAttribute("aria-label", locked ? `${theme.name} locked` : `Choose ${theme.name}`);
      button.addEventListener("click", () => this.game.setTheme(theme.id));
      strip.append(button);
    });
  }

  applyTheme(themeId) {
    const theme = getTheme(themeId);
    document.body.style.setProperty("--accent", theme.colors[0]);
    document.body.style.setProperty("--accent-2", theme.colors[1]);
    document.body.style.setProperty("--accent-3", theme.colors[2]);
    document.body.style.background = theme.bg;
    document.getElementById("themeSelect").value = theme.id;
    document.querySelectorAll(".theme-chip").forEach((button, index) => button.classList.toggle("active", themes[index].id === theme.id));
  }

  applySettings() {
    const settings = this.storage.settings;
    document.body.classList.toggle("light-mode", !settings.darkMode);
    document.body.classList.toggle("no-motion", !settings.animations);
    document.body.style.setProperty("--flip-speed", `${settings.flipSpeed}ms`);
    document.getElementById("animationsToggle").checked = settings.animations;
    document.getElementById("soundsToggle").checked = settings.sounds;
    document.getElementById("darkToggle").checked = settings.darkMode;
    document.getElementById("flipSpeed").value = settings.flipSpeed;
    document.getElementById("musicVolume").value = settings.musicVolume;
    document.getElementById("effectsVolume").value = settings.effectsVolume;
    document.getElementById("modeBtn").textContent = settings.darkMode ? "☾" : "☀";
    document.getElementById("muteBtn").textContent = settings.sounds ? "♪" : "×";
  }

  renderBoard(cards, cols) {
    this.board.style.setProperty("--cols", cols);
    this.board.innerHTML = cards.map((card, index) => `
      <button class="memory-card" data-index="${index}" role="gridcell" aria-label="Hidden card ${index + 1}">
        <span class="card-inner">
          <span class="card-face card-back">?</span>
          <span class="card-face card-front">${card.icon}</span>
        </span>
      </button>`).join("");
    this.board.querySelectorAll(".memory-card").forEach((card) => {
      card.addEventListener("click", () => this.game.flipCard(Number(card.dataset.index)));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          this.game.flipCard(Number(card.dataset.index));
        }
      });
    });
  }

  updateCards(cards) {
    cards.forEach((card, index) => {
      const el = this.board.querySelector(`[data-index="${index}"]`);
      if (!el) return;
      el.classList.toggle("flipped", card.flipped || card.matched);
      el.classList.toggle("matched", card.matched);
      el.disabled = card.matched;
      el.setAttribute("aria-label", card.matched || card.flipped ? `Revealed ${card.icon}` : `Hidden card ${index + 1}`);
    });
  }

  markWrong(indices) {
    indices.forEach((index) => {
      const el = this.board.querySelector(`[data-index="${index}"]`);
      el?.classList.add("shake");
      setTimeout(() => el?.classList.remove("shake"), 480);
    });
  }

  markHint(indices) {
    indices.forEach((index) => {
      const el = this.board.querySelector(`[data-index="${index}"]`);
      el?.classList.add("hinted");
      setTimeout(() => el?.classList.remove("hinted"), 1400);
    });
  }

  updateHud(state) {
    document.getElementById("timeText").textContent = this.formatTime(state.time);
    document.getElementById("movesText").textContent = state.moves;
    document.getElementById("matchesText").textContent = `${state.matches}/${state.totalPairs}`;
    document.getElementById("accuracyText").textContent = `${state.accuracy}%`;
    document.getElementById("scoreText").textContent = state.score;
    document.getElementById("comboText").textContent = `x${state.combo}`;
    document.getElementById("starsText").textContent = "★".repeat(state.stars) + "☆".repeat(3 - state.stars);
    document.getElementById("pauseBtn").textContent = state.paused ? "Resume" : "Pause";
  }

  showResult(result) {
    const dialog = document.getElementById("resultDialog");
    document.getElementById("resultTitle").textContent = `${result.stars} star ${result.themeName} victory`;
    document.getElementById("resultStats").innerHTML = `
      <span><strong>${result.score}</strong>Score</span>
      <span><strong>${this.formatTime(result.time)}</strong>Time</span>
      <span><strong>${result.moves}</strong>Moves</span>
      <span><strong>${result.accuracy}%</strong>Accuracy</span>`;
    dialog.showModal();
    this.confettiBurst();
    this.renderLeaderboard();
    this.renderHomeStats();
  }

  renderLeaderboard() {
    const stats = this.storage.stats;
    const empty = (value) => value === null || value === undefined ? "—" : value;
    document.getElementById("leaderboard").innerHTML = `
      <article class="score-card"><span>Highest Score</span><strong>${stats.highestScore}</strong></article>
      <article class="score-card"><span>Fastest Time</span><strong>${stats.fastestTime === null ? "—" : this.formatTime(stats.fastestTime)}</strong></article>
      <article class="score-card"><span>Least Moves</span><strong>${empty(stats.leastMoves)}</strong></article>
      <article class="score-card"><span>Games Played</span><strong>${stats.gamesPlayed}</strong></article>
      <article class="score-card"><span>Wins</span><strong>${stats.wins}</strong></article>
      <article class="score-card"><span>Win Streak</span><strong>${stats.currentWinStreak}</strong></article>
      <article class="score-card"><span>Longest Streak</span><strong>${stats.longestWinStreak}</strong></article>
      <article class="score-card"><span>Best Combo</span><strong>x${stats.bestCombo}</strong></article>`;
    const achievements = [
      ["firstWin", "First Win"], ["perfect", "Perfect Game"], ["speedRunner", "Speed Runner"],
      ["flawlessStreak", "Hot Streak"], ["comboMaster", "Combo Master"], ["expert", "Extreme Clear"]
    ];
    document.getElementById("achievements").innerHTML = achievements.map(([key, label]) => `
      <article class="achievement ${stats.achievements[key] ? "unlocked" : ""}">
        <strong>${stats.achievements[key] ? "✓" : "•"}</strong><span>${label}</span>
      </article>`).join("");
    this.populateThemes();
  }

  renderHomeStats() {
    const stats = this.storage.stats;
    document.getElementById("homeStats").innerHTML = `
      <article><strong>${stats.highestScore}</strong><span>Best Score</span></article>
      <article><strong>${stats.wins}</strong><span>Wins</span></article>
      <article><strong>${stats.longestWinStreak}</strong><span>Longest Streak</span></article>`;
  }

  resizeConfetti() {
    this.confetti.width = window.innerWidth * devicePixelRatio;
    this.confetti.height = window.innerHeight * devicePixelRatio;
    this.confetti.style.width = `${window.innerWidth}px`;
    this.confetti.style.height = `${window.innerHeight}px`;
    this.ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  confettiBurst() {
    if (!this.storage.settings.animations) return;
    const pieces = Array.from({ length: 150 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 120,
      vx: -3 + Math.random() * 6,
      vy: 3 + Math.random() * 5,
      size: 4 + Math.random() * 8,
      color: [getComputedStyle(document.body).getPropertyValue("--accent"), "#ffffff", "#ffd166", "#22c55e"][Math.floor(Math.random() * 4)],
      rot: Math.random() * Math.PI
    }));
    let frame = 0;
    const tick = () => {
      frame += 1;
      this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += 0.12;
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rot);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
        this.ctx.restore();
      });
      if (frame < 170) requestAnimationFrame(tick);
      else this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
    tick();
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }
}

window.UIManager = UIManager;
})();
