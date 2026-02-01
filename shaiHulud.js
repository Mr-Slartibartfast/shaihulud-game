const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const gridSize = 10;
const tileCount = canvas.width / gridSize;

const SCORE_KEY = "snake_high_scores";
const MAX_SCORES = 10;

let level = 1;
let baseSpeed = 120;    // starting speed (ms)
let speed = baseSpeed;
let gameInterval;


function getHighScores() {
    const scores = localStorage.getItem(SCORE_KEY);
    return scores ? JSON.parse(scores) : [];
}

function saveHighScores(scores) {
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
}

function qualifiesForHighScore(score) {
    const scores = getHighScores();
    return scores.length < MAX_SCORES ||
           score > scores[scores.length - 1].score;
}
function showGameOverImage() {
    document.getElementById("game-over-overlay").style.display = "flex";
}

function hideGameOverImage() {
    document.getElementById("game-over-overlay").style.display = "none";
}


let snake = [{ x: 10, y: 10 }];
let dx = 1;
let dy = 0;

let food = randomFood();
let score = 0;

function gameLoop() {
    update();
    draw();
}

function update() {
    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    // Wall collision
    if (head.x < 0 || head.y < 0 ||
        head.x >= tileCount || head.y >= tileCount) {
        return gameOver();
    }

    // Self collision
    for (let segment of snake) {
        if (segment.x === head.x && segment.y === head.y) {
            return gameOver();
        }
    }

    snake.unshift(head);

    // Food collision
    if (head.x === food.x && head.y === food.y) {
    score++;
    food = randomFood();
    updateLevel();   // 👈 LEVEL CHECK HERE
} else {
    snake.pop();
}
}
function updateLevelDisplay() {
    document.getElementById("level-display").textContent = level;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw snake
    ctx.fillStyle = "darkslategray";
    for (let s of snake) {
        ctx.fillRect(
            s.x * gridSize,
            s.y * gridSize,
            gridSize - 1,
            gridSize - 1
        );
    }

    // Draw food
    ctx.fillStyle = "black";
    ctx.fillRect(
        food.x * gridSize,
        food.y * gridSize,
        gridSize - 1,
        gridSize - 1
    );

    // Draw score
    ctx.fillStyle = "white";
    ctx.fillText("Score: " + score, 10, 20);
    drawHighScores();

}

function randomFood() {
    return {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
}


//     resetGame();
// }
// function gameOver() {
//     if (qualifiesForHighScore(score)) {
//         const name = prompt("New High Score! Enter your name:");
//         if (name) {
//             const scores = getHighScores();
//             scores.push({ name, score });

//             scores.sort((a, b) => b.score - a.score);
//             scores.splice(MAX_SCORES);

//             saveHighScores(scores);
//         }
//     }

//     renderHighScores();
//     resetGame();
// }
function gameOver() {
    if (qualifiesForHighScore(score)) {
        const name = prompt("New High Score! Enter your name:");
        if (name) {
            const scores = getHighScores();
            scores.push({ name, score });

            scores.sort((a, b) => b.score - a.score);
            scores.splice(MAX_SCORES);

            saveHighScores(scores);
        }
        renderHighScores();
    } else {
        showGameOverImage();   
        setTimeout(hideGameOverImage, 2000); // hide after 2 sec
    }

    resetGame();
}


function renderHighScores() {
    const scoreList = document.getElementById("score-list");
    const scores = getHighScores();

    scoreList.innerHTML = "";

    scores.forEach(entry => {
        const li = document.createElement("li");
        li.textContent = `${entry.name} - ${entry.score}`;
        scoreList.appendChild(li);
    });
}


function resetGame() {
    // hideGameOverImage();

    snake = [{ x: 10, y: 10 }];
    dx = 1;
    dy = 0;
    score = 0;
    level = 1;
    speed = baseSpeed;

    food = randomFood();
    updateLevelDisplay();
    startGameLoop();
}

function updateLevel() {
    const newLevel = Math.floor(score / 50) + 1;

    if (newLevel !== level) {
        level = newLevel;
        speed = Math.max(40, baseSpeed - (level - 1) * 10);
        startGameLoop();
        updateLevelDisplay();
        showLevelUp();

    }
}
function showLevelUp() {
    const el = document.getElementById("level-display");
    el.style.color = "lime";
    setTimeout(() => el.style.color = "white", 300);
}

document.addEventListener("keydown", e => {
    switch (e.key) {
        case "ArrowUp":
            if (dy === 0) { dx = 0; dy = -1; }
            break;
        case "ArrowDown":
            if (dy === 0) { dx = 0; dy = 1; }
            break;
        case "ArrowLeft":
            if (dx === 0) { dx = -1; dy = 0; }
            break;
        case "ArrowRight":
            if (dx === 0) { dx = 1; dy = 0; }
            break;
    }
});
renderHighScores();

// setInterval(gameLoop, 100);
function startGameLoop() {
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
}
startGameLoop();
