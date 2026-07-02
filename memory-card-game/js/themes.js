(() => {
const difficulties = {
  easy: { label: "Easy", rows: 4, cols: 4, preview: 5, unlock: 0 },
  medium: { label: "Medium", rows: 4, cols: 6, preview: 5, unlock: 1 },
  hard: { label: "Hard", rows: 6, cols: 6, preview: 5, unlock: 3 },
  extreme: { label: "Extreme", rows: 8, cols: 8, preview: 5, unlock: 5 }
};

const themes = [
  { id: "marvel", name: "Marvel Heroes", unlock: 0, colors: ["#e62429", "#151515", "#ffd166"], bg: "radial-gradient(circle at 20% 20%, #ff5151, transparent 30%), linear-gradient(135deg, #170406, #211f28 55%, #4f0709)", icons: ["🛡️", "🕷️", "⚡", "🧲", "💥", "🦾", "⭐", "🔥", "🧬", "👑", "🌀", "💫", "🗡️", "🧪", "🛸", "👁️", "🏹", "🦅", "🟢", "🔴", "🔵", "🟣", "🟡", "⚙️", "🧠", "🦸", "🦹", "🪐", "🌩️", "🧤", "🪄", "🧿"] },
  { id: "space", name: "Space", unlock: 0, colors: ["#7c3aed", "#06b6d4", "#f8fafc"], bg: "radial-gradient(circle at top, #5133ff, transparent 28%), linear-gradient(135deg, #020617, #172554 55%, #0f766e)", icons: ["🚀", "🪐", "🌙", "☄️", "🛰️", "👽", "🌌", "⭐", "🌠", "🔭", "🛸", "☀️", "🌎", "🧑‍🚀", "✨", "🌑", "🌕", "🌀", "💫", "🔵", "🟣", "🧊", "⚙️", "📡", "🌟", "🔴", "🟠", "🟡", "🟢", "🧭", "💎", "🧪"] },
  { id: "animals", name: "Animals", unlock: 0, colors: ["#22c55e", "#0f766e", "#fef3c7"], bg: "linear-gradient(135deg, #064e3b, #166534 50%, #ca8a04)", icons: ["🦊", "🐼", "🦁", "🐯", "🐵", "🐸", "🐨", "🐰", "🐺", "🐮", "🐷", "🐙", "🦋", "🐢", "🦜", "🦄", "🐝", "🦉", "🐳", "🦒", "🦓", "🐘", "🦔", "🐿️", "🦇", "🐬", "🦭", "🦚", "🐞", "🦂", "🦀", "🐧"] },
  { id: "fruits", name: "Fruits", unlock: 0, colors: ["#fb7185", "#facc15", "#22c55e"], bg: "linear-gradient(135deg, #881337, #be123c 45%, #65a30d)", icons: ["🍎", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍒", "🍑", "🥭", "🍍", "🥝", "🍐", "🥥", "🍈", "🍅", "🥑", "🥕", "🌽", "🥦", "🍄", "🥔", "🌶️", "🥬", "🧄", "🫒", "🍆", "🥒", "🥜", "🌰", "🍯"] },
  { id: "emojis", name: "Emojis", unlock: 0, colors: ["#f59e0b", "#ec4899", "#38bdf8"], bg: "linear-gradient(135deg, #7c2d12, #be185d 48%, #0369a1)", icons: ["😀", "😎", "🤩", "🥳", "😇", "😂", "😍", "😜", "🤖", "👻", "💎", "🎯", "🎲", "🎮", "🏆", "🎵", "🎨", "🎬", "📸", "💡", "🔔", "🎁", "🧩", "🪩", "✨", "💯", "✅", "🌈", "☕", "🍿", "🎧", "🕹️"] },
  { id: "cars", name: "Cars", unlock: 2, colors: ["#ef4444", "#111827", "#60a5fa"], bg: "linear-gradient(135deg, #111827, #991b1b 48%, #1d4ed8)", icons: ["🏎️", "🚗", "🚕", "🚙", "🚌", "🚓", "🚑", "🚒", "🚜", "🏍️", "🛵", "🚲", "🚚", "🚛", "🚐", "🚔", "🚘", "🚖", "🛞", "⛽", "🚦", "🛣️", "🏁", "🔧", "⚙️", "🧰", "🔋", "🧭", "💨", "🅿️", "🚧", "🛻"] },
  { id: "fantasy", name: "Fantasy", unlock: 3, colors: ["#a855f7", "#14b8a6", "#fde68a"], bg: "linear-gradient(135deg, #312e81, #6d28d9 50%, #0f766e)", icons: ["🧙", "🐉", "🦄", "🧚", "🗡️", "🛡️", "👑", "💎", "🔮", "🏰", "🪄", "🧝", "🧌", "🧜", "📜", "🕯️", "⚔️", "🧪", "🌙", "✨", "🦉", "🌲", "🗝️", "💫", "🕸️", "🪬", "🏹", "🪙", "🔥", "🌌", "👁️", "🧿"] },
  { id: "ocean", name: "Ocean", unlock: 4, colors: ["#06b6d4", "#2563eb", "#f0fdfa"], bg: "linear-gradient(135deg, #083344, #0369a1 50%, #0f766e)", icons: ["🌊", "🐠", "🐟", "🐬", "🐳", "🦈", "🐙", "🦑", "🦀", "🦞", "🐚", "🪸", "🦭", "⛵", "⚓", "🏝️", "💧", "🫧", "🐡", "🪼", "🧜", "🌴", "🥥", "🛟", "🚢", "🛶", "🏄", "🤿", "🐢", "🦆", "🪣", "🌅"] },
  { id: "halloween", name: "Halloween", unlock: 6, colors: ["#f97316", "#111827", "#a855f7"], bg: "linear-gradient(135deg, #111827, #7c2d12 46%, #581c87)", icons: ["🎃", "👻", "🦇", "🕷️", "🕸️", "🍬", "🧛", "🧟", "🧙", "🪦", "🌕", "🕯️", "⚰️", "🧪", "🐈", "🦉", "🍭", "🔮", "🗝️", "💀", "🧡", "🖤", "⚡", "🌙", "🪄", "🏚️", "🍫", "👁️", "🧤", "🎭", "🧣", "🔥"] },
  { id: "christmas", name: "Christmas", unlock: 8, colors: ["#dc2626", "#16a34a", "#fef3c7"], bg: "linear-gradient(135deg, #14532d, #b91c1c 52%, #facc15)", icons: ["🎁", "🎄", "⭐", "☃️", "❄️", "🔔", "🦌", "🧦", "🍪", "🥛", "🕯️", "🎅", "🤶", "🧣", "🧤", "🍭", "🌟", "🎀", "🛷", "🏠", "🔥", "🍫", "🥧", "🧸", "📯", "🪵", "✨", "🫎", "🍬", "❤️", "💚", "🤍"] }
];

function getTheme(id) {
  return themes.find((theme) => theme.id === id) || themes[0];
}

window.MemoryData = { difficulties, themes, getTheme };
})();
