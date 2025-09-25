// عناصر التحكم
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const playerNameInput = document.getElementById("playerName");
const displayName = document.getElementById("displayName");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("livesDisplay");

const gameArea = document.getElementById("gameArea");
const basket = document.getElementById("basket");

const gameOverScreen = document.getElementById("gameOverScreen");
const finalName = document.getElementById("finalName");
const finalScore = document.getElementById("finalScore");

const pauseScreen = document.getElementById("pauseScreen");

// لوحة المتصدرين
let highScores = [];
const toggleScoresBtn = document.getElementById("toggleScoresBtn");
const closeScoresBtn = document.getElementById("closeScoresBtn");
const highScoresScreen = document.getElementById("highScoresScreen");
const highScoresList = document.getElementById("highScoresList");

let score = 0;
let lives = 3;
let gameInterval;
let gameOver = false;
let isPaused = false;

let fallSpeed = 50;
let spawnRate = 2000;

// التأكد من تحميل DOM قبل الوصول للعناصر
window.addEventListener("DOMContentLoaded", () => {
  const toggleScoresBtn = document.getElementById("toggleScoresBtn");
  const closeScoresBtn = document.getElementById("closeScoresBtn");
  const highScoresScreen = document.getElementById("highScoresScreen");

  // فتح لوحة المتصدرين
  toggleScoresBtn.addEventListener("click", () => {
    highScoresScreen.classList.remove("hidden");
  });

  // إغلاق لوحة المتصدرين
  closeScoresBtn.addEventListener("click", () => {
    highScoresScreen.classList.add("hidden");
  });
});

// بدء اللعبة
function startGame() {
  const playerName = playerNameInput.value.trim();
  if (!playerName) {
    alert("الرجاء إدخال اسمك قبل البدء!");
    return;
  }

  displayName.textContent = playerName;
  score = 0;
  lives = 3;
  gameOver = false;
  isPaused = false;

  fallSpeed = 50;
  spawnRate = 2000;

  scoreDisplay.textContent = score;
  livesDisplay.textContent = "الفرص المتبقية: " + lives;

  pauseBtn.textContent = "إيقاف";
  pauseBtn.disabled = false;

  gameOverScreen.classList.add("hidden");
  pauseScreen.classList.add("hidden");
  document.querySelectorAll(".apple").forEach((a) => a.remove());

  spawnApple();
  gameInterval = setInterval(spawnApple, spawnRate);
}

// تحريك السلة بالماوس دائمًا
gameArea.addEventListener("mousemove", (e) => {
  let rect = gameArea.getBoundingClientRect();
  let x = e.clientX - rect.left - basket.offsetWidth / 2;

  if (x < 0) x = 0;
  if (x > gameArea.offsetWidth - basket.offsetWidth) {
    x = gameArea.offsetWidth - basket.offsetWidth;
  }

  basket.style.left = x + "px";
});

// توليد التفاح
function spawnApple() {
  if (gameOver || isPaused) return;

  const apple = document.createElement("div");
  apple.classList.add("apple");
  if (Math.random() < 0.2) apple.classList.add("black");

  apple.style.left =
    Math.floor(Math.random() * (gameArea.offsetWidth - 30)) + "px";
  apple.style.top = "0px";

  gameArea.appendChild(apple);

  let fall = setInterval(() => {
    if (gameOver || isPaused) return;

    let appleTop = parseInt(apple.style.top);
    apple.style.top = appleTop + 5 + "px";

    // التقاط التفاح
    if (
      appleTop + 30 >= gameArea.offsetHeight - basket.offsetHeight &&
      parseInt(apple.style.left) + 30 >= parseInt(basket.style.left) &&
      parseInt(apple.style.left) <=
        parseInt(basket.style.left) + basket.offsetWidth
    ) {
      if (apple.classList.contains("black")) {
        lives--;
        livesDisplay.textContent = "الفرص المتبقية: " + lives;
        if (lives <= 0) endGame();
      } else {
        score++;
        scoreDisplay.textContent = score;

        // تسريع اللعبة كل 10 نقاط
        if (score % 10 === 0) {
          if (spawnRate > 600) spawnRate -= 200;
          if (fallSpeed > 20) fallSpeed -= 5;

          clearInterval(gameInterval);
          gameInterval = setInterval(spawnApple, spawnRate);
        }
      }
      apple.remove();
      clearInterval(fall);
    }

    // وصول الأرض
    if (appleTop > gameArea.offsetHeight - 30) {
      if (!apple.classList.contains("black")) {
        lives--;
        livesDisplay.textContent = "الفرص المتبقية: " + lives;
        if (lives <= 0) endGame();
      }
      apple.remove();
      clearInterval(fall);
    }
  }, fallSpeed);
}

// إيقاف / متابعة اللعبة
function togglePause() {
  if (gameOver) return;

  if (!isPaused) {
    clearInterval(gameInterval);
    isPaused = true;
    pauseBtn.textContent = "متابعة";
    pauseScreen.classList.remove("hidden");
  } else {
    gameInterval = setInterval(spawnApple, spawnRate);
    isPaused = false;
    pauseBtn.textContent = "إيقاف";
    pauseScreen.classList.add("hidden");
  }
}

// نهاية اللعبة
function endGame() {
  gameOver = true;
  clearInterval(gameInterval);
  finalName.textContent = displayName.textContent;
  finalScore.textContent = score;
  gameOverScreen.classList.remove("hidden");
  pauseBtn.disabled = true;
  saveHighScore(displayName.textContent, score);
}

// إعادة التشغيل
restartBtn.addEventListener("click", startGame);
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);

// لوحة المتصدرين
function saveHighScore(name, score) {
  const existingPlayer = highScores.find((entry) => entry.name === name);

  if (existingPlayer) {
    if (score > existingPlayer.score) existingPlayer.score = score;
  } else {
    highScores.push({ name, score });
  }

  highScores.sort((a, b) => b.score - a.score);
  if (highScores.length > 5) highScores = highScores.slice(0, 5);

  localStorage.setItem("highScores", JSON.stringify(highScores));
  showHighScores();
}

function showHighScores() {
  if (!highScoresList) return;
  highScoresList.innerHTML = "";
  highScores.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.name}: ${entry.score}`;
    highScoresList.appendChild(li);
  });
}
