const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 30;
const COLORS = [
  'cyan', 'blue', 'orange', 'yellow', 'green', 'purple', 'red'
];

const SHAPES = [
  [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
  [[2, 0, 0], [2, 2, 2], [0, 0, 0]], // J
  [[0, 0, 3], [3, 3, 3], [0, 0, 0]], // L
  [[4, 4], [4, 4]], // O
  [[0, 5, 5], [5, 5, 0], [0, 0, 0]], // S
  [[0, 6, 0], [6, 6, 6], [0, 0, 0]], // T
  [[7, 7, 0], [0, 7, 7], [0, 0, 0]]  // Z
];

let board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
let currentPiece = null;
let currentX = 0;
let currentY = 0;
let score = 0;
let gameOver = false;

function createPiece() {
  const shapeIndex = Math.floor(Math.random() * SHAPES.length);
  const shape = SHAPES[shapeIndex];
  const color = COLORS[shapeIndex];

  return { shape, color };
}

function drawBlock(x, y, color) {
  context.fillStyle = color;
  context.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
  context.strokeStyle = '#000';
  context.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
}

function drawBoard() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (board[y][x]) {
        drawBlock(x, y, COLORS[board[y][x] - 1]);
      }
    }
  }
}

function drawPiece() {
  for (let y = 0; y < currentPiece.shape.length; y++) {
    for (let x = 0; x < currentPiece.shape[y].length; x++) {
      if (currentPiece.shape[y][x]) {
        drawBlock(currentX + x, currentY + y, currentPiece.color);
      }
    }
  }
}

function validMove(piece, x, y) {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue;

      const newX = x + c;
      const newY = y + r;

      if (newX < 0 || newX >= COLS || newY >= ROWS) return false;
      if (newY < 0) continue;
      if (board[newY][newX]) return false;
    }
  }
  return true;
}

function rotatePiece() {
  const originalShape = currentPiece.shape;
  const rows = originalShape.length;
  const cols = originalShape[0].length;
  const rotated = Array(cols).fill().map(() => Array(rows).fill(0));

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      rotated[x][rows - 1 - y] = originalShape[y][x];
    }
  }

  if (validMove({ shape: rotated }, currentX, currentY)) {
    currentPiece.shape = rotated;
  }
}

function mergePiece() {
  for (let y = 0; y < currentPiece.shape.length; y++) {
    for (let x = 0; x < currentPiece.shape[y].length; x++) {
      if (currentPiece.shape[y][x]) {
        board[currentY + y][currentX + x] = COLORS.indexOf(currentPiece.color) + 1;
      }
    }
  }
}

function clearLines() {
  let linesCleared = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(cell => cell !== 0)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(0));
      linesCleared++;
      y++;
    }
  }

  if (linesCleared > 0) {
    score += linesCleared * linesCleared * 100;
    scoreElement.textContent = score;
  }
}

function newPiece() {
  currentPiece = createPiece();
  currentX = Math.floor(COLS / 2) - Math.floor(currentPiece.shape[0].length / 2);
  currentY = 0;

  if (!validMove(currentPiece, currentX, currentY)) {
    gameOver = true;
    alert('Game Over! Your score: ' + score);
    resetGame();
  }
}

function resetGame() {
  board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
  score = 0;
  scoreElement.textContent = score;
  gameOver = false;
  newPiece();
}

function moveDown() {
  if (validMove(currentPiece, currentX, currentY + 1)) {
    currentY++;
  } else {
    mergePiece();
    clearLines();
    newPiece();
  }
}

function moveLeft() {
  if (validMove(currentPiece, currentX - 1, currentY)) {
    currentX--;
  }
}

function moveRight() {
  if (validMove(currentPiece, currentX + 1, currentY)) {
    currentX++;
  }
}

function drop() {
  while (validMove(currentPiece, currentX, currentY + 1)) {
    currentY++;
  }
  moveDown();
}

function update() {
  if (gameOver) return;

  moveDown();
  drawBoard();
  drawPiece();
}

function init() {
  canvas.width = COLS * BLOCK_SIZE;
  canvas.height = ROWS * BLOCK_SIZE;
  newPiece();

  setInterval(update, 500);

  document.addEventListener('keydown', event => {
    if (gameOver) return;

    switch (event.key) {
      case 'ArrowLeft':
        moveLeft();
        break;
      case 'ArrowRight':
        moveRight();
        break;
      case 'ArrowDown':
        moveDown();
        break;
      case 'ArrowUp':
        rotatePiece();
        break;
      case ' ':
        drop();
        break;
    }
  });
}

init();