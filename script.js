const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let obstacles = [];
const obstacleCount = 5; // number of obstacles per game
let dx = 0;
let dy = 0;
let score = 0;

// generate random obstacles, avoiding given positions
function generateObstacles() {
    obstacles = [];
    while (obstacles.length < obstacleCount) {
        const pos = { x: Math.floor(Math.random() * tileCount), y: Math.floor(Math.random() * tileCount) };
        // avoid placing on snake start or food
        if ((pos.x === snake[0].x && pos.y === snake[0].y) ||
            (pos.x === food.x && pos.y === food.y)) {
            continue;
        }
        // avoid duplicates
        if (!obstacles.some(o => o.x === pos.x && o.y === pos.y)) {
            obstacles.push(pos);
        }
    }
}

// reset the game to its initial state
function resetGame() {
    snake = [{ x: 10, y: 10 }];
    food = { x: 15, y: 15 };
    dx = 0;
    dy = 0;
    score = 0;
    document.getElementById('score').textContent = 'Score: ' + score;
    generateObstacles();
}

function drawGame() {
    // clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // draw obstacles in blue with slight radius
    ctx.fillStyle = '#00f';
    for (let obs of obstacles) {
        ctx.fillRect(obs.x * gridSize + 2, obs.y * gridSize + 2, gridSize - 4, gridSize - 4);
    }

    // draw snake segments with rounded corners
    ctx.fillStyle = '#0f0';
    for (let segment of snake) {
        ctx.fillRect(segment.x * gridSize + 2, segment.y * gridSize + 2, gridSize - 4, gridSize - 4);
    }

    // draw food as a red circle
    ctx.fillStyle = '#f00';
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
}

function moveSnake() {
    // wrap-around logic
    const head = {
        x: (snake[0].x + dx + tileCount) % tileCount,
        y: (snake[0].y + dy + tileCount) % tileCount
    };
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        document.getElementById('score').textContent = 'Score: ' + score;
        // spawn new food avoiding snake and obstacles
        do {
            food = { x: Math.floor(Math.random() * tileCount), y: Math.floor(Math.random() * tileCount) };
        } while (
            snake.some(s => s.x === food.x && s.y === food.y) ||
            obstacles.some(o => o.x === food.x && o.y === food.y)
        );
    } else {
        snake.pop();
    }
}

function checkCollision() {
    const head = snake[0];
    // check self collision
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    // check obstacle collision
    for (let obs of obstacles) {
        if (head.x === obs.x && head.y === obs.y) {
            return true;
        }
    }
    return false;
}

function gameLoop() {
    if (!paused) {
        moveSnake();
        if (checkCollision()) {
            // restart when colliding with self or obstacle
            resetGame();
            return; // skip drawing until next tick
        }
    }
    drawGame();
    if (paused) {
        drawPauseOverlay();
    }
}

function drawPauseOverlay() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '30px Verdana';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && dx === 0) { dx = -1; dy = 0; }
    if (e.key === 'ArrowUp' && dy === 0) { dx = 0; dy = -1; }
    if (e.key === 'ArrowRight' && dx === 0) { dx = 1; dy = 0; }
    if (e.key === 'ArrowDown' && dy === 0) { dx = 0; dy = 1; }
});

let paused = false;

// initialize state (populate obstacles, reset score, etc.)
resetGame();

// game loop interval
setInterval(gameLoop, 100);

// pause/resume toggle
function togglePause() {
    paused = !paused;
    document.getElementById('pauseBtn').textContent = paused ? 'Resume' : 'Pause';
}

// restart game
function restartGame() {
    paused = false;
    document.getElementById('pauseBtn').textContent = 'Pause';
    resetGame();
}

// button listeners
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', restartGame);

// keyboard shortcuts for pause (P) and restart (R)
document.addEventListener('keydown', (e) => {
    if (e.key === 'p' || e.key === 'P') {
        togglePause();
    }
    if (e.key === 'r' || e.key === 'R') {
        restartGame();
    }
});