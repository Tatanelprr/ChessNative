let gameState = {
  board: null,
  myColor: null,
  code: null,
};

export function setGameState(state) {
  if (state.board) {
    state.board = state.board.map(row =>
      row.map(cell => {
        if (!cell) return null;
        return { type: String(cell.type), color: String(cell.color) };
      })
    );
  }
  gameState = { ...gameState, ...state };
}

export function getGameState() {
  return gameState;
}