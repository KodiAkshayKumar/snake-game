const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const statusDisplay = document.getElementById('status');

// --- Game Constants ---
const gridSize = 20;
const tileCount = canvas.width / gridSize;
let velocityX = 0;
let velocityY = 0;
let gameLoopInterval;
let isGameRunning = false;

// --- Snake State ---
let snake = [
    { x: 10, y: 10 } // Initial position: Center of the grid
];

// --- Food State ---
let food = { x: 15, y: 15 };

// --- Score ---
let score = 0;

// --- Main Game Loop ---
function gameLoop() {
    if (!isGameRunning) return;

    // 1. Move the Snake
    const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };

    // 2. Check for Game Over Conditions
    
    // Check wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    // Check self-collision (don't check the immediate next segment)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    // Add new head to the beginning of the snake array
    snake.unshift(head);

    // 3. Check for Food Collision
    if (head.x === food.x && head.y === food.y) {
        // Snake ate the food: 
        // a) Increment score
        score++;
        scoreDisplay.textContent = 'Score: ' + score;

        // b) Generate new food position (don't remove the tail yet)
        generateFood();
    } else {
        // Snake didn't eat: 
        // Remove the tail to simulate movement
        snake.pop();
    }

    // 4. Drawing
    drawGame();
}

function drawGame() {
    // a) Clear the canvas (draw background)
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // b) Draw the Food
    ctx.fillStyle = '#c0392b'; // Red
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);

    // c) Draw the Snake
    ctx.fillStyle = '#2980b9'; // Blue
    snake.forEach((segment, index) => {
        // Head is slightly darker
        if (index === 0) {
            ctx.fillStyle = '#3498db'; 
        } else {
            ctx.fillStyle = '#2980b9';
        }
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 1, gridSize - 1);
    });
}

function generateFood() {
    let newFoodPosition;
    let isOverlap;

    do {
        // Generate random coordinates within the grid
        newFoodPosition = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        // Check if the new food overlaps with the snake
        isOverlap = snake.some(segment => 
            segment.x === newFoodPosition.x && segment.y === newFoodPosition.y
        );

    } while (isOverlap);

    food = newFoodPosition;
}

function changeDirection(event) {
    // Only process input if the game is running or if it's the first move
    if (!isGameRunning && (event.key.startsWith('Arrow') || ['w', 'a', 's', 'd'].includes(event.key.toLowerCase()))) {
        startGame();
    }
    
    // Prevent snake from immediately reversing direction
    switch (event.key) {
        case 'ArrowUp':
        case 'w':
            if (velocityY === 1) break; // Check for immediate reverse
            velocityX = 0;
            velocityY = -1;
            break;
        case 'ArrowDown':
        case 's':
            if (velocityY === -1) break;
            velocityX = 0;
            velocityY = 1;
            break;
        case 'ArrowLeft':
        case 'a':
            if (velocityX === 1) break;
            velocityX = -1;
            velocityY = 0;
            break;
        case 'ArrowRight':
        case 'd':
            if (velocityX === -1) break;
            velocityX = 1;
            velocityY = 0;
            break;
    }
}

function startGame() {
    if (isGameRunning) return;
    
    // Reset state for a new game
    snake = [{ x: 10, y: 10 }];
    velocityX = 1; // Start moving right (initial direction)
    velocityY = 0;
    score = 0;
    scoreDisplay.textContent = 'Score: 0';
    statusDisplay.textContent = 'Game Running...';
    generateFood();
    drawGame();

    isGameRunning = true;
    // Set game loop to run at 10 frames per second (100ms interval)
    gameLoopInterval = setInterval(gameLoop, 100);
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoopInterval);
    statusDisplay.textContent = 'GAME OVER! Final Score: ' + score + '. Press an Arrow Key to restart.';
}

// Initialize the game
document.addEventListener('keydown', changeDirection);
drawGame(); // Draw the initial state and prompt
statusDisplay.textContent = 'Press any Arrow Key (or WASD) to Start!';