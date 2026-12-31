
"use strict";

// =====================================
// 1. DOM ELEMENTS
// =====================================

const playerScoreElement = document.getElementById("player-score");
const computerScoreElement = document.getElementById("computer-score");
const drawScoreElement = document.getElementById("draw-score");

const playerChoiceElement = document.getElementById("player-choice");
const computerChoiceElement = document.getElementById("computer-choice");

const resultMessageElement = document.getElementById("result-message");
const resultDescriptionElement = document.getElementById("result-description");

const roundNumberElement = document.getElementById("round-number");

const choiceButtons = document.querySelectorAll(".choice-btn");
const restartButton = document.getElementById("restart-btn");

const soundToggleButton = document.getElementById("sound-toggle");



// =====================================
// 2. GAME DATA
// =====================================

const choices = ["rock", "paper", "scissors"];

const choiceEmojis = {
    rock: "✊",
    paper: "✋",
    scissors: "✌️"
};

let playerScore = 0;
let computerScore = 0;
let drawScore = 0;
let roundNumber = 0;

let soundEnabled = true;
let gameOver = false;


// =====================================
// 3. LOAD SAVED DATA
// =====================================

function loadGameData() {
    try {
        const savedData = localStorage.getItem("rps-arena-data");

        if (!savedData) return;

        const data = JSON.parse(savedData);

        playerScore = Number.isSafeInteger(data.playerScore) && data.playerScore >= 0
            ? data.playerScore : 0;

        computerScore = Number.isSafeInteger(data.computerScore) && data.computerScore >= 0
            ? data.computerScore : 0;

        drawScore = Number.isSafeInteger(data.drawScore) && data.drawScore >= 0
            ? data.drawScore : 0;

        roundNumber = playerScore + computerScore + drawScore;

        gameOver = playerScore >= 3 || computerScore >= 3;

    } catch (error) {
        console.error("Could not load saved game data:", error);

        playerScore = 0;
        computerScore = 0;
        drawScore = 0;
        roundNumber = 0;
        gameOver = false;
    }
}


// =====================================
// 4. SAVE GAME DATA
// =====================================

function saveGameData() {
    const data = {
        playerScore,
        computerScore,
        drawScore
    };

    try {
        localStorage.setItem("rps-arena-data", JSON.stringify(data));
    } catch (error) {
        console.error("Could not save game data:", error);
    }
}


// =====================================
// 5. COMPUTER CHOICE
// =====================================

function getComputerChoice() {
    const randomIndex = Math.floor(Math.random() * choices.length);

    return choices[randomIndex];
}


// =====================================
// 6. DETERMINE WINNER
// =====================================

function getWinner(player, computer) {
    if (player === computer) {
        return "draw";
    }

    if (
        (player === "rock" && computer === "scissors") ||
        (player === "paper" && computer === "rock") ||
        (player === "scissors" && computer === "paper")
    ) {
        return "player";
    }

    return "computer";
}


// =====================================
// 7. UPDATE SCOREBOARD
// =====================================

function updateScoreboard() {
    playerScoreElement.textContent = playerScore;
    computerScoreElement.textContent = computerScore;
    drawScoreElement.textContent = drawScore;

    roundNumberElement.textContent = roundNumber;
}


// =====================================
// 8. DISPLAY CHOICES
// =====================================

function displayChoices(player, computer) {
    playerChoiceElement.textContent = choiceEmojis[player];
    computerChoiceElement.textContent = choiceEmojis[computer];
}


// =====================================
// 9. RESULT MESSAGE
// =====================================

function showResult(winner, player, computer) {
    if (winner === "player") {
        resultMessageElement.textContent = "YOU WIN! 🎉";
        resultDescriptionElement.textContent =
            `${capitalize(player)} beats ${capitalize(computer)}. Great move!`;
    }

    else if (winner === "computer") {
        resultMessageElement.textContent = "BOT WINS 🤖";
        resultDescriptionElement.textContent =
            `${capitalize(computer)} beats ${capitalize(player)}. Try again!`;
    }

    else {
        resultMessageElement.textContent = "IT'S A DRAW 🤝";
        resultDescriptionElement.textContent =
            `Both selected ${player}. Nobody wins this round.`;
    }

    // Restart the result animation
    resultMessageElement.classList.remove("animate-result-pop");

    void resultMessageElement.offsetWidth;

    resultMessageElement.classList.add("animate-result-pop");
}


