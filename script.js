let gameMuted = localStorage.getItem("snakeMuted") === "true";

const loadingScreen = document.getElementById('LoadingScreen');
const loadBar = document.getElementById('loadBar');
const loadPercent = document.getElementById('loadPercent');
const imageURLs = [
    'snake-food.png', // food image
    'LoadingScreen.png' // loading image
];

let loaded = 0;
const total = imageURLs.length + 1; // images + theme audio

function updateProgress() {
        loaded++;
        const pct = Math.round((loaded / total) * 100);
        loadBar.style.width = pct + '%';
        loadPercent.textContent = pct + '%';



    if (loaded >= total) {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            startMenu.classList.remove('hidden');
        // Browser requires a click before audio can play
            document.addEventListener('click', function firstClick() {
                document.removeEventListener('click', firstClick);
            document.getElementById('muteBtn').textContent = gameMuted ? '🔇' : '🔊';
            if (!gameMuted) checkMenuMusic();

        }, { once: true });
    }, 500);
}

    }

    // Preload images into RAM
imageURLs.forEach(url => {
        const img = new Image();
        img.onload = updateProgress;
        img.onerror = updateProgress;
        img.src = url;
    });

    // Preload audio into RAM
const audioEl = document.getElementById('themeMusic');
audioEl.preload = 'auto';

const onCanPlay = () => {
        audioEl.removeEventListener('canplaythrough', onCanPlay);
        updateProgress();
};
audioEl.addEventListener('canplaythrough', onCanPlay);
if (audioEl.readyState >= 4) updateProgress();

const gameWindow = document.querySelector('#gameWindow');
const ctx = gameWindow.getContext('2d');
let G_WindowWidth;
let G_WindowHeight;
const snakeColor = 'rgb(8, 125, 155)'; // Color of the snake head.
const snakeBodyColor = 'rgb(16, 67, 100)'; //Snake body color.

const foodImg = new Image();
foodImg.src = 'snake-food.png'; // Snake food image 

const snakeSize = 25;// Speed of the snake.

let highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
let xVelocity = snakeSize;
let yVelocity = 0;
let running = false;
let gameSpeed = 140;

const PointValue = document.querySelector('#PointValue');
let points = 0;


let Snake_foodX;
let Snake_foodY;

let snakeSizesArray = [
    { x: snakeSize * 5, y:0 },
    { x: snakeSize * 4, y:0 },
    { x: snakeSize * 3, y:0 },
    { x: snakeSize * 2, y:0 },
    { x: snakeSize, y:0 },
    { x: 0, y:0 }
];





function resizeCanvas() {
    const container = document.querySelector('#Game_PlayArea');
    const maxWidth = container.clientWidth - 30;
    const maxHeight = window.innerHeight - 200; // More space for UI
    const maxSize = Math.min(maxWidth, maxHeight);
    const size = Math.max(Math.floor(maxSize / snakeSize) * snakeSize, snakeSize * 10); // Min 10 cells
    
    gameWindow.width = size;
    gameWindow.height = size;
    G_WindowWidth = size;
    G_WindowHeight = size;
}



resizeCanvas();
window.addEventListener('resize', resizeCanvas);


// This is for generating food at a random place on the canvas, ensuring it aligns with the grid and doesn't spawn on the snake.
function createFood() {
    function generateFoodPosition(Food_x, Food_y) {
        return Math.round((Math.random() * (Food_y - Food_x) + Food_x) / snakeSize) * snakeSize;
    }
    do {
        Snake_foodX = generateFoodPosition(0, G_WindowWidth - snakeSize);
        Snake_foodY = generateFoodPosition(0, G_WindowHeight - snakeSize);
    } while (snakeSizesArray.some(seg => seg.x === Snake_foodX && seg.y === Snake_foodY));
}



// Draw food as an image.
function drawFood() {
    const padding = 4; // Snake food size.
    ctx.drawImage(foodImg, Snake_foodX - padding, Snake_foodY - padding, snakeSize + padding * 2, snakeSize + padding * 2);
}

