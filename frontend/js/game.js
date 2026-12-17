const API_URL = "http://127.0.0.1:5000/api/game";

const difficultySelect = document.getElementById("difficulty");
const startButton = document.getElementById("start-btn");
const guessInput = document.getElementById("guess-input");
const guessButton = document.getElementById("guess-btn");
const restartButton = document.getElementById("restart-btn");

const scoreDisplay = document.getElementById("score");
const bestScoreDisplay = document.getElementById("best-score");
const timerDisplay = document.getElementById("timer");
const attemptsDisplay = document.getElementById("attempts");
const rangeDisplay = document.getElementById("range");
const numberDisplay = document.getElementById("number-display");
const messageDisplay = document.getElementById("game-message");
const hintDisplay = document.getElementById("hint");

let timerInterval = null;
let gameActive = false;

let bestScore =
    Number(localStorage.getItem("numquestBestScore")) || 0;

bestScoreDisplay.textContent = bestScore;

const difficultySettings = {
    easy: { min: 1, max: 50, time: 60 },
    medium: { min: 1, max: 100, time: 45 },
    hard: { min: 1, max: 200, time: 30 }
};


// UPDATE INITIAL DISPLAY
function updatePreview() {
    const difficulty = difficultySelect.value;
    const settings = difficultySettings[difficulty];

    clearInterval(timerInterval);

    gameActive = false;

    timerDisplay.textContent = `${settings.time}s`;
    attemptsDisplay.textContent = "0";
    scoreDisplay.textContent = "0";

    rangeDisplay.textContent =
        `${settings.min} - ${settings.max}`;

    numberDisplay.textContent = "?";

    messageDisplay.textContent =
        "Click Start Game to begin!";

    hintDisplay.textContent = "Hint will appear here.";

    guessInput.value = "";
    guessInput.disabled = true;
    guessButton.disabled = true;

    startButton.disabled = false;
}


// START GAME
async function startGame() {
    try {
        clearInterval(timerInterval);

        startButton.disabled = true;
        messageDisplay.textContent = "Starting game...";

        const response = await fetch(`${API_URL}/start`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                difficulty: difficultySelect.value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to start game.");
        }

        gameActive = true;

        guessInput.disabled = false;
        guessButton.disabled = false;

        guessInput.value = "";
        guessInput.min = data.min_number;
        guessInput.max = data.max_number;

        scoreDisplay.textContent = "0";
        attemptsDisplay.textContent = "0";

        timerDisplay.textContent = `${data.time_left}s`;

        rangeDisplay.textContent =
            `${data.min_number} - ${data.max_number}`;

        numberDisplay.textContent = "?";

        messageDisplay.textContent =
            "Game started! Make your first guess.";

        hintDisplay.textContent = data.hint;

        startTimer(data.time_left);

        guessInput.focus();

    } catch (error) {
        messageDisplay.textContent = error.message;
        startButton.disabled = false;
    }
}


// COUNTDOWN TIMER
function startTimer(seconds) {
    let remaining = seconds;

    timerDisplay.textContent = `${remaining}s`;

    timerInterval = setInterval(() => {
        remaining--;

        timerDisplay.textContent =
            `${Math.max(0, remaining)}s`;

        if (remaining <= 0) {
            clearInterval(timerInterval);
            endGame("Time's up! Better luck next time.");
        }

    }, 1000);
}


// SUBMIT GUESS
async function submitGuess() {
    if (!gameActive) return;

    const guess = Number(guessInput.value);

    if (
        guessInput.value.trim() === "" ||
        !Number.isInteger(guess)
    ) {
        messageDisplay.textContent =
            "Please enter a valid number.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/guess`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ guess })
        });

        const data = await response.json();

        if (!response.ok) {
            messageDisplay.textContent =
                data.error || "Invalid guess.";
            return;
        }

        messageDisplay.textContent = data.message;

        attemptsDisplay.textContent = data.attempts;
        scoreDisplay.textContent = data.score;
        timerDisplay.textContent = `${data.time_left}s`;
        hintDisplay.textContent = data.hint;

        guessInput.value = "";
        guessInput.focus();

        if (data.correct) {
            numberDisplay.textContent = guess;
            updateBestScore(data.score);
            endGame(data.message);

        } else if (data.game_over) {
            endGame(data.message);
        }

    } catch (error) {
        messageDisplay.textContent =
            "Unable to connect to the game server.";
    }
}


// UPDATE BEST SCORE
function updateBestScore(score) {
    if (score > bestScore) {
        bestScore = score;

        localStorage.setItem(
            "numquestBestScore",
            bestScore
        );

        bestScoreDisplay.textContent = bestScore;
    }
}


// END GAME
function endGame(message) {
    gameActive = false;

    clearInterval(timerInterval);

    guessInput.disabled = true;
    guessButton.disabled = true;

    startButton.disabled = false;

    messageDisplay.textContent = message;
}


// BUTTON EVENTS
startButton.addEventListener("click", startGame);

guessButton.addEventListener("click", submitGuess);

restartButton.addEventListener("click", startGame);

guessInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        submitGuess();
    }
});

difficultySelect.addEventListener("change", updatePreview);


// INITIALIZE WITHOUT STARTING THE GAME
updatePreview();