// =====================================
// 10. CAPITALIZE WORD
// =====================================

function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}


// =====================================
// 11. PLAY SOUND
// =====================================

function playSound(frequency = 440) {
    if (!soundEnabled) return;

    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        const audioContext = new AudioContextClass();

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gainNode.gain.setValueAtTime(
            0.15,
            audioContext.currentTime
        );

        gainNode.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.2
        );

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.2);

        oscillator.onended = () => audioContext.close();

    } catch (error) {
        console.error("Sound could not play:", error);
    }
}


// =====================================
// 12. PLAY GAME
// =====================================

function playGame(playerChoice) {
    if (gameOver) return;

    // Computer makes a random move
    const computerChoice = getComputerChoice();

    // Increase total rounds
    roundNumber++;

    // Display both choices
    displayChoices(playerChoice, computerChoice);

    // Find winner
    const winner = getWinner(playerChoice, computerChoice);

    // Update scores
    if (winner === "player") {
        playerScore++;
        playSound(660);
    }

    else if (winner === "computer") {
        computerScore++;
        playSound(220);
    }

    else {
        drawScore++;
        playSound(440);
    }

    // Update result message
    showResult(winner, playerChoice, computerChoice);

    // Update scoreboard
    updateScoreboard();

    // Check best-of-five winner
    checkMatchWinner();

    // Save scores
    saveGameData();
}


// =====================================
// 13. BEST OF FIVE
// =====================================

function checkMatchWinner() {
    if (playerScore === 3) {
        gameOver = true;

        resultMessageElement.textContent = "MATCH WON! 🏆";
        resultDescriptionElement.textContent =
            "You won 3 rounds and defeated the computer!";

        playSound(880);
    }

    else if (computerScore === 3) {
        gameOver = true;

        resultMessageElement.textContent = "MATCH LOST 🤖";
        resultDescriptionElement.textContent =
            "The computer won 3 rounds. Restart to play again.";

        playSound(180);
    }

    if (gameOver) {
        choiceButtons.forEach(button => {
            button.disabled = true;
            button.classList.add("opacity-50", "cursor-not-allowed");
        });
    }
}


// =====================================
// 14. RESTART GAME
// =====================================

function restartGame() {
    playerScore = 0;
    computerScore = 0;
    drawScore = 0;
    roundNumber = 0;

    gameOver = false;

    playerChoiceElement.textContent = "?";
    computerChoiceElement.textContent = "?";

    resultMessageElement.textContent = "READY TO BATTLE?";
    resultDescriptionElement.textContent =
        "Choose your weapon and challenge the computer.";

    choiceButtons.forEach(button => {
        button.disabled = false;

        button.classList.remove(
            "opacity-50",
            "cursor-not-allowed"
        );
    });

    updateScoreboard();
    saveGameData();
}


// =====================================
// 15. SOUND TOGGLE
// =====================================

function toggleSound() {
    soundEnabled = !soundEnabled;

    soundToggleButton.textContent = soundEnabled ? "🔊" : "🔇";

    soundToggleButton.setAttribute(
        "aria-label",
        soundEnabled ? "Turn sound off" : "Turn sound on"
    );

    if (soundEnabled) {
        playSound(440);
    }
}


// =====================================
// 16. THEME TOGGLE
// =====================================

function toggleTheme() {
    document.body.classList.toggle("light-theme");

    const lightThemeEnabled =
        document.body.classList.contains("light-theme");

    themeToggleButton.textContent =
        lightThemeEnabled ? "🌙" : "☀️";
}


// =====================================
// 17. EVENT LISTENERS
// =====================================

// All three choice buttons use the same handler

choiceButtons.forEach(button => {
    button.addEventListener("click", () => {
        const playerChoice = button.dataset.choice;

        playGame(playerChoice);
    });
});

restartButton.addEventListener("click", restartGame);

soundToggleButton.addEventListener("click", toggleSound);



// =====================================
// 18. INITIALIZE GAME
// =====================================

loadGameData();
updateScoreboard();

if (gameOver) {
    checkMatchWinner();
}