function nextTick() {
    if (running) {
        setTimeout(() => {
            directionChanged = false;
            clearWindow();
            drawFood();
            moveSnake();
            drawSnake();
            checkGameOver();
            displayPoints();
            nextTick();
        }, gameSpeed);
    }
}


function drawSnake() {
    for (let i = 0; i < snakeSizesArray.length; i++) {
        if (i === 0) {
            // Head as circle
            const cx = snakeSizesArray[i].x + snakeSize / 2;
            const cy = snakeSizesArray[i].y + snakeSize / 2;
            ctx.beginPath();
            ctx.arc(cx, cy, snakeSize / 2, 0, Math.PI * 2);
            ctx.fillStyle = snakeColor;
            ctx.fill();
            ctx.strokeStyle = '#000000';
            ctx.stroke();

            // Eyes based on direction
            const eyeR = 3;
            const pupilR = 1.5;
            const eyeOffset = 5;
            let e1x = cx, e1y = cy, e2x = cx, e2y = cy;
            if (xVelocity > 0) {         // right
                e1x = cx + eyeOffset; e1y = cy - 5;
                e2x = cx + eyeOffset; e2y = cy + 5;
            } else if (xVelocity < 0) {  // left
                e1x = cx - eyeOffset; e1y = cy - 5;
                e2x = cx - eyeOffset; e2y = cy + 5;
            } else if (yVelocity < 0) {  // up
                e1x = cx - 5; e1y = cy - eyeOffset;
                e2x = cx + 5; e2y = cy - eyeOffset;
            } else {                      // down
                e1x = cx - 5; e1y = cy + eyeOffset;
                e2x = cx + 5; e2y = cy + eyeOffset;
            }
            // White of eyes
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(e1x, e1y, eyeR, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(e2x, e2y, eyeR, 0, Math.PI * 2); ctx.fill();
            // Pupils
            ctx.fillStyle = '#000'; //pupil color.
            ctx.beginPath(); ctx.arc(e1x, e1y, pupilR, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(e2x, e2y, pupilR, 0, Math.PI * 2); ctx.fill();
        } else {
            const bx = snakeSizesArray[i].x + snakeSize / 2;
            const by = snakeSizesArray[i].y + snakeSize / 2;
            ctx.beginPath();
            ctx.arc(bx, by, snakeSize / 2, 0, Math.PI * 2);
            ctx.fillStyle = snakeBodyColor;
            ctx.fill();
            ctx.strokeStyle = '#000000'; // Border color for body segments
            ctx.stroke();
        }
    }
}



function moveSnake() {
    const head = { x: snakeSizesArray[0].x + xVelocity, y: snakeSizesArray[0].y + yVelocity };
    snakeSizesArray.unshift(head);
    // Remove last segment unless just eaten food
    if (head.x === Snake_foodX && head.y === Snake_foodY) {
        points += 1;
        PointValue.classList.remove('score-flash');
        void PointValue.offsetWidth; // force reflow to restart animation
        PointValue.classList.add('score-flash');

        playEatSound();
        createFood();
    } else {
        snakeSizesArray.pop();
    }
}


function clearWindow() {
    ctx.fillStyle = "#71817aa2"; // The main playground background color.
    ctx.fillRect(0, 0, G_WindowWidth, G_WindowHeight);
}

// Change direction based on key press
let directionChanged = false;

document.addEventListener('keydown', function(event) {
    if (!running || paused) return;
    if (directionChanged) return;

    const goingUp = yVelocity === -snakeSize;
    const goingDown = yVelocity === snakeSize;
    const goingRight = xVelocity === snakeSize;
    const goingLeft = xVelocity === -snakeSize;

    switch (event.key) {
        case "ArrowLeft":
            event.preventDefault();
            if (!goingRight) { xVelocity = -snakeSize; yVelocity = 0; directionChanged = true; }
            break;
        case "ArrowUp":
            event.preventDefault();
            if (!goingDown) { xVelocity = 0; yVelocity = -snakeSize; directionChanged = true; }
            break;
        case "ArrowRight":
            event.preventDefault();
            if (!goingLeft) { xVelocity = snakeSize; yVelocity = 0; directionChanged = true; }
            break;
        case "ArrowDown":
            event.preventDefault();
            if (!goingUp) { xVelocity = 0; yVelocity = snakeSize; directionChanged = true; }
            break;
    }
});



function checkGameOver() {
    const head = snakeSizesArray[0];

    // Wall collision
    if (
        head.x < 0 || head.x >= G_WindowWidth || head.y < 0 || head.y >= G_WindowHeight
    ) {
        running = false;
        showGameOver();
        return;
    }
    // Self collision
    for (let i = 1; i < snakeSizesArray.length; i++) {
        if (head.x === snakeSizesArray[i].x && head.y === snakeSizesArray[i].y) {
            running = false;
            showGameOver();
            return;
        }
    }
}



function displayPoints() {
    PointValue.textContent = points;
document.querySelector('#HighScoreValue').textContent = highScore;
}



function startGame() { // Start a new game
    document.querySelector('#StartMenu').classList.add('hidden');
    
    document.querySelector('#Game_PlayArea').classList.remove('hidden');

    resizeCanvas();

    if (points > highScore) {
        highScore = points;
        localStorage.setItem('snakeHighScore', highScore); // Store high score in local storage
    }
    
    points = 0;
    xVelocity = snakeSize;
    yVelocity = 0;
    snakeSizesArray = [
        { x: snakeSize * 5, y:0 },
        { x: snakeSize * 4, y:0 },
        { x: snakeSize * 3, y:0 },
        { x: snakeSize * 2, y:0 },
        { x: snakeSize, y:0 },
        { x: 0, y:0 }
    ];
    createFood();
    running = true;
    nextTick();
}


function resetGame() { // Reset for new game
    points = 0;
    highScore = 0;
    localStorage.setItem('snakeHighScore', highScore);
    PointValue.textContent = points;
    xVelocity = snakeSize;
    yVelocity = 0;
    snakeSizesArray = [
        { x: snakeSize * 5, y:0 },
        { x: snakeSize * 4, y:0 },
        { x: snakeSize * 3, y:0 },
        { x: snakeSize * 2, y:0 },
        { x: snakeSize, y:0 },
        { x: 0, y:0 }
    ];
    createFood();
    running = true;
    nextTick();
}


const startMenu = document.querySelector('#StartMenu');
const playButton = document.querySelector('#PlayButton');
const menuHighScore = document.querySelector('#MenuHighScore');


menuHighScore.textContent = highScore;

playButton.addEventListener('click', function() {
    startMenu.classList.add('hidden');
    startGame();
});

const gameOverMenu = document.querySelector('#GameOverMenu');
const finalScore = document.querySelector('#FinalScore');
const gameOverHighScore = document.querySelector('#GameOverHighScore');
const restartBtn = document.querySelector('#RestartButton');
const resetScoreBtn = document.querySelector('#ResetScoreButton');



function showGameOver() {
    playGameOverSound();
    pauseMenu.classList.add('hidden');
    paused = false;
    running = false;
    if (points > highScore) {
        highScore = points;
        localStorage.setItem('snakeHighScore', highScore);
    }
    finalScore.textContent = points;
    gameOverHighScore.textContent = highScore;
    menuHighScore.textContent = highScore;
    gameOverMenu.classList.remove('hidden');

}

restartBtn.addEventListener('click', function() {
    gameOverMenu.classList.add('hidden');
    startGame();
});

resetScoreBtn.addEventListener('click', function() {
    highScore = 0;
    localStorage.setItem('snakeHighScore', 0);
    menuHighScore.textContent = '0';
    alert('High score has been reset!');
});

// Return to menu function - used by both pause and game over menus
function returnToMenu() {
    running = false;
    paused = false;
    points = 0;
    PointValue.textContent = '0';
    xVelocity = snakeSize;
    yVelocity = 0;
    pauseMenu.classList.add('hidden');
    gameOverMenu.classList.add('hidden');
    document.querySelector('#Game_PlayArea').classList.add('hidden');
    document.querySelector('#StartMenu').classList.remove('hidden');
    menuHighScore.textContent = highScore;
    checkMenuMusic();
}

// Return to menu for any button that has the class 'return-menu-btn'
document.getElementById('ReturnToMenuButton').addEventListener('click', returnToMenu);
document.querySelector('#RefreshPageButton').addEventListener('click', returnToMenu);





// Touch controls - add after the resize listener
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

const minSwipeDistance = 30; // Minimum swipe distance in pixels

gameWindow.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
    e.preventDefault();
}, { passive: false });

