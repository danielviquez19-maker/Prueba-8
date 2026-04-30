const canvas = document.querySelector("#flavorGame");
const ctx = canvas.getContext("2d");

const startButton = document.querySelector("#startGame");
const startButtonSecondary = document.querySelector("#startGameSecondary");
const resetButton = document.querySelector("#resetGame");
const introLayer = document.querySelector("#gameIntro");
const resultLayer = document.querySelector("#gameResult");
const resultTitle = document.querySelector("#resultTitle");
const resultCopy = document.querySelector("#resultCopy");
const clueToast = document.querySelector("#clueToast");
const shareButton = document.querySelector("#shareScore");
const scoreValue = document.querySelector("#scoreValue");
const fruitValue = document.querySelector("#fruitValue");
const livesValue = document.querySelector("#livesValue");
const scoreCard = document.querySelector("#scoreCard");
const fruitCard = document.querySelector("#fruitCard");
const livesCard = document.querySelector("#livesCard");
const mysteryList = document.querySelector("#mysteryList");
const leadDialog = document.querySelector("#leadDialog");
const closeDialogButton = document.querySelector("#closeDialog");
const playAgainFromModal = document.querySelector("#playAgainFromModal");
const leadForm = document.querySelector("#leadForm");
const formStatus = document.querySelector("#formStatus");
const modalKicker = document.querySelector("#modalKicker");
const modalResult = document.querySelector("#modalResult");
const copyTheoryButton = document.querySelector("#copyTheory");
const theoryTextElement = document.querySelector("#theoryText");
const shareStatus = document.querySelector("#shareStatus");
const shareStatusBox = document.querySelector("#shareStatusBox");
const shareStatusKicker = document.querySelector("#shareStatusKicker");

const revealMode = new URLSearchParams(window.location.search).get("reveal") === "1";
const targetFruit = 12;
const startingLives = 3;
let leadDialogTriggeredByScroll = false;

const milestones = [
  {
    code: "Pista 01",
    reveal: "Té frío manzana",
    clue: "Algo conocido viene más fresco que nunca.",
    start: 0,
    threshold: 4,
    color: "#91d82c",
  },
  {
    code: "Pista 02",
    reveal: "Té blanco fresa",
    clue: "Una nota suave y frutal está por cambiar la rutina.",
    start: 4,
    threshold: 8,
    color: "#f247a9",
  },
  {
    code: "Pista 03",
    reveal: "Té verde maracuyá",
    clue: "Lo refrescante se pone tropical y muy a tu manera.",
    start: 8,
    threshold: 12,
    color: "#ffca2e",
  },
];

const fruitTypes = [
  { label: "limón", kind: "lemon", color: "#e4ef3f", stroke: "#658313" },
  { label: "frutas", kind: "mixed", color: "#ff7a00", stroke: "#953d00" },
  { label: "pitahaya", kind: "pitahaya", color: "#f247a9", stroke: "#8e155f" },
  { label: "frutos rojos", kind: "redberries", color: "#ec315d", stroke: "#8d1431" },
  { label: "hierbabuena", kind: "mint", color: "#00a950", stroke: "#044b28" },
  { label: "naranja mandarina", kind: "orange", color: "#ff9a1f", stroke: "#a54d00" },
  { label: "melocotón", kind: "peach", color: "#ffb56d", stroke: "#a85024" },
  { label: "kiwi", kind: "kiwi", color: "#8bd42b", stroke: "#3f711c" },
  { label: "arándano", kind: "blueberry", color: "#5f64d8", stroke: "#242a8f" },
];

const state = {
  running: false,
  ended: false,
  won: false,
  score: 0,
  fruits: 0,
  lives: startingLives,
  lastFrame: 0,
  spawnClock: 0,
  player: { x: 0.5, width: 0.23 },
  tokens: [],
  splashes: [],
  clueTimer: null,
};

const playerImage = new Image();
let playerImageReady = false;
playerImage.addEventListener("load", () => {
  playerImageReady = true;
  draw();
});
playerImage.src = "./assets/player-pichel.png";

function setStartButtonsLabel(label) {
  if (startButton) startButton.textContent = label;
  if (startButtonSecondary) startButtonSecondary.textContent = label;
}

function setResetButtonLabel(label) {
  if (resetButton) resetButton.textContent = label;
}

function hasGameStartedOnce() {
  return state.running || state.ended || state.score > 0 || state.fruits > 0 || state.lives < startingLives;
}

function setCopyFeedback(copied) {
  if (!shareStatus) return;

  shareStatus.textContent = copied
    ? "Texto copiado. Ahora completá tu teoría y pegalo en la red social donde querás participar."
    : "Copiá el texto, completá tu teoría y pegalo en la plataforma donde querás participar.";

  if (shareStatusKicker) {
    shareStatusKicker.textContent = copied ? "¡Listo!" : "Siguiente paso";
  }

  shareStatusBox?.classList.toggle("is-copied", copied);
  copyTheoryButton?.classList.toggle("is-copied", copied);
  if (copyTheoryButton) {
    copyTheoryButton.textContent = copied ? "Texto copiado" : "Copiar resultado y teoría";
  }
}

