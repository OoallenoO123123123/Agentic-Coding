// --- 音效系統 (Web Audio API) ---
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playSound(type) {
    if (!audioCtx || audioCtx.state === 'suspended') return;
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    switch (type) {
        case 'move':
            osc.type = 'square';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
            break;
        case 'rotate':
            osc.type = 'square';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
            break;
        case 'drop':
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
            break;
        case 'clear':
            osc.type = 'square';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.setValueAtTime(600, now + 0.1);
            osc.frequency.setValueAtTime(800, now + 0.2);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
            break;
        case 'gameover':
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 1);
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1);
            osc.start(now);
            osc.stop(now + 1);
            break;
    }
}

// --- 遊戲核心 ---
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-piece');
const nextCtx = nextCanvas.getContext('2d');

const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 30;

ctx.scale(BLOCK_SIZE, BLOCK_SIZE);

// 定義主題顏色
const THEMES = {
    neon: [
        null,
        '#00f3ff', // 1: I - Cyan
        '#0055ff', // 2: J - Blue
        '#ff7f00', // 3: L - Orange
        '#ffff00', // 4: O - Yellow
        '#00ff00', // 5: S - Green
        '#ff00ff', // 6: T - Purple
        '#ff0000'  // 7: Z - Red
    ],
    cyberpunk: [
        null,
        '#00ffff', // I
        '#ff00ff', // J
        '#ff9900', // L
        '#ffff00', // O
        '#00ff00', // S
        '#ff0033', // T
        '#cc00ff'  // Z
    ],
    gameboy: [
        null,
        '#8bac0f',
        '#9bbc0f',
        '#8bac0f',
        '#9bbc0f',
        '#8bac0f',
        '#9bbc0f',
        '#8bac0f'
    ]
};

let COLORS = THEMES.neon;

// 定義方塊形狀矩陣
const PIECES = [
    [],
    [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]], // I
    [[2,0,0], [2,2,2], [0,0,0]], // J
    [[0,0,3], [3,3,3], [0,0,0]], // L
    [[4,4], [4,4]], // O
    [[0,5,5], [5,5,0], [0,0,0]], // S
    [[0,6,0], [6,6,6], [0,0,0]], // T
    [[7,7,0], [0,7,7], [0,0,0]]  // Z
];

let board = [];
let piece = null;
let nextPiece = null;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let animationId;
let score = 0;
let linesCleared = 0;
let level = 1;
let isGameOver = false;

// 建立空網格
function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

// 產生新方塊
function createPiece() {
    const typeId = Math.floor(Math.random() * 7) + 1;
    return {
        matrix: PIECES[typeId],
        pos: { x: Math.floor(COLS / 2) - Math.floor(PIECES[typeId][0].length / 2), y: 0 },
        typeId: typeId
    };
}

// 繪製方塊與邊框(發光效果)
function drawMatrix(matrix, offset, context, blockSize = 1) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const color = COLORS[value];
                context.fillStyle = color;
                context.shadowBlur = 10;
                context.shadowColor = color;
                context.fillRect((x + offset.x) * blockSize, (y + offset.y) * blockSize, blockSize * 0.95, blockSize * 0.95);
                
                // 重置 shadow 避免影響其他繪製
                context.shadowBlur = 0;
                context.strokeStyle = 'rgba(255,255,255,0.5)';
                context.lineWidth = 0.05 * blockSize;
                context.strokeRect((x + offset.x) * blockSize, (y + offset.y) * blockSize, blockSize * 0.95, blockSize * 0.95);
            }
        });
    });
}

function drawNextPiece() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    if (!nextPiece) return;
    
    // 計算置中偏移
    const blockSize = 25;
    const offsetX = (nextCanvas.width / blockSize - nextPiece.matrix[0].length) / 2;
    const offsetY = (nextCanvas.height / blockSize - nextPiece.matrix.length) / 2;
    
    drawMatrix(nextPiece.matrix, { x: offsetX, y: offsetY }, nextCtx, blockSize);
}

function draw() {
    // 清除畫布並重繪背景網格線
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 0.05;
    for (let i = 0; i < COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, ROWS);
        ctx.stroke();
    }
    for (let i = 0; i < ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(COLS, i);
        ctx.stroke();
    }

    drawMatrix(board, { x: 0, y: 0 }, ctx);
    
    if (piece) {
        drawMatrix(piece.matrix, piece.pos, ctx);
    }
}

