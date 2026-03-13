const rooms = new Map();

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function initialBoard() {
  const b = Array(8).fill(null).map(() => Array(8).fill(null));
  const backRow = ['R','N','B','Q','K','B','N','R'];
  for (let i = 0; i < 8; i++) {
    b[0][i] = { type: backRow[i], color: 'black' };
    b[1][i] = { type: 'P', color: 'black' };
    b[6][i] = { type: 'P', color: 'white' };
    b[7][i] = { type: backRow[i], color: 'white' };
  }
  return b;
}

function createRoom(playerId) {
  let code;
  do { code = generateCode(); } while (rooms.has(code));
  const room = { code, players: [playerId], board: initialBoard(), turn: 'white', status: 'waiting' };
  rooms.set(code, room);
  return room;
}

function joinRoom(code, playerId) {
  const room = rooms.get(code);
  if (!room) return { success: false, error: 'Room introuvable' };
  if (room.players.length >= 2) return { success: false, error: 'Room pleine' };
  room.players.push(playerId);
  room.status = 'playing';
  return { success: true, room };
}

function makeMove(code, playerId, from, to, promotion = 'Q') {
  const room = rooms.get(code);
  if (!room) return { error: 'Room introuvable' };
  const playerColor = room.players[0] === playerId ? 'white' : 'black';
  if (playerColor !== room.turn) return { error: 'Pas ton tour' };

  const newBoard = room.board.map(r => [...r]);
  const piece = newBoard[from.row][from.col];
  if (!piece || piece.color !== playerColor) return { error: 'Pièce invalide' };

  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  if (to.enPassant) newBoard[from.row][to.col] = null;
  if (piece.type === 'P' && (to.row === 0 || to.row === 7)) {
    newBoard[to.row][to.col] = { type: promotion, color: piece.color };
  }

  room.board = newBoard;
  room.turn = room.turn === 'white' ? 'black' : 'white';

  const hasKing = newBoard.flat().some(p => p && p.type === 'K' && p.color === room.turn);
  if (!hasKing) room.status = playerColor === 'white' ? 'white_wins' : 'black_wins';

  return { board: newBoard, turn: room.turn, status: room.status };
}

function removePlayer(playerId) {
  for (const [code, room] of rooms.entries()) {
    if (room.players.includes(playerId)) {
      rooms.delete(code);
      return code;
    }
  }
  return null;
}

module.exports = { createRoom, joinRoom, makeMove, removePlayer };

function getRoom(code) { return rooms.get(code); }
module.exports = { createRoom, joinRoom, makeMove, removePlayer, getRoom };