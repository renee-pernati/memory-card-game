# Memory Arcade

A complete premium Memory Card Matching Game built with HTML5, CSS3, and vanilla ES6 JavaScript. It runs offline by opening `index.html` in a modern browser.

## Features

- Ten themes: Marvel Heroes, Space, Animals, Fruits, Emojis, Cars, Fantasy, Ocean, Halloween, and Christmas
- Four difficulties: Easy 4x4, Medium 6x4, Hard 6x6, Extreme 8x8
- Timer, moves, matches, accuracy, score, combo multiplier, and star rating
- Pause, resume, restart, new game, shuffle, hint, preview, and one-use undo
- LocalStorage leaderboard with high score, fastest time, least moves, games played, wins, streaks, theme bests, and difficulty bests
- Achievements including Perfect Game, Speed Runner, Combo Master, and Extreme Clear
- Daily Challenge and Random Theme modes
- Glassmorphism UI, responsive board, dark/light mode, CSS animations, confetti, and generated sound effects
- Keyboard support, visible focus styles, ARIA labels, screen-reader-friendly controls, and reduced-motion support

## Screenshots

Place screenshots in `assets/icons/` or your preferred documentation folder and reference them here.

## Installation

Download or clone the project folder and open:

```text
memory-card-game/index.html
```

No build step, server, framework, or backend is required.

## How To Play

1. Choose a theme and difficulty.
2. Flip two cards to find matching pairs.
3. Matched cards stay open and increase your score.
4. Missed pairs shake and flip back after a delay.
5. Clear the board to trigger the victory screen and save your records.

## Folder Structure

```text
memory-card-game/
├── index.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── game.js
│   ├── ui.js
│   ├── storage.js
│   ├── themes.js
│   └── sounds.js
├── assets/
│   ├── cards/
│   ├── sounds/
│   └── icons/
└── README.md
```

## Customization

- Add or edit themes in `js/themes.js`.
- Tune scoring, timing, and difficulty behavior in `js/game.js`.
- Adjust visual styling in `css/style.css`.
- Adjust animations in `css/animations.css`.
- Adjust breakpoints and mobile behavior in `css/responsive.css`.

## Browser Support

Supports current versions of Chrome, Edge, Firefox, and Safari. The game uses ES modules, CSS grid, LocalStorage, the Web Audio API, and the native dialog element.

## License

MIT License. You may use, modify, and distribute this project.