function setupPanel() {
  mysteryList.innerHTML = milestones
    .map(
      (milestone, index) => `
        <article class="mystery-item" data-mystery="${index}">
          <div class="mystery-top">
            <span class="mystery-title">${milestone.code}</span>
            <span class="mystery-percent">0%</span>
          </div>
          <div class="meter" aria-hidden="true">
            <span style="background:${milestone.color}"></span>
          </div>
          <p class="mystery-copy">Atrapá 4 frutas para desbloquear esta pista.</p>
        </article>
      `
    )
    .join("");
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.max(window.devicePixelRatio || 1, 1);
  canvas.width = Math.max(1, Math.round(rect.width * ratio));
  canvas.height = Math.max(1, Math.round(rect.height * ratio));
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}

function resetGame() {
  state.running = false;
  state.ended = false;
  state.won = false;
  state.score = 0;
  state.fruits = 0;
  state.lives = startingLives;
  state.lastFrame = 0;
  state.spawnClock = 0;
  state.tokens = [];
  state.splashes = [];
  if (state.clueTimer) window.clearTimeout(state.clueTimer);
  clueToast.classList.remove("is-visible");
  scoreValue.textContent = "0";
  fruitValue.textContent = "0";
  livesValue.textContent = String(startingLives);
  introLayer.classList.add("is-visible");
  resultLayer.classList.remove("is-visible");
  setStartButtonsLabel("Iniciar juego");
  setResetButtonLabel("Iniciar juego");
  shareButton.textContent = "Copiar resultado y teoría";
  setCopyFeedback(false);
  setupPanel();
  draw();
}

function startGame() {
  if (state.running) return;
  if (state.ended) resetGame();
  state.running = true;
  state.ended = false;
  introLayer.classList.remove("is-visible");
  resultLayer.classList.remove("is-visible");
  setStartButtonsLabel("Jugando...");
  setResetButtonLabel("Intentar de nuevo");
  state.lastFrame = performance.now();
  requestAnimationFrame(loop);
}

function endGame(won) {
  if (state.ended) return;
  state.running = false;
  state.ended = true;
  state.won = won;
  setStartButtonsLabel("Jugar de nuevo");
  setResetButtonLabel("Intentar de nuevo");
  resultTitle.textContent = won ? "Pistas completas" : "Se cayó el sabor";
  resultCopy.textContent = won
    ? "Desbloqueaste las 3 pistas. Si querés, seguí bajando para enterarte de lo nuevo que está por traer LIF."
    : "Te quedaste sin vidas. Podés intentarlo de nuevo o seguir bajando para conocer más de lo nuevo que está por traer LIF.";
  resultLayer.classList.add("is-visible");
  shouldTriggerLeadDialog();
}

function openLeadDialog() {
  modalKicker.textContent = state.fruits >= targetFruit ? "Pistas completas" : "Gracias por jugar";
  modalResult.textContent =
    state.fruits >= targetFruit
      ? `Ya desbloqueaste las 3 pistas. Dejá tus datos y sé de los primeros en descubrir, en exclusiva, lo nuevo que LIF está por traer.`
      : "Ya jugaste y viste parte de la experiencia. Dejá tus datos y sé de los primeros en descubrir, en exclusiva, lo nuevo que LIF está por traer.";
  formStatus.textContent = "";

  if (typeof leadDialog.showModal === "function") {
    if (!leadDialog.open) leadDialog.showModal();
  } else {
    leadDialog.setAttribute("open", "");
  }
}

function closeLeadDialog() {
  if (typeof leadDialog.close === "function" && leadDialog.open) {
    leadDialog.close();
  } else {
    leadDialog.removeAttribute("open");
  }
}

function loop(now) {
  if (!state.running) return;
  const delta = Math.min((now - state.lastFrame) / 1000, 0.05);
  state.lastFrame = now;
  state.spawnClock += delta;

  if (state.spawnClock >= getSpawnRate()) {
    state.spawnClock = 0;
    spawnFruit();
  }

  updateTokens(delta);
  updateSplashes(delta);
  updateHud();
  draw();

  if (state.fruits >= targetFruit) {
    endGame(true);
    return;
  }

  if (state.lives <= 0) {
    endGame(false);
    return;
  }

  requestAnimationFrame(loop);
}

function getSpawnRate() {
  if (state.fruits >= 8) return 0.5;
  if (state.fruits >= 4) return 0.62;
  return 0.78;
}

