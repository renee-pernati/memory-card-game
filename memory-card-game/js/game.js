(() => {
const { StorageManager, SoundManager, UIManager } = window;
const { difficulties, themes, getTheme } = window.MemoryData;

class MemoryGame {
  constructor() {
    this.storage = new StorageManager();
    this.sounds = new SoundManager(this.storage);
    this.ui = new UIManager(this.storage, this.sounds);
    this.themeId = "space";
    this.difficultyId = "easy";
    this.cards = [];
    this.flipped = [];
    this.locked = false;
    this.timer = null;
    this.startedAt = null;
    this.elapsedBeforePause = 0;
    this.state = this.baseState();
    this.undoSnapshot = null;
    this.hasHint = true;
    this.hasPreview = true;
    this.hasUndo = true;
  }

  init() {
    this.ui.init(this);
    this.setTheme(this.themeId, false);
    this.newGame();
    window.addEventListener("keydown", (event) => this.handleKeyboard(event));
  }

  baseState() {
    return {
      time: 0,
      moves: 0,
      matches: 0,
      totalPairs: 0,
      accuracy: 100,
      score: 0,
      combo: 1,
      bestCombo: 1,
      stars: 3,
      paused: false,
      wrong: 0,
      attempts: 0
    };
  }

  setTheme(id, restart = true) {
    const theme = getTheme(id);
    if (this.storage.stats.wins < theme.unlock) return;
    this.themeId = id;
    this.ui.applyTheme(id);
    if (restart) this.newGame();
  }

  setDifficulty(id) {
    this.difficultyId = id;
    this.newGame();
  }

  randomTheme() {
    const available = themes.filter((theme) => this.storage.stats.wins >= theme.unlock);
    this.setTheme(available[Math.floor(Math.random() * available.length)].id);
  }

  dailyChallenge() {
    const seed = new Date().toISOString().slice(0, 10).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const available = themes.filter((theme) => this.storage.stats.wins >= theme.unlock);
    this.themeId = available[seed % available.length].id;
    this.difficultyId = ["easy", "medium", "hard"][seed % 3];
    document.getElementById("difficultySelect").value = this.difficultyId;
    document.getElementById("dailyLabel").textContent = `Daily challenge: ${new Date().toLocaleDateString()}`;
    this.ui.showScreen("play");
    this.newGame();
  }

  newGame() {
    this.stopTimer();
    this.state = this.baseState();
    this.flipped = [];
    this.locked = false;
    this.undoSnapshot = null;
    this.hasHint = true;
    this.hasPreview = true;
    this.hasUndo = true;
    const difficulty = difficulties[this.difficultyId];
    const theme = getTheme(this.themeId);
    const pairs = (difficulty.rows * difficulty.cols) / 2;
    const selected = theme.icons.slice(0, pairs);
    this.cards = this.shuffle([...selected, ...selected].map((icon, index) => ({
      id: `${icon}-${index}`,
      icon,
      value: icon,
      flipped: false,
      matched: false
    })));
    this.state.totalPairs = pairs;
    this.ui.applyTheme(this.themeId);
    this.ui.renderBoard(this.cards, difficulty.cols);
    this.ui.updateCards(this.cards);
    this.ui.updateHud(this.state);
    this.storage.recordGameStart();
    this.preview(true);
  }

  restart() {
    this.sounds.play("button");
    this.newGame();
  }

  startTimer() {
    if (this.timer || this.state.paused) return;
    this.startedAt = Date.now() - this.elapsedBeforePause * 1000;
    this.timer = setInterval(() => {
      this.state.time = Math.floor((Date.now() - this.startedAt) / 1000);
      this.updateDerived();
    }, 300);
  }

  stopTimer() {
    clearInterval(this.timer);
    this.timer = null;
  }

  togglePause() {
    this.sounds.play("button");
    this.state.paused = !this.state.paused;
    if (this.state.paused) {
      this.elapsedBeforePause = this.state.time;
      this.stopTimer();
      this.cards.forEach((card) => { if (!card.matched) card.flipped = false; });
    } else {
      this.startTimer();
    }
    this.ui.updateCards(this.cards);
    this.ui.updateHud(this.state);
  }

  flipCard(index) {
    if (this.locked || this.state.paused) return;
    const card = this.cards[index];
    if (!card || card.flipped || card.matched || this.flipped.length >= 2) return;
    this.startTimer();
    card.flipped = true;
    this.flipped.push(index);
    this.sounds.play("flip");
    this.ui.updateCards(this.cards);
    if (this.flipped.length === 2) this.resolveTurn();
  }

  resolveTurn() {
    this.locked = true;
    const [firstIndex, secondIndex] = this.flipped;
    const first = this.cards[firstIndex];
    const second = this.cards[secondIndex];
    this.state.moves += 1;
    this.state.attempts += 1;
    this.undoSnapshot = {
      firstIndex,
      secondIndex,
      firstMatched: first.matched,
      secondMatched: second.matched,
      state: structuredClone(this.state)
    };

    if (first.value === second.value) {
      setTimeout(() => {
        first.matched = true;
        second.matched = true;
        this.state.matches += 1;
        this.state.score += 120 * this.state.combo + Math.max(0, 35 - this.state.time);
        this.state.combo += 1;
        this.state.bestCombo = Math.max(this.state.bestCombo, this.state.combo);
        this.flipped = [];
        this.locked = false;
        this.sounds.play("match");
        this.updateDerived();
        this.ui.updateCards(this.cards);
        if (this.state.matches === this.state.totalPairs) this.victory();
      }, 260);
    } else {
      this.state.wrong += 1;
      this.state.combo = 1;
      this.ui.markWrong([firstIndex, secondIndex]);
      this.sounds.play("wrong");
      setTimeout(() => {
        first.flipped = false;
        second.flipped = false;
        this.flipped = [];
        this.locked = false;
        this.updateDerived();
        this.ui.updateCards(this.cards);
      }, 820);
    }
  }

  updateDerived() {
    const accuracy = this.state.attempts === 0 ? 100 : Math.round(((this.state.attempts - this.state.wrong) / this.state.attempts) * 100);
    const difficulty = difficulties[this.difficultyId];
    const parMoves = this.state.totalPairs + Math.ceil(this.state.totalPairs * 0.35);
    const parTime = difficulty.rows * difficulty.cols * 3;
    this.state.accuracy = Math.max(0, accuracy);
    this.state.stars = Math.max(1, 3 - Number(this.state.moves > parMoves) - Number(this.state.time > parTime));
    this.ui.updateHud(this.state);
  }

  victory() {
    this.stopTimer();
    this.sounds.play("victory");
    const difficulty = difficulties[this.difficultyId];
    const result = {
      score: this.state.score + this.state.stars * 250,
      time: this.state.time,
      moves: this.state.moves,
      accuracy: this.state.accuracy,
      bestCombo: this.state.bestCombo,
      stars: this.state.stars,
      theme: this.themeId,
      themeName: getTheme(this.themeId).name,
      difficulty: this.difficultyId,
      parTime: difficulty.rows * difficulty.cols * 3
    };
    this.state.score = result.score;
    this.storage.recordWin(result);
    this.ui.updateHud(this.state);
    this.ui.showResult(result);
  }

  shuffleActiveCards() {
    if (this.locked) return;
    this.sounds.play("button");
    const unmatched = this.cards.filter((card) => !card.matched).map((card) => ({ ...card, flipped: false }));
    const shuffled = this.shuffle(unmatched);
    let pointer = 0;
    this.cards = this.cards.map((card) => card.matched ? card : shuffled[pointer++]);
    this.flipped = [];
    this.ui.renderBoard(this.cards, difficulties[this.difficultyId].cols);
    this.ui.updateCards(this.cards);
  }

  hint() {
    if (!this.hasHint || this.locked) return;
    this.hasHint = false;
    this.sounds.play("button");
    const groups = new Map();
    this.cards.forEach((card, index) => {
      if (!card.matched) groups.set(card.value, [...(groups.get(card.value) || []), index]);
    });
    const pair = [...groups.values()].find((indexes) => indexes.length >= 2);
    if (pair) this.ui.markHint(pair.slice(0, 2));
  }

  preview(auto = false) {
    if ((!this.hasPreview && !auto) || this.locked) return;
    this.hasPreview = false;
    this.locked = true;
    this.cards.forEach((card) => { if (!card.matched) card.flipped = true; });
    this.ui.updateCards(this.cards);
    setTimeout(() => {
      this.cards.forEach((card) => { if (!card.matched) card.flipped = false; });
      this.locked = false;
      this.ui.updateCards(this.cards);
    }, difficulties[this.difficultyId].preview * 1000);
  }

  undo() {
    if (!this.hasUndo || !this.undoSnapshot || this.locked) return;
    this.hasUndo = false;
    const { firstIndex, secondIndex, state } = this.undoSnapshot;
    this.cards[firstIndex].matched = false;
    this.cards[secondIndex].matched = false;
    this.cards[firstIndex].flipped = false;
    this.cards[secondIndex].flipped = false;
    this.state = state;
    this.flipped = [];
    this.sounds.play("button");
    this.updateDerived();
    this.ui.updateCards(this.cards);
  }

  handleKeyboard(event) {
    if (event.key.toLowerCase() === "p") this.togglePause();
    if (event.key.toLowerCase() === "n") this.newGame();
    if (event.key.toLowerCase() === "h") this.hint();
  }

  shuffle(items) {
    const list = [...items];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
}

new MemoryGame().init();
})();
