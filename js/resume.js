// Robot Run: drive the robot, visit every station, answer its question
const MAP = [
  "...............",
  ".1...#.....#.2.",
  ".###.#.###.#...",
  ".....#...#...#.",
  "..#....R...#...",
  ".#...#...#.....",
  "...#.###.#.###.",
  ".3.#..4..#...5.",
  "....#.....6#..."
];
const STATIONS = {
  1: { name: "School", icon: "🏫", q: "An AND gate outputs 1 when...", a: ["both inputs are 1", "one input is 1", "both inputs are 0"] },
  2: { name: "ADA", icon: "🎓", q: "What is the binary number 101 in decimal?", a: ["5", "3", "101"] },
  3: { name: "DIV Academy", icon: "🤖", q: "Which Python library is made for working with tables of data?", a: ["pandas", "turtle", "random"] },
  4: { name: "Data", icon: "📊", q: "Which SQL keyword filters rows?", a: ["WHERE", "ORDER BY", "SELECT"] },
  5: { name: "Robotics", icon: "⚙️", q: "Which sensor helped our EV3 robot see the taped line?", a: ["Color sensor", "Touch sensor", "Microphone"] },
  6: { name: "Deep Learning", icon: "🧠", q: "A neural network is built from layers of...", a: ["neurons", "tables", "pixels only"] }
};
const SIZE = 48;
const canvas = document.getElementById("game");
const g = canvas.getContext("2d");
const $ = id => document.getElementById(id);
let robot, bugs, found, score, lives, playing = false, asking = false, timer;

const wall = (x, y) => y < 0 || y >= MAP.length || x < 0 || x >= MAP[0].length || MAP[y][x] === "#";
const start = () => ({ x: 7, y: 4 });

function reset() {
  robot = start();
  bugs = [{ x: 0, y: 3 }, { x: 14, y: 5 }, { x: 8, y: 0 }];
  found = new Set(); score = 0; lives = 3; playing = true; asking = false;
  $("overlay").hidden = true;
  $("quiz").hidden = true;
  clearInterval(timer);
  timer = setInterval(moveBugs, 650);
  update("Drive to a station!");
}

function update(message) {
  $("score").textContent = score;
  $("lives").textContent = "❤".repeat(lives) || "0";
  $("count").textContent = `${found.size}/6`;
  if (message) $("message").textContent = message;
  draw();
}

function move(dx, dy) {
  if (!playing || asking || wall(robot.x + dx, robot.y + dy)) return;
  robot.x += dx; robot.y += dy;
  if (hit()) return;
  const id = MAP[robot.y][robot.x];
  if (STATIONS[id] && !found.has(id)) ask(id);
  update();
}

function moveBugs() {
  if (!playing || asking) return;
  bugs.forEach(b => {
    const options = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => !wall(b.x + x, b.y + y));
    const [x, y] = options[Math.floor(Math.random() * options.length)];
    b.x += x; b.y += y;
  });
  if (!hit()) draw();
}

function hit() {
  if (!bugs.some(b => b.x === robot.x && b.y === robot.y)) return false;
  lives--;
  score = Math.max(0, score - 20);
  robot = start();
  if (lives === 0) end(false); else update("A bug got you! Back to the start.");
  return true;
}

function ask(id) {
  const s = STATIONS[id];
  asking = true;
  $("quiz").hidden = false;
  setTimeout(() => $("quiz").scrollIntoView({ block: "nearest", behavior: "smooth" }));
  $("question").textContent = `${s.icon} ${s.name}: ${s.q}`;
  const answers = s.a.map((text, i) => ({ text, right: i === 0 })).sort(() => Math.random() - 0.5);
  $("answers").replaceChildren(...answers.map(answer => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn";
    button.textContent = answer.text;
    button.onclick = () => {
      if (!answer.right) {
        score = Math.max(0, score - 10);
        button.disabled = true;
        return update("Not quite, try again.");
      }
      found.add(id);
      score += 100;
      asking = false;
      $("quiz").hidden = true;
      unlock(id);
      if (found.size === 6) end(true); else update(`${s.name} unlocked! Read it below.`);
    };
    return button;
  }));
}

function unlock(id) {
  const card = document.querySelector(`[data-station="${id}"]`);
  card.hidden = false;
  $("resume").hidden = false;
}

function end(won) {
  playing = false;
  clearInterval(timer);
  $("overlay").hidden = false;
  $("overlayTitle").textContent = won ? "Resume unlocked! 🎉" : "Out of energy";
  $("overlayText").textContent = won ? `You visited every station. Final score: ${score + lives * 50}` : "The bugs won this round. Try again?";
  $("play").textContent = "Play again";
  update(won ? "You did it! My full resume is below." : "Game over.");
}

function box(x, y, w, h, color, r = 8) {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function draw() {
  g.fillStyle = "#0e0b1f";
  g.fillRect(0, 0, canvas.width, canvas.height);
  MAP.forEach((row, y) => [...row].forEach((cell, x) => {
    const px = x * SIZE, py = y * SIZE;
    box(px + 22, py + 22, 4, 4, "#3a3266", 2);
    if (cell === "#") box(px + 3, py + 3, 42, 42, "#4b3d8f");
    if (STATIONS[cell]) {
      const done = found.has(cell);
      box(px + 3, py + 3, 42, 42, done ? "#ffe6a7" : "#a99bff", 21);
      g.font = "24px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#000";
      g.fillText(done ? "✅" : STATIONS[cell].icon, px + 24, py + 25);
    }
  }));
  // robot with heart eyes, like our EV3
  const x = robot.x * SIZE, y = robot.y * SIZE;
  box(x + 3, y + 18, 8, 24, "#333", 4);
  box(x + 37, y + 18, 8, 24, "#333", 4);
  box(x + 9, y + 6, 30, 36, "#f3efff");
  box(x + 13, y + 10, 22, 14, "#9fc7b0", 3);
  g.font = "11px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#c7325f";
  g.fillText("♥ ♥", x + 24, y + 17);
  box(x + 20, y + 30, 8, 7, "#3ccf6e", 2);
  bugs.forEach(b => {
    const bx = b.x * SIZE + 24, by = b.y * SIZE + 24;
    g.strokeStyle = "#ff8fa3";
    g.lineWidth = 3;
    [-9, 0, 9].forEach(d => { g.beginPath(); g.moveTo(bx - 18, by + d); g.lineTo(bx + 18, by - d); g.stroke(); });
    box(bx - 11, by - 13, 22, 26, "#ff8fa3", 11);
    box(bx - 7, by - 8, 5, 5, "#1a0d14", 3);
    box(bx + 2, by - 8, 5, 5, "#1a0d14", 3);
  });
}

const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
addEventListener("keydown", e => {
  const dir = KEYS[e.key];
  if (!dir || !playing) return;
  e.preventDefault();
  move(...dir);
});
document.querySelectorAll("[data-key]").forEach(b => b.addEventListener("click", () => move(...KEYS[b.dataset.key])));
$("play").addEventListener("click", reset);
$("showAll").addEventListener("click", () => {
  Object.keys(STATIONS).forEach(unlock);
  $("resume").scrollIntoView({ behavior: "smooth" });
});

robot = start(); bugs = []; found = new Set(); score = 0; lives = 3;
update();