function spawnFruit() {
  const type = fruitTypes[Math.floor(Math.random() * fruitTypes.length)];
  state.tokens.push({
    id: `fruit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    x: 0.08 + Math.random() * 0.84,
    y: -0.08,
    size: 0.058 + Math.random() * 0.02,
    speed: 0.16 + Math.random() * 0.06 + state.fruits * 0.004,
    spin: Math.random() * Math.PI * 2,
    drift: (Math.random() - 0.5) * 0.08,
  });
}

function updateTokens(delta) {
  const playerY = 0.82;
  const playerLeft = state.player.x - state.player.width / 2;
  const playerRight = state.player.x + state.player.width / 2;

  state.tokens = state.tokens.filter((token) => {
    token.y += token.speed * delta;
    token.x += Math.sin(token.spin + token.y * 7) * token.drift * delta;
    token.spin += delta * 2;

    const caught =
      token.y + token.size > playerY &&
      token.y < playerY + 0.12 &&
      token.x > playerLeft &&
      token.x < playerRight;

    if (caught) {
      catchFruit(token);
      return false;
    }

    if (token.y > 0.96) {
      missFruit(token);
      return false;
    }

    return true;
  });
}

function pulseHud(card, valueElement) {
  if (!card || !valueElement) return;
  card.classList.remove("is-bump");
  valueElement.classList.remove("is-pop");
  window.requestAnimationFrame(() => {
    card.classList.add("is-bump");
    valueElement.classList.add("is-pop");
    window.setTimeout(() => {
      card.classList.remove("is-bump");
      valueElement.classList.remove("is-pop");
    }, 240);
  });
}

function catchFruit(token) {
  const previousFruitCount = state.fruits;
  state.fruits += 1;
  const earnedPoints = 25 + state.fruits * 2;
  state.score += earnedPoints;
  addSplash(token.x, token.y, token.type.color, `+${earnedPoints}`);
  pulseHud(scoreCard, scoreValue);
  pulseHud(fruitCard, fruitValue);

  const unlocked = milestones.find(
    (milestone) => previousFruitCount < milestone.threshold && state.fruits >= milestone.threshold
  );

  if (unlocked) {
    showClueToast(unlocked);
  }
}

function missFruit(token) {
  state.lives = Math.max(0, state.lives - 1);
  addSplash(token.x, 0.88, token.type.stroke, "-1 vida");
  pulseHud(livesCard, livesValue);
}

function addSplash(x, y, color, label) {
  state.splashes.push({
    x,
    y,
    color,
    label,
    life: 0.82,
    maxLife: 0.82,
  });
}

function updateSplashes(delta) {
  state.splashes = state.splashes.filter((splash) => {
    splash.life -= delta;
    splash.y -= delta * 0.15;
    return splash.life > 0;
  });
}

function updateHud() {
  scoreValue.textContent = String(state.score);
  fruitValue.textContent = String(Math.min(state.fruits, targetFruit));
  livesValue.textContent = String(state.lives);
  syncSharePreview();

  milestones.forEach((milestone, index) => {
    const item = mysteryList.querySelector(`[data-mystery="${index}"]`);
    const title = item.querySelector(".mystery-title");
    const percent = item.querySelector(".mystery-percent");
    const meter = item.querySelector(".meter span");
    const copy = item.querySelector(".mystery-copy");
    const localProgress = Math.max(0, state.fruits - milestone.start);
    const localTarget = milestone.threshold - milestone.start;
    const progress = Math.min(100, Math.round((localProgress / localTarget) * 100));
    const unlocked = state.fruits >= milestone.threshold;

    title.textContent = unlocked && revealMode ? milestone.reveal : milestone.code;
    percent.textContent = `${progress}%`;
    meter.style.width = `${progress}%`;
    copy.textContent = unlocked ? milestone.clue : "Atrapá 4 frutas para desbloquear esta pista.";
  });
}

function showClueToast(milestone) {
  if (state.clueTimer) window.clearTimeout(state.clueTimer);
  const title = revealMode ? milestone.reveal : milestone.code;
  clueToast.innerHTML = `
    <span>${title} desbloqueada</span>
    <strong>${milestone.clue}</strong>
  `;
  clueToast.classList.add("is-visible");
  state.clueTimer = window.setTimeout(() => {
    clueToast.classList.remove("is-visible");
  }, 2300);
}

function draw() {
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 960;
  const h = rect.height || 600;

  ctx.clearRect(0, 0, w, h);
  drawStage(w, h);
  state.tokens.forEach((token) => drawToken(token, w, h));
  drawPlayer(w, h);
  state.splashes.forEach((splash) => drawSplash(splash, w, h));
}

function drawStage(w, h) {
  ctx.save();
  const stripeWidth = w / 8;
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(216, 239, 54, 0.24)" : "rgba(0, 169, 184, 0.16)";
    ctx.fillRect(i * stripeWidth, 0, stripeWidth, h);
  }

  ctx.strokeStyle = "rgba(0, 143, 58, 0.16)";
  ctx.lineWidth = 2;
  for (let y = h * 0.16; y < h; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + Math.sin(y * 0.02) * 12);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(255, 254, 242, 0.8)";
  roundedRect(ctx, w * 0.05, h * 0.05, Math.min(w * 0.72, 300), 42, 8);
  ctx.fill();
  ctx.fillStyle = "#063f28";
  ctx.font = "900 15px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("4 frutas atrapadas = 1 pista", w * 0.08, h * 0.05 + 21);

  ctx.fillStyle = "rgba(6, 63, 40, 0.08)";
  ctx.fillRect(0, h * 0.9, w, h * 0.1);
  ctx.strokeStyle = "rgba(6, 63, 40, 0.28)";
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.9);
  ctx.lineTo(w, h * 0.9);
  ctx.stroke();
  ctx.restore();
}

function drawPlayer(w, h) {
  const cx = state.player.x * w;
  const width = state.player.width * w * 1.06;
  const height = width * 1.06;
  const y = h * 0.69;

  ctx.save();
  ctx.translate(cx, y);

  ctx.fillStyle = "rgba(6, 63, 40, 0.16)";
  ctx.beginPath();
  ctx.ellipse(0, height * 0.94, width * 0.34, height * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  if (playerImageReady) {
    ctx.drawImage(playerImage, -width / 2, 0, width, height);
  } else {
    drawFallbackPitcher(width, height);
  }

  ctx.restore();
}

function drawFallbackPitcher(width, height) {
  ctx.save();
  ctx.strokeStyle = "#5a3118";
  ctx.lineWidth = Math.max(4, width * 0.024);
  ctx.fillStyle = "rgba(198, 231, 241, 0.72)";

  ctx.beginPath();
  ctx.moveTo(-width * 0.18, 0);
  ctx.quadraticCurveTo(-width * 0.2, height * 0.08, -width * 0.2, height * 0.14);
  ctx.lineTo(-width * 0.22, height * 0.76);
  ctx.quadraticCurveTo(-width * 0.18, height * 0.98, 0, height);
  ctx.quadraticCurveTo(width * 0.2, height * 0.98, width * 0.2, height * 0.76);
  ctx.lineTo(width * 0.2, height * 0.18);
  ctx.quadraticCurveTo(width * 0.2, height * 0.05, width * 0.08, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width * 0.18, height * 0.18);
  ctx.bezierCurveTo(width * 0.42, height * 0.1, width * 0.42, height * 0.7, width * 0.17, height * 0.72);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.ellipse(-width * 0.04, height * 0.4, width * 0.12, height * 0.24, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawToken(token, w, h) {
  const x = token.x * w;
  const y = token.y * h;
  const s = token.size * Math.min(w, h);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(token.spin) * 0.14);
  ctx.lineWidth = Math.max(2, s * 0.08);
  ctx.strokeStyle = token.type.stroke;
  ctx.fillStyle = token.type.color;

  if (token.type.kind === "lemon") drawLemon(s);
  if (token.type.kind === "mixed") drawMixedFruit(s);
  if (token.type.kind === "pitahaya") drawPitahaya(s);
  if (token.type.kind === "redberries") drawRedBerries(s);
  if (token.type.kind === "mint") drawMint(s);
  if (token.type.kind === "orange") drawOrange(s);
  if (token.type.kind === "peach") drawPeach(s);
  if (token.type.kind === "kiwi") drawKiwi(s);
  if (token.type.kind === "blueberry") drawBlueberry(s);

  drawTokenLabel(token.type.label, s);
  ctx.restore();
}

function drawTokenLabel(label, s) {
  const words = label.split(" ");
  ctx.fillStyle = "#063f28";
  ctx.font = `900 ${Math.max(8, s * 0.26)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (words.length === 1) {
    ctx.fillText(label, 0, s * 0.94);
    return;
  }
  ctx.fillText(words[0], 0, s * 0.84);
  ctx.fillText(words.slice(1).join(" "), 0, s * 1.08);
}

function drawLemon(s) {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.52, s * 0.34, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.ellipse(-s * 0.08, -s * 0.04, s * 0.22, s * 0.08, -0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawMixedFruit(s) {
  ctx.save();
  ctx.fillStyle = "#ff9a1f";
  ctx.strokeStyle = "#953d00";
  ctx.beginPath();
  ctx.arc(-s * 0.18, s * 0.04, s * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ec315d";
  ctx.strokeStyle = "#8d1431";
  ctx.beginPath();
  ctx.arc(s * 0.2, -s * 0.05, s * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#8bd42b";
  ctx.strokeStyle = "#3f711c";
  ctx.beginPath();
  ctx.arc(s * 0.06, s * 0.24, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPitahaya(s) {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.44, s * 0.54, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffef2";
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.28, s * 0.36, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#063f28";
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.arc(Math.cos(i * 1.7) * s * 0.16, Math.sin(i * 1.2) * s * 0.2, s * 0.024, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRedBerries(s) {
  for (let i = 0; i < 4; i += 1) {
    const x = (i % 2 ? 0.22 : -0.16) * s;
    const y = (i < 2 ? -0.12 : 0.2) * s;
    ctx.beginPath();
    ctx.arc(x, y, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMint(s) {
  ctx.save();
  ctx.rotate(-0.18);
  ctx.beginPath();
  ctx.ellipse(-s * 0.12, 0, s * 0.22, s * 0.52, 0.68, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(s * 0.2, -s * 0.02, s * 0.2, s * 0.48, -0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#044b28";
  ctx.beginPath();
  ctx.moveTo(-s * 0.32, s * 0.32);
  ctx.lineTo(s * 0.35, -s * 0.32);
  ctx.stroke();
  ctx.restore();
}

function drawOrange(s) {
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 254, 242, 0.9)";
  ctx.lineWidth = Math.max(2, s * 0.05);
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI * 2 * i) / 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * s * 0.33, Math.sin(angle) * s * 0.33);
    ctx.stroke();
  }
}

function drawPeach(s) {
  ctx.beginPath();
  ctx.ellipse(-s * 0.1, s * 0.02, s * 0.34, s * 0.44, -0.2, 0, Math.PI * 2);
  ctx.ellipse(s * 0.1, s * 0.02, s * 0.34, s * 0.44, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.44);
  ctx.quadraticCurveTo(s * 0.24, -s * 0.66, s * 0.38, -s * 0.42);
  ctx.stroke();
}

function drawKiwi(s) {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.5, s * 0.38, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff7d4";
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#063f28";
  for (let i = 0; i < 9; i += 1) {
    const angle = (Math.PI * 2 * i) / 9;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * s * 0.28, Math.sin(angle) * s * 0.2, s * 0.025, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBlueberry(s) {
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#fff7d4";
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, -s * 0.1);
  ctx.lineTo(s * 0.12, s * 0.1);
  ctx.moveTo(s * 0.12, -s * 0.1);
  ctx.lineTo(-s * 0.12, s * 0.1);
  ctx.stroke();
}

function drawSplash(splash, w, h) {
  const alpha = Math.max(splash.life / splash.maxLife, 0);
  const scale = 1 + (1 - alpha) * 0.16;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(splash.x * w, splash.y * h);
  ctx.scale(scale, scale);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 24px Trebuchet MS, sans-serif";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(255,254,242,0.96)";
  ctx.strokeText(splash.label, 0, 0);
  ctx.fillStyle = splash.color;
  ctx.fillText(splash.label, 0, 0);
  ctx.restore();
}

function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function movePlayer(clientX) {
  const rect = canvas.getBoundingClientRect();
  const nextX = (clientX - rect.left) / rect.width;
  const half = state.player.width / 2;
  state.player.x = Math.min(1 - half, Math.max(half, nextX));
  if (!state.running) draw();
}

canvas.addEventListener("pointermove", (event) => movePlayer(event.clientX));
canvas.addEventListener("pointerdown", (event) => {
  movePlayer(event.clientX);
  if (!state.running && !state.ended) startGame();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    state.player.x = Math.max(state.player.width / 2, state.player.x - 0.05);
    draw();
  }
  if (event.key === "ArrowRight") {
    state.player.x = Math.min(1 - state.player.width / 2, state.player.x + 0.05);
    draw();
  }
  if (event.key === " " && !state.running) {
    event.preventDefault();
    startGame();
  }
});

startButton.addEventListener("click", startGame);
startButtonSecondary?.addEventListener("click", startGame);
resetButton.addEventListener("click", () => {
  if (!hasGameStartedOnce()) {
    startGame();
    return;
  }
  resetGame();
});
closeDialogButton.addEventListener("click", closeLeadDialog);
playAgainFromModal.addEventListener("click", () => {
  closeLeadDialog();
  resetGame();
});
window.addEventListener("resize", resizeCanvas);

shareButton.addEventListener("click", async () => {
  const text = getTheoryText();
  try {
    await navigator.clipboard.writeText(text);
    shareButton.textContent = "Resultado copiado";
  } catch {
    shareButton.textContent = "Resultado listo";
  }
});

leadForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(leadForm);
  const lead = {
    name: String(data.get("name")).trim(),
    email: String(data.get("email")).trim(),
    phone: String(data.get("phone") || "").trim(),
    wantsReveal: true,
    unlockedClues: milestones.filter((milestone) => state.fruits >= milestone.threshold).map((milestone) => milestone.code),
    result: state.won ? "gano" : "perdio",
    score: state.score,
    fruits: state.fruits,
    createdAt: new Date().toISOString(),
  };

  const stored = JSON.parse(localStorage.getItem("lifLeads") || "[]");
  stored.push(lead);
  localStorage.setItem("lifLeads", JSON.stringify(stored));
  leadForm.reset();
  formStatus.textContent = "Listo. Te avisaremos cuando llegue el momento de descubrir, en exclusiva, lo nuevo que LIF está por traer.";
});

function shouldTriggerLeadDialog() {
  if (leadDialogTriggeredByScroll || leadDialog.open) return;
  if (!state.ended) return;

  const revealSection = document.querySelector("#registro");
  if (!revealSection) return;

  const sectionRect = revealSection.getBoundingClientRect();
  const triggerPoint = Math.min(window.innerHeight * 0.22, 120);

  if (sectionRect.top <= triggerPoint) {
    leadDialogTriggeredByScroll = true;
    openLeadDialog();
  }
}

function getTheoryText() {
  return `Ya jugué con LIF y atrapé ${Math.min(state.fruits, targetFruit)}/${targetFruit} frutas. Mi teoría sobre lo nuevo que está por traer LIF es: _______________________________ #AlgoEstáPorCambiar @lifstevia`;
}

function syncSharePreview() {
  if (theoryTextElement) {
    theoryTextElement.textContent = getTheoryText();
  }
}

async function writeTheoryToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

async function copyTheoryText() {
  const text = getTheoryText();
  const copied = await writeTheoryToClipboard(text);
  setCopyFeedback(copied);
}

window.addEventListener("scroll", shouldTriggerLeadDialog, { passive: true });
copyTheoryButton?.addEventListener("click", copyTheoryText);

setupPanel();
resizeCanvas();
syncSharePreview();
shouldTriggerLeadDialog();

/* V8 - premium flavor showcase */
const flavorStage = document.querySelector('#flavorStage');
const flavorStageImage = document.querySelector('#flavorStageImage');
const flavorName = document.querySelector('#flavorName');
const flavorType = document.querySelector('#flavorType');
const flavorPrev = document.querySelector('#flavorPrev');
const flavorNext = document.querySelector('#flavorNext');
const flavorThumbs = Array.from(document.querySelectorAll('.flavor-thumb'));

if (flavorStage && flavorStageImage && flavorName && flavorType && flavorThumbs.length) {
  let activeFlavorIndex = Math.max(
    0,
    flavorThumbs.findIndex((button) => button.classList.contains('is-active'))
  );
  let flavorCarouselTimer = null;

  const renderFlavorStage = (index) => {
    const button = flavorThumbs[index];
    if (!button) return;

    activeFlavorIndex = index;
    const { name, type, image, alt, accent } = button.dataset;

    flavorStage.style.setProperty('--accent', accent || '#d7e63f');
    flavorStage.setAttribute('data-accent', accent || '#d7e63f');
    flavorStageImage.src = image;
    flavorStageImage.alt = alt || name || 'Sabor LIF';
    flavorName.textContent = name || '';
    flavorType.textContent = type || '';

    flavorThumbs.forEach((thumb, thumbIndex) => {
      thumb.classList.toggle('is-active', thumbIndex === index);
      thumb.style.setProperty('--thumb-accent', thumb.dataset.accent || '#d7e63f');
      thumb.setAttribute('aria-pressed', thumbIndex === index ? 'true' : 'false');
    });
  };

  const moveFlavor = (direction = 1) => {
    const nextIndex = (activeFlavorIndex + direction + flavorThumbs.length) % flavorThumbs.length;
    renderFlavorStage(nextIndex);
  };

  const startFlavorAutoplay = () => {
    window.clearInterval(flavorCarouselTimer);
    flavorCarouselTimer = window.setInterval(() => moveFlavor(1), 3200);
  };

  const resetFlavorAutoplay = () => {
    startFlavorAutoplay();
  };

  flavorThumbs.forEach((button, index) => {
    button.style.setProperty('--thumb-accent', button.dataset.accent || '#d7e63f');
    button.addEventListener('click', () => {
      renderFlavorStage(index);
      resetFlavorAutoplay();
    });
  });

  if (flavorPrev) {
    flavorPrev.addEventListener('click', () => {
      moveFlavor(-1);
      resetFlavorAutoplay();
    });
  }

  if (flavorNext) {
    flavorNext.addEventListener('click', () => {
      moveFlavor(1);
      resetFlavorAutoplay();
    });
  }

  renderFlavorStage(activeFlavorIndex);
  startFlavorAutoplay();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearInterval(flavorCarouselTimer);
      return;
    }
    startFlavorAutoplay();
  });
}

/* V9 - editorial premium flavor carousel */
const editorialCarouselCard = document.querySelector('#editorialCard');
const editorialFlavorImage = document.querySelector('#editorialFlavorImage');
const editorialFlavorName = document.querySelector('#editorialFlavorName');
const editorialFlavorType = document.querySelector('#editorialFlavorType');
const editorialCounter = document.querySelector('#editorialCounter');
const editorialDotButtons = Array.from(document.querySelectorAll('.editorial-dot'));

if (
  editorialCarouselCard &&
  editorialFlavorImage &&
  editorialFlavorName &&
  editorialFlavorType &&
  editorialCounter &&
  editorialDotButtons.length
) {
  let editorialIndex = Math.max(
    0,
    editorialDotButtons.findIndex((button) => button.classList.contains('is-active'))
  );
  let editorialInterval = null;
  let editorialSwitchTimeout = null;

  const editorialPad = (value) => String(value).padStart(2, '0');

  const editorialRender = (index) => {
    const button = editorialDotButtons[index];
    if (!button) return;

    const { name, type, image, alt, accent } = button.dataset;
    editorialIndex = index;

    editorialCarouselCard.classList.add('is-switching');
    window.clearTimeout(editorialSwitchTimeout);

    editorialSwitchTimeout = window.setTimeout(() => {
      editorialCarouselCard.style.setProperty('--accent', accent || '#d7e63f');
      editorialFlavorImage.src = image;
      editorialFlavorImage.alt = alt || name || 'Sabor LIF';
      editorialFlavorName.textContent = name || '';
      editorialFlavorType.textContent = type || '';
      editorialCounter.textContent = `${editorialPad(index + 1)} / ${editorialPad(editorialDotButtons.length)}`;

      editorialDotButtons.forEach((dot, dotIndex) => {
        const isActive = dotIndex === index;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      editorialCarouselCard.classList.remove('is-switching');
    }, 120);
  };

  const editorialNext = () => {
    editorialRender((editorialIndex + 1) % editorialDotButtons.length);
  };

  const editorialStart = () => {
    window.clearInterval(editorialInterval);
    editorialInterval = window.setInterval(editorialNext, 2600);
  };

  const editorialRestart = () => {
    editorialStart();
  };

  editorialDotButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      editorialRender(index);
      editorialRestart();
    });
  });

  editorialRender(editorialIndex);
  editorialStart();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearInterval(editorialInterval);
      return;
    }
    editorialStart();
  });
}

/* V10 - rich media inspired flavor carousel */
const richFlavorCarousel = document.querySelector('#richFlavorCarousel');
const richFlavorSlides = Array.from(document.querySelectorAll('.rich-flavor-slide'));
const richFlavorDots = Array.from(document.querySelectorAll('.rich-flavor-dot'));
const richFlavorProgress = document.querySelector('#richFlavorProgress');
const richFlavorCounter = document.querySelector('#richFlavorCounter');

if (richFlavorCarousel && richFlavorSlides.length && richFlavorDots.length && richFlavorProgress && richFlavorCounter) {
  let richFlavorIndex = Math.max(0, richFlavorSlides.findIndex((slide) => slide.classList.contains('is-active')));
  let richFlavorTimer = null;
  let richFlavorProgressTimer = null;
  let richFlavorStartTs = Date.now();
  const richFlavorDuration = 3200;

  const richPad = (value) => String(value).padStart(2, '0');

  const updateRichFlavorUi = (index) => {
    richFlavorCounter.textContent = `${richPad(index + 1)} / ${richPad(richFlavorSlides.length)}`;
    richFlavorDots.forEach((dot, dotIndex) => {
      const active = dotIndex === index;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };

  const updateRichProgress = () => {
    const elapsed = Math.min(Date.now() - richFlavorStartTs, richFlavorDuration);
    const pct = (elapsed / richFlavorDuration) * 100;
    richFlavorProgress.style.width = `${pct}%`;
  };

  const startRichProgress = () => {
    richFlavorStartTs = Date.now();
    window.clearInterval(richFlavorProgressTimer);
    updateRichProgress();
    richFlavorProgressTimer = window.setInterval(updateRichProgress, 40);
  };

  const showRichFlavor = (nextIndex) => {
    if (nextIndex === richFlavorIndex && richFlavorSlides[richFlavorIndex].classList.contains('is-active')) {
      updateRichFlavorUi(nextIndex);
      startRichProgress();
      return;
    }

    const currentSlide = richFlavorSlides[richFlavorIndex];
    const nextSlide = richFlavorSlides[nextIndex];
    if (currentSlide) {
      currentSlide.classList.remove('is-active');
      currentSlide.classList.add('is-leaving');
      window.setTimeout(() => currentSlide.classList.remove('is-leaving'), 520);
    }
    if (nextSlide) {
      nextSlide.classList.add('is-active');
    }

    richFlavorIndex = nextIndex;
    updateRichFlavorUi(nextIndex);
    startRichProgress();
  };

  const nextRichFlavor = () => {
    const nextIndex = (richFlavorIndex + 1) % richFlavorSlides.length;
    showRichFlavor(nextIndex);
  };

  const startRichFlavorAutoplay = () => {
    window.clearInterval(richFlavorTimer);
    window.clearInterval(richFlavorProgressTimer);
    startRichProgress();
    richFlavorTimer = window.setInterval(nextRichFlavor, richFlavorDuration);
  };

  const restartRichFlavorAutoplay = () => {
    startRichFlavorAutoplay();
  };

  richFlavorDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const nextIndex = Number(dot.dataset.index || 0);
      showRichFlavor(nextIndex);
      restartRichFlavorAutoplay();
    });
  });

  richFlavorCarousel.addEventListener('mouseenter', () => {
    window.clearInterval(richFlavorTimer);
    window.clearInterval(richFlavorProgressTimer);
  });

  richFlavorCarousel.addEventListener('mouseleave', () => {
    startRichFlavorAutoplay();
  });

  let touchStartX = 0;
  let touchEndX = 0;
  richFlavorCarousel.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  richFlavorCarousel.addEventListener('touchend', (event) => {
    touchEndX = event.changedTouches[0].clientX;
    const delta = touchEndX - touchStartX;
    if (Math.abs(delta) < 28) return;
    const nextIndex = delta < 0
      ? (richFlavorIndex + 1) % richFlavorSlides.length
      : (richFlavorIndex - 1 + richFlavorSlides.length) % richFlavorSlides.length;
    showRichFlavor(nextIndex);
    restartRichFlavorAutoplay();
  }, { passive: true });

  updateRichFlavorUi(richFlavorIndex);
  startRichFlavorAutoplay();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearInterval(richFlavorTimer);
      window.clearInterval(richFlavorProgressTimer);
      return;
    }
    startRichFlavorAutoplay();
  });
}