gameWindow.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
    e.preventDefault();
}, { passive: false });

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Check if swipe is long enough
    if (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
        return;
    }
    
    // Determine swipe direction (horizontal vs vertical)
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Horizontal swipe
        if (deltaX > 0 && xVelocity !== -snakeSize) {
            // Swipe right
            xVelocity = snakeSize;
            yVelocity = 0;
        } else if (deltaX < 0 && xVelocity !== snakeSize) {
            // Swipe left
            xVelocity = -snakeSize;
            yVelocity = 0;
        }
    } else {
        // Vertical swipe
        if (deltaY > 0 && yVelocity !== -snakeSize) {
            // Swipe down
            xVelocity = 0;
            yVelocity = snakeSize;
        } else if (deltaY < 0 && yVelocity !== snakeSize) {
            // Swipe up
            xVelocity = 0;
            yVelocity = -snakeSize;
        }
    }
}


const pauseMenu = document.querySelector('#PauseMenu');
const resumeBtn = document.querySelector('#ResumeButton');
let paused = false;

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && running && !paused) {
        playPauseSound();
        paused = true;
        running = false;
        pauseMenu.classList.remove('hidden');
    } else if (e.key === 'Escape' && paused) {
        resumeGame();
    }
});

resumeBtn.addEventListener('click', resumeGame);

