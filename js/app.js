// Variables
let score = 0;
let timeLeft = 60;
let gameStarted = false;
let gameEnded = false;
let intervalId = null;

// API
const API_URL = "https://hooks.zapier.com/hooks/catch/8338993/ujs9jj9/";
const SCOREBOARD_URL = "https://script.google.com/macros/s/AKfycbys5aEPMvNCutyhNYYCcQcCjzsi2UtqNspmKyCH-AicJxJbCJMrAoT0LUaYaXhTWA8n/exec";

// DOM
const clickButton = document.getElementById("clickButton");
const scoreDisplay = document.getElementById("scoreDisplay");
const timerDisplay = document.getElementById("timerDisplay");

const gameOverSection = document.getElementById("gameOverSection");
const finalScore = document.getElementById("finalScore");
const nameInput = document.getElementById("nameInput");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");
const scoreboardList = document.getElementById("scoreboardList");

// Event listeners
clickButton.addEventListener("click", increaseScore);
submitButton.addEventListener("click", submitScore);

// Initial UI
scoreDisplay.innerText = score;
timerDisplay.innerText = timeLeft;
loadScoreboard();

// Functions
function increaseScore() {
  if (gameEnded) return;

  score++;
  scoreDisplay.innerText = score;

  if (!gameStarted) {
    startGame();
  }
}

function startGame() {
  gameStarted = true;
  intervalId = setInterval(countdown, 1000);
}

function countdown() {
  timeLeft--;
  timerDisplay.innerText = timeLeft;

  if (timeLeft <= 0) {
    endGame();
  }
}

function endGame() {
  gameEnded = true;
  gameStarted = false;

  clearInterval(intervalId);
  intervalId = null;

  timeLeft = 0;
  timerDisplay.innerText = 0;

  finalScore.innerText = score;

  clickButton.style.display = "none";
  gameOverSection.style.display = "block";

  loadScoreboard();
}

async function submitScore() {
  const name = nameInput.value.trim();

  if (!name) {
    message.innerText = "Please enter your name";
    return;
  }

  message.innerText = "Saving...";
  submitButton.disabled = true;

  try {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("score", score);

    await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      body: formData
    });

    message.innerText = "Score saved successfully!";

    // Vänta lite så Zapier/Sheet hinner uppdateras
    setTimeout(() => {
      loadScoreboard();
    }, 1500);
  } catch (error) {
    console.error("Submit error:", error);
    message.innerText = "Error saving score";
  } finally {
    submitButton.disabled = false;
  }
}

async function loadScoreboard() {
  try {
    const response = await fetch(SCOREBOARD_URL);
    const data = await response.json();

    scoreboardList.innerHTML = "";

    data.sort((a, b) => b.score - a.score);

    data.forEach((player, index) => {
      const li = document.createElement("li");
      li.innerText = `${index + 1}. ${player.name} — ${player.score}`;
      scoreboardList.appendChild(li);
    });
  } catch (error) {
    console.error("Scoreboard error:", error);
    scoreboardList.innerHTML = "<li>Could not load scoreboard</li>";
  }
}