// 碰撞偵測
function collide(board, player) {
    const m = player.matrix;
    const o = player.pos;
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
               (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

// 將方塊合併到背景網格
function merge(board, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

// 消除行
function sweep() {
    let rowCount = 0;
    outer: for (let y = board.length - 1; y >= 0; --y) {
        for (let x = 0; x < board[y].length; ++x) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }

        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y;
        rowCount++;
    }

    if (rowCount > 0) {
        playSound('clear');
        linesCleared += rowCount;
        // 計分：1行100, 2行300, 3行500, 4行800
        const lineScores = [0, 100, 300, 500, 800];
        score += lineScores[rowCount] * level;
        
        // 每 10 行升一級
        level = Math.floor(linesCleared / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        
        updateScore();
    } else {
        playSound('drop');
    }
}

function updateScore() {
    document.getElementById('score').innerText = score;
    document.getElementById('level').innerText = level;
    document.getElementById('lines').innerText = linesCleared;
}

// 方塊下落
function playerDrop() {
    piece.pos.y++;
    if (collide(board, piece)) {
        piece.pos.y--;
        merge(board, piece);
        sweep();
        resetPiece();
        if (collide(board, piece)) {
            gameOver();
        }
    }
    dropCounter = 0;
}

// 直接下落 (Hard Drop)
function playerHardDrop() {
    while (!collide(board, piece)) {
        piece.pos.y++;
    }
    piece.pos.y--;
    merge(board, piece);
    sweep();
    resetPiece();
    if (collide(board, piece)) {
        gameOver();
    }
    dropCounter = 0;
}

// 方塊左右移動
function playerMove(dir) {
    piece.pos.x += dir;
    if (collide(board, piece)) {
        piece.pos.x -= dir;
    } else {
        playSound('move');
    }
}

// 旋轉矩陣
function rotate(matrix, dir) {
    // 轉置矩陣
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    // 翻轉行
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

// 方塊旋轉與碰撞踢牆處理 (Wall Kick)
function playerRotate(dir) {
    const pos = piece.pos.x;
    let offset = 1;
    rotate(piece.matrix, dir);
    
    while (collide(board, piece)) {
        piece.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > piece.matrix[0].length) {
            rotate(piece.matrix, -dir); // 復原
            piece.pos.x = pos;
            return;
        }
    }
    playSound('rotate');
}

// 重置方塊
function resetPiece() {
    if (!nextPiece) {
        nextPiece = createPiece();
    }
    piece = nextPiece;
    nextPiece = createPiece();
    drawNextPiece();
}

// 遊戲結束
function gameOver() {
    isGameOver = true;
    playSound('gameover');
    cancelAnimationFrame(animationId);
    document.getElementById('final-score').innerText = score;
    document.getElementById('game-over-screen').classList.remove('hidden');
}

// 初始化遊戲狀態
function resetGame() {
    board = createMatrix(COLS, ROWS);
    score = 0;
    linesCleared = 0;
    level = 1;
    dropInterval = 1000;
    isGameOver = false;
    updateScore();
    nextPiece = null;
    resetPiece();
}

// 遊戲主迴圈
function update(time = 0) {
    if (isGameOver) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }

    draw();
    animationId = requestAnimationFrame(update);
}

// 鍵盤控制
document.addEventListener('keydown', event => {
    if (isGameOver) return;
    
    // 初始化音效
    initAudio();

    switch (event.keyCode) {
        case 37: // Left arrow
            playerMove(-1);
            break;
        case 39: // Right arrow
            playerMove(1);
            break;
        case 40: // Down arrow
            playerDrop();
            break;
        case 38: // Up arrow
        case 88: // X
            playerRotate(1);
            break;
        case 90: // Z
            playerRotate(-1);
            break;
        case 32: // Space
            event.preventDefault(); // 避免空白鍵捲動網頁
            playerHardDrop();
            break;
    }
});

// UI 按鈕
document.getElementById('start-btn').addEventListener('click', () => {
    initAudio();
    document.getElementById('start-screen').classList.add('hidden');
    resetGame();
    lastTime = performance.now();
    update();
});

document.getElementById('restart-btn').addEventListener('click', () => {
    initAudio();
    document.getElementById('game-over-screen').classList.add('hidden');
    resetGame();
    lastTime = performance.now();
    update();
});

// 主題切換
document.getElementById('theme-select').addEventListener('change', (e) => {
    const theme = e.target.value;
    document.body.className = theme === 'neon' ? '' : `theme-${theme}`;
    COLORS = THEMES[theme];
    draw();
    drawNextPiece();
});

// 初始化畫面 (不開始遊戲)
resetGame();
draw();
