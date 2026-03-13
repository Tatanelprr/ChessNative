export function getValidMoves(board, row, col, lastMove = null) {
  const piece = board[row][col];
  if (!piece) return [];

  let moves = [];
  switch (piece.type) {
    case 'P': moves = getPawnMoves(board, row, col, piece.color, lastMove); break;
    case 'R': moves = getRookMoves(board, row, col, piece.color); break;
    case 'N': moves = getKnightMoves(board, row, col, piece.color); break;
    case 'B': moves = getBishopMoves(board, row, col, piece.color); break;
    case 'Q': moves = [...getRookMoves(board, row, col, piece.color), ...getBishopMoves(board, row, col, piece.color)]; break;
    case 'K': moves = getKingMoves(board, row, col, piece.color); break;
    default: return [];
  }

  // Filtre les mouvements qui laissent le roi en échec
  return moves.filter(move => {
    const newBoard = simulateMove(board, { row, col }, move);
    return !isInCheck(newBoard, piece.color);
  });
}

function simulateMove(board, from, to) {
  const newBoard = board.map(r => [...r]);
  const piece = { ...newBoard[from.row][from.col] };
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;
  if (to.enPassant) newBoard[from.row][to.col] = null;
  return newBoard;
}

function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
function isEmpty(board, r, c) { return inBounds(r, c) && !board[r][c]; }
function isEnemy(board, r, c, color) { return inBounds(r, c) && board[r][c] && board[r][c].color !== color; }

function getPawnMoves(board, row, col, color, lastMove) {
  const moves = [];
  const dir = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;

  if (isEmpty(board, row + dir, col)) {
    moves.push({ row: row + dir, col });
    if (row === startRow && isEmpty(board, row + 2 * dir, col)) {
      moves.push({ row: row + 2 * dir, col });
    }
  }
  [-1, 1].forEach(dc => {
    if (isEnemy(board, row + dir, col + dc, color)) {
      moves.push({ row: row + dir, col: col + dc });
    }
  });
  if (lastMove) {
    const { piece, from, to } = lastMove;
    if (piece && piece.type === 'P' &&
        Math.abs(from.row - to.row) === 2 &&
        to.row === row &&
        Math.abs(to.col - col) === 1) {
      moves.push({ row: row + dir, col: to.col, enPassant: true });
    }
  }
  return moves;
}

function slide(board, row, col, color, dirs) {
  const moves = [];
  for (const [dr, dc] of dirs) {
    let r = row + dr, c = col + dc;
    while (inBounds(r, c)) {
      if (board[r][c]) {
        if (board[r][c].color !== color) moves.push({ row: r, col: c });
        break;
      }
      moves.push({ row: r, col: c });
      r += dr; c += dc;
    }
  }
  return moves;
}

function getRookMoves(board, row, col, color) {
  return slide(board, row, col, color, [[1,0],[-1,0],[0,1],[0,-1]]);
}

function getBishopMoves(board, row, col, color) {
  return slide(board, row, col, color, [[1,1],[1,-1],[-1,1],[-1,-1]]);
}

function getKnightMoves(board, row, col, color) {
  const deltas = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
  return deltas
    .filter(([dr, dc]) => inBounds(row+dr, col+dc) && board[row+dr][col+dc]?.color !== color)
    .map(([dr, dc]) => ({ row: row+dr, col: col+dc }));
}

function getKingMoves(board, row, col, color) {
  const deltas = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  return deltas
    .filter(([dr, dc]) => inBounds(row+dr, col+dc) && board[row+dr][col+dc]?.color !== color)
    .map(([dr, dc]) => ({ row: row+dr, col: col+dc }));
}

export function applyMove(board, from, to, promotion = 'Q') {
  const newBoard = board.map(r => [...r]);
  const piece = { ...newBoard[from.row][from.col] };
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;
  if (to.enPassant) newBoard[from.row][to.col] = null;
  if (piece.type === 'P' && (to.row === 0 || to.row === 7)) {
    newBoard[to.row][to.col] = { type: promotion, color: piece.color };
  }
  return newBoard;
}

export function isInCheck(board, color) {
  let kingPos = null;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c]?.type === 'K' && board[r][c]?.color === color)
        kingPos = { row: r, col: c };

  if (!kingPos) return true;

  const enemy = color === 'white' ? 'black' : 'white';
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c]?.color === enemy) {
        const moves = getRawMoves(board, r, c);
        if (moves.some(m => m.row === kingPos.row && m.col === kingPos.col)) return true;
      }
  return false;
}

// Mouvements sans filtrage (pour éviter la récursion infinie dans isInCheck)
function getRawMoves(board, row, col) {
  const piece = board[row][col];
  if (!piece) return [];
  switch (piece.type) {
    case 'P': return getPawnMoves(board, row, col, piece.color, null);
    case 'R': return getRookMoves(board, row, col, piece.color);
    case 'N': return getKnightMoves(board, row, col, piece.color);
    case 'B': return getBishopMoves(board, row, col, piece.color);
    case 'Q': return [...getRookMoves(board, row, col, piece.color), ...getBishopMoves(board, row, col, piece.color)];
    case 'K': return getKingMoves(board, row, col, piece.color);
    default: return [];
  }
}

export function isCheckmate(board, color) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c]?.color === color)
        if (getValidMoves(board, r, c).length > 0) return false;
  return isInCheck(board, color);
}

export function isStalemate(board, color) {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (board[r][c]?.color === color)
        if (getValidMoves(board, r, c).length > 0) return false;
  return !isInCheck(board, color);
}