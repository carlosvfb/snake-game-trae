class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // Game state
        this.snake = [{ x: 10, y: 10 }];
        this.food = { x: 15, y: 15 };
        this.specialFood = null;
        this.obstacles = [];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.currentStage = 1;
        this.stageProgress = 0;
        this.gameSpeed = 150;
        
        // Stage definitions
        this.stages = {
            1: { name: 'Garden', theme: 'green', speed: 150, obstacleCount: 0, specialFoodChance: 0 },
            2: { name: 'Desert', theme: 'yellow', speed: 130, obstacleCount: 3, specialFoodChance: 0.1 },
            3: { name: 'Ocean', theme: 'blue', speed: 110, obstacleCount: 5, specialFoodChance: 0.15 },
            4: { name: 'Forest', theme: 'darkgreen', speed: 90, obstacleCount: 8, specialFoodChance: 0.2 },
            5: { name: 'Volcano', theme: 'red', speed: 70, obstacleCount: 12, specialFoodChance: 0.25 }
        };
        
        // DOM elements
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.currentStageElement = document.getElementById('currentStage');
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        
        this.init();
    }
    
    init() {
        this.updateDisplay();
        this.setupEventListeners();
        this.initializeStage();
        this.draw();
    }
    
    initializeStage() {
        const stage = this.stages[this.currentStage];
        this.gameSpeed = stage.speed;
        this.generateObstacles();
        this.generateFood();
    }
    
    generateObstacles() {
        this.obstacles = [];
        const stage = this.stages[this.currentStage];
        
        for (let i = 0; i < stage.obstacleCount; i++) {
            let obstacle;
            do {
                obstacle = {
                    x: Math.floor(Math.random() * this.tileCount),
                    y: Math.floor(Math.random() * this.tileCount)
                };
            } while (this.isPositionOccupied(obstacle.x, obstacle.y));
            
            this.obstacles.push(obstacle);
        }
    }
    
    isPositionOccupied(x, y) {
        // Check snake
        for (let segment of this.snake) {
            if (segment.x === x && segment.y === y) return true;
        }
        // Check food
        if (this.food.x === x && this.food.y === y) return true;
        // Check special food
        if (this.specialFood && this.specialFood.x === x && this.specialFood.y === y) return true;
        // Check obstacles
        for (let obstacle of this.obstacles) {
            if (obstacle.x === x && obstacle.y === y) return true;
        }
        return false;
    }
    
    setupEventListeners() {
        // Button events
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.resetGame());
        
        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;
        
        const key = e.key.toLowerCase();
        
        // Prevent reverse direction
        switch (key) {
            case 'arrowup':
            case 'w':
                if (this.dy !== 1) {
                    this.dx = 0;
                    this.dy = -1;
                }
                break;
            case 'arrowdown':
            case 's':
                if (this.dy !== -1) {
                    this.dx = 0;
                    this.dy = 1;
                }
                break;
            case 'arrowleft':
            case 'a':
                if (this.dx !== 1) {
                    this.dx = -1;
                    this.dy = 0;
                }
                break;
            case 'arrowright':
            case 'd':
                if (this.dx !== -1) {
                    this.dx = 1;
                    this.dy = 0;
                }
                break;
            case ' ':
            case 'p':
                this.togglePause();
                break;
        }
    }
    
    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.gamePaused = false;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        // Start with right direction
        this.dx = 1;
        this.dy = 0;
        
        this.gameLoop();
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        this.pauseBtn.textContent = this.gamePaused ? 'Resume' : 'Pause';
        
        if (!this.gamePaused) {
            this.gameLoop();
        }
    }
    
    resetGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.snake = [{ x: 10, y: 10 }];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.currentStage = 1;
        this.stageProgress = 0;
        this.gameSpeed = 150;
        this.specialFood = null;
        this.obstacles = [];
        
        this.initializeStage();
        this.updateDisplay();
        this.draw();
        
        // Reset UI
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = 'Pause';
        this.gameOverElement.classList.add('hidden');
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        setTimeout(() => {
            this.update();
            this.draw();
            
            if (this.gameRunning) {
                this.gameLoop();
            }
        }, this.gameSpeed);
    }
    
    update() {
        // Move snake head
        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };
        
        // Check wall collision
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // Check self collision
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        // Check obstacle collision
        for (let obstacle of this.obstacles) {
            if (head.x === obstacle.x && head.y === obstacle.y) {
                this.gameOver();
                return;
            }
        }
        
        this.snake.unshift(head);
        
        // Check regular food collision
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.stageProgress += 10;
            this.generateFood();
            this.checkStageProgression();
            this.updateDisplay();
        }
        // Check special food collision
        else if (this.specialFood && head.x === this.specialFood.x && head.y === this.specialFood.y) {
            this.score += 25;
            this.stageProgress += 25;
            this.specialFood = null;
            this.checkStageProgression();
            this.updateDisplay();
        }
        else {
            this.snake.pop();
        }
        
        // Generate special food occasionally
        this.maybeGenerateSpecialFood();
    }
    
    checkStageProgression() {
        const pointsNeeded = this.currentStage * 100;
        if (this.stageProgress >= pointsNeeded && this.currentStage < 5) {
            this.advanceStage();
        }
    }
    
    advanceStage() {
        this.currentStage++;
        this.stageProgress = 0;
        this.showStageTransition();
        setTimeout(() => {
            this.initializeStage();
        }, 2000);
    }
    
    showStageTransition() {
        this.gamePaused = true;
        // Stage transition will be handled in the draw method
    }
    
    maybeGenerateSpecialFood() {
        if (!this.specialFood && Math.random() < this.stages[this.currentStage].specialFoodChance / 100) {
            this.generateSpecialFood();
        }
    }
    
    generateSpecialFood() {
        let newSpecialFood;
        do {
            newSpecialFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.isPositionOccupied(newSpecialFood.x, newSpecialFood.y));
        
        this.specialFood = newSpecialFood;
        
        // Remove special food after 10 seconds
        setTimeout(() => {
            this.specialFood = null;
        }, 10000);
    }
    
    generateFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.isPositionOccupied(newFood.x, newFood.y));
        
        this.food = newFood;
    }
    
    draw() {
        const stage = this.stages[this.currentStage];
        
        // Clear canvas with stage-themed background
        this.drawBackground(stage.theme);
        
        // Draw obstacles
        this.drawObstacles(stage.theme);
        
        // Draw snake
        this.drawSnake();
        
        // Draw regular food
        this.drawFood();
        
        // Draw special food
        if (this.specialFood) {
            this.drawSpecialFood();
        }
        
        // Draw grid lines (subtle)
        this.drawGrid();
        
        // Draw stage info
        this.drawStageInfo();
        
        // Draw stage transition if needed
        if (this.gamePaused && this.currentStage > 1) {
            this.drawStageTransition();
        }
    }
    
    drawBackground(theme) {
        const backgrounds = {
            green: '#2d5016',
            yellow: '#8b6914',
            blue: '#1e3a8a',
            darkgreen: '#14532d',
            red: '#7f1d1d'
        };
        this.ctx.fillStyle = backgrounds[theme] || '#2d3748';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawObstacles(theme) {
        const obstacleColors = {
            green: '#8b5cf6',
            yellow: '#f59e0b',
            blue: '#06b6d4',
            darkgreen: '#84cc16',
            red: '#f97316'
        };
        
        this.ctx.fillStyle = obstacleColors[theme] || '#6b7280';
        for (let obstacle of this.obstacles) {
            this.ctx.fillRect(
                obstacle.x * this.gridSize + 2,
                obstacle.y * this.gridSize + 2,
                this.gridSize - 4,
                this.gridSize - 4
            );
        }
    }
    
    drawSnake() {
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            
            // Snake head is slightly different color
            if (i === 0) {
                this.ctx.fillStyle = '#22c55e';
            } else {
                this.ctx.fillStyle = '#16a34a';
            }
            
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        }
    }
    
    drawFood() {
        this.ctx.fillStyle = '#dc2626';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 1,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
    }
    
    drawSpecialFood() {
        // Animated special food
        const time = Date.now() * 0.01;
        const pulse = Math.sin(time) * 0.3 + 0.7;
        
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.beginPath();
        this.ctx.arc(
            this.specialFood.x * this.gridSize + this.gridSize / 2,
            this.specialFood.y * this.gridSize + this.gridSize / 2,
            (this.gridSize / 2 - 1) * pulse,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        
        // Add sparkle effect
        this.ctx.fillStyle = '#fef3c7';
        this.ctx.beginPath();
        this.ctx.arc(
            this.specialFood.x * this.gridSize + this.gridSize / 2,
            this.specialFood.y * this.gridSize + this.gridSize / 2,
            (this.gridSize / 4) * pulse,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawStageInfo() {
        const stage = this.stages[this.currentStage];
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.font = '14px Arial';
        this.ctx.fillText(`Stage ${this.currentStage}: ${stage.name}`, 10, 25);
        
        // Progress bar
        const progressWidth = 100;
        const progressHeight = 8;
        const progress = this.stageProgress / (this.currentStage * 100);
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(10, 35, progressWidth, progressHeight);
        
        this.ctx.fillStyle = '#22c55e';
        this.ctx.fillRect(10, 35, progressWidth * progress, progressHeight);
    }
    
    drawStageTransition() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(
            `Stage ${this.currentStage}: ${this.stages[this.currentStage].name}`,
            this.canvas.width / 2,
            this.canvas.height / 2
        );
        
        this.ctx.font = '16px Arial';
        this.ctx.fillText(
            'Get Ready!',
            this.canvas.width / 2,
            this.canvas.height / 2 + 40
        );
        
        this.ctx.textAlign = 'left';
        
        // Resume game after transition
        setTimeout(() => {
            this.gamePaused = false;
        }, 2000);
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
        this.currentStageElement.textContent = this.currentStage;
    }
    
    gameOver() {
        this.gameRunning = false;
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.updateDisplay();
        }
        
        // Show game over screen
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.classList.remove('hidden');
        
        // Reset UI
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = 'Pause';
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});

// Prevent arrow keys from scrolling the page
window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
});