/* V13 - premium layered pack carousel */
const simplePackCarousel = document.querySelector('#simplePackCarousel');
const simplePackTrack = document.querySelector('.simple-pack-track');
const simplePackPrev = document.querySelector('#simplePackPrev');
const simplePackCurrent = document.querySelector('#simplePackCurrent');
const simplePackNext = document.querySelector('#simplePackNext');
const simplePackName = document.querySelector('#simplePackName');
const simplePackDots = Array.from(document.querySelectorAll('.simple-pack-dot'));

if (
  simplePackCarousel &&
  simplePackTrack &&
  simplePackPrev &&
  simplePackCurrent &&
  simplePackNext &&
  simplePackName &&
  simplePackDots.length
) {
  const simplePackItems = simplePackDots.map((dot) => ({
    name: dot.dataset.name || '',
    image: dot.dataset.image || '',
    alt: dot.dataset.alt || dot.dataset.name || 'Sabor LIF'
  }));

  let simplePackIndex = Math.max(0, simplePackDots.findIndex((dot) => dot.classList.contains('is-active')));
  if (simplePackIndex < 0) simplePackIndex = 0;

  let simplePackInterval = null;
  let simplePackResetTimeout = null;
  const simplePackDuration = 3200;
  const simplePackAnimationMs = 520;

  const getLoopedIndex = (index) => {
    const total = simplePackItems.length;
    return (index + total) % total;
  };

  const updateDotState = () => {
    simplePackDots.forEach((dot, index) => {
      const isActive = index === simplePackIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  };

  const paintCarousel = (animated = false) => {
    const prevIndex = getLoopedIndex(simplePackIndex - 1);
    const nextIndex = getLoopedIndex(simplePackIndex + 1);
    const currentItem = simplePackItems[simplePackIndex];
    const prevItem = simplePackItems[prevIndex];
    const nextItem = simplePackItems[nextIndex];

    if (animated) {
      simplePackTrack.classList.add('is-animating');
      window.clearTimeout(simplePackResetTimeout);
      simplePackResetTimeout = window.setTimeout(() => {
        simplePackTrack.classList.remove('is-animating');
      }, simplePackAnimationMs);
    }

    simplePackPrev.src = prevItem.image;
    simplePackPrev.alt = prevItem.alt;

    simplePackCurrent.src = currentItem.image;
    simplePackCurrent.alt = currentItem.alt;

    simplePackNext.src = nextItem.image;
    simplePackNext.alt = nextItem.alt;

    simplePackName.textContent = currentItem.name;
    updateDotState();
  };

  const goToSimplePack = (index, animated = true) => {
    simplePackIndex = getLoopedIndex(index);
    paintCarousel(animated);
  };

  const nextSimplePack = () => {
    goToSimplePack(simplePackIndex + 1, true);
  };

  const prevSimplePack = () => {
    goToSimplePack(simplePackIndex - 1, true);
  };

  const stopSimplePackAutoplay = () => {
    window.clearInterval(simplePackInterval);
    simplePackInterval = null;
  };

  const startSimplePackAutoplay = () => {
    stopSimplePackAutoplay();
    simplePackInterval = window.setInterval(nextSimplePack, simplePackDuration);
  };

  const restartSimplePackAutoplay = () => {
    startSimplePackAutoplay();
  };

  simplePackDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goToSimplePack(index, true);
      restartSimplePackAutoplay();
    });
  });

  let simpleTouchStartX = 0;
  let simpleTouchEndX = 0;

  simplePackCarousel.addEventListener('touchstart', (event) => {
    simpleTouchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  simplePackCarousel.addEventListener('touchend', (event) => {
    simpleTouchEndX = event.changedTouches[0].clientX;
    const delta = simpleTouchEndX - simpleTouchStartX;
    if (Math.abs(delta) < 28) return;
    if (delta < 0) {
      nextSimplePack();
    } else {
      prevSimplePack();
    }
    restartSimplePackAutoplay();
  }, { passive: true });

  simplePackCarousel.addEventListener('mouseenter', stopSimplePackAutoplay);
  simplePackCarousel.addEventListener('mouseleave', startSimplePackAutoplay);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSimplePackAutoplay();
    } else {
      startSimplePackAutoplay();
    }
  });

  paintCarousel(false);
  startSimplePackAutoplay();
}