function resumeGame() {
    playResumeSound();
    paused = false;
    running = true;
    pauseMenu.classList.add('hidden');
    nextTick();
}

// --- Theme music for Start and Game Over menus ---
const themeMusic = document.getElementById('themeMusic');
// --- Volume slider logic ---
const volumeSlider = document.getElementById('volumeSlider');
const volumeValue = document.getElementById('volumeValue');
const savedVolume = localStorage.getItem('snakeVolume');

if (savedVolume !== null) {
    volumeSlider.value = savedVolume;
    volumeValue.textContent = savedVolume + '%';
}

function applyVolume() {
    const vol = volumeSlider.value / 100;
    if (themeMusic) themeMusic.volume = vol;
    // Apply to any other audio elements here too
}

volumeSlider.addEventListener('input', () => {
    volumeValue.textContent = volumeSlider.value + '%';
    localStorage.setItem('snakeVolume', volumeSlider.value);
    applyVolume();
});

// Apply saved volume on load
applyVolume();

function playThemeMusic() {
    if (themeMusic) {
        themeMusic.currentTime = 0;
        themeMusic.volume = (volumeSlider ? volumeSlider.value : 50) / 100;
        themeMusic.play().catch(err => console.log("Autoplay blocked:", err));
    }
}



function stopThemeMusic() {
    if (themeMusic) {
        themeMusic.pause();
        themeMusic.currentTime = 0;
    }
}

// Show/hide menu music logic
const startMenuDiv = document.getElementById('StartMenu');
const gameOverMenuDiv = document.getElementById('GameOverMenu');

function checkMenuMusic() {
    if (gameMuted) { stopThemeMusic(); return; }
    if (
        (startMenuDiv && !startMenuDiv.classList.contains('hidden')) ||
        (gameOverMenuDiv && !gameOverMenuDiv.classList.contains('hidden'))
    ) {
        playThemeMusic();
    } else {
        stopThemeMusic();
    }
}



