const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let board, player, over;

function start() {
  board = Array(9).fill('');
  player = 'X';
  over = false;
  statusEl.textContent = "X's turn";
  boardEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.onclick = () => play(i, cell);
    boardEl.appendChild(cell);
  }
}

function play(i, cell) {
  if (over || board[i]) return;
  board[i] = player;
  cell.textContent = player;

  const win = lines.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
  if (win) {
    win.forEach(j => boardEl.children[j].classList.add('win'));
    statusEl.textContent = `${player} wins!`;
    over = true;
  } else if (board.every(Boolean)) {
    statusEl.textContent = "It's a draw";
    over = true;
  } else {
    player = player === 'X' ? 'O' : 'X';
    statusEl.textContent = `${player}'s turn`;
  }
}

document.getElementById('reset').onclick = start;
start();