// Observe menu visibility changes
const menuObserver = new MutationObserver(checkMenuMusic);
if (startMenuDiv) menuObserver.observe(startMenuDiv, { attributes: true, attributeFilter: ['class'] });
if (gameOverMenuDiv) menuObserver.observe(gameOverMenuDiv, { attributes: true, attributeFilter: ['class'] });

// Also check on page load

function toggleMute() {
    gameMuted = !gameMuted;
    localStorage.setItem("snakeMuted", gameMuted);
    document.getElementById('muteBtn').textContent = gameMuted ? '🔇' : '🔊';
    if (gameMuted && themeMusic) themeMusic.pause();
    else checkMenuMusic();
}


// --- End theme music ---

// Fullscreen toggle with F key
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(err => {
      console.warn('Fullscreen request failed:', err);
    });
  } else {
    document.exitFullscreen();
  }
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'F11' || e.key === 'f' || e.key === 'F') {
    e.preventDefault();
    if (window.appApi && window.appApi.toggleFullscreen) {
      window.appApi.toggleFullscreen();
    } else {
      toggleFullscreen(); // fallback for browser
    }
  }
});

document.getElementById('ExitButton').addEventListener('click', function() {
    if (window.appApi && window.appApi.exitApp) {
        window.appApi.exitApp();
    } else {
        window.close();
    }
});

let settingsOpenedFrom = 'start';

// --- Settings Menu ---
const settingsBtn = document.getElementById('SettingsButton');
const settingsMenu = document.getElementById('SettingsMenu');
const settingsBackBtn = document.getElementById('SettingsBackButton');
const resolutionSelect = document.getElementById('resolutionSelect');
const difficultySelect = document.getElementById('difficultySelect');

// Load saved settings
const savedRes = localStorage.getItem('snakeResolution');
const savedDiff = localStorage.getItem('snakeDifficulty');
const savedVol = localStorage.getItem('snakeVolume');
if (savedRes) resolutionSelect.value = savedRes;
if (savedDiff) difficultySelect.value = savedDiff;
if (savedVol !== null) { volumeSlider.value = savedVol; volumeValue.textContent = savedVol + '%'; }

// Open settings from Start Menu
settingsBtn.addEventListener('click', () => {
    settingsOpenedFrom = 'start';
    document.getElementById('StartMenu').classList.add('hidden');
    settingsMenu.classList.remove('hidden');
});

// Open settings from Pause Menu
document.getElementById('PauseSettingsButton').addEventListener('click', () => {
    settingsOpenedFrom = 'pause';
    pauseMenu.classList.add('hidden');
    settingsMenu.classList.remove('hidden');
});

// Open settings from Game Over Menu
document.getElementById('GameOverSettingsButton').addEventListener('click', () => {
    settingsOpenedFrom = 'gameover';
    gameOverMenu.classList.add('hidden');
    settingsMenu.classList.remove('hidden');
});

// Back button — return to whichever menu opened settings
settingsBackBtn.addEventListener('click', () => {
    settingsMenu.classList.add('hidden');
    if (settingsOpenedFrom === 'pause') {
        pauseMenu.classList.remove('hidden');
    } else if (settingsOpenedFrom === 'gameover') {
        gameOverMenu.classList.remove('hidden');
    } else {
        document.getElementById('StartMenu').classList.remove('hidden');
    }
});


// Resolution → tell Electron to resize
resolutionSelect.addEventListener('change', () => {
    const val = resolutionSelect.value;
    localStorage.setItem('snakeResolution', val);
    const [w, h] = val.split('x').map(Number);
    if (window.appApi && window.appApi.setResolution) {
        window.appApi.setResolution(w, h);
    }
});

// Difficulty → adjust game speed
const difficultyMap = { easy: 160, medium: 90, hard: 50 };
difficultySelect.addEventListener('change', () => {
    const val = difficultySelect.value;
    localStorage.setItem('snakeDifficulty', val);
    gameSpeed = difficultyMap[val] || 100;
});
// Apply on load
if (savedDiff && difficultyMap[savedDiff]) gameSpeed = difficultyMap[savedDiff];
