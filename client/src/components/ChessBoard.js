import { View, TouchableOpacity, Dimensions } from 'react-native';
import ChessPiece from './ChessPiece';

export default function ChessBoard({ board, selectedCell, validMoves, onCellPress, myColor, lastMove }) {
  const screenWidth = Dimensions.get('window').width;
  const SIZE = Math.floor(Number(screenWidth) - 16);
  const CELL = Math.floor(SIZE / 8);

  const rows = myColor === 'black' ? [...Array(8).keys()].reverse() : [...Array(8).keys()];
  const cols = myColor === 'black' ? [...Array(8).keys()].reverse() : [...Array(8).keys()];

  const dotSize = Math.floor(CELL * 0.3);
  const captureSize = Math.floor(CELL * 0.9);

  function getCellColor(row, col) {
    const isLight = (row + col) % 2 === 0;
    const isSelected = selectedCell?.row === row && selectedCell?.col === col;
    const isLastMove = lastMove && (
      (lastMove.from.row === row && lastMove.from.col === col) ||
      (lastMove.to.row === row && lastMove.to.col === col)
    );
    if (isSelected) return '#f6f669';
    if (isLastMove) return isLight ? '#cdd26a' : '#aaa23a';
    return isLight ? '#f0d9b5' : '#b58863';
  }

  return (
    <View style={{ width: SIZE, height: SIZE, flexDirection: 'row', flexWrap: 'wrap' }}>
      {rows.map(row =>
        cols.map(col => {
          const isValid = validMoves.some(m => m.row === row && m.col === col);
          const piece = board[row][col];
          return (
            <TouchableOpacity
              key={`${row}-${col}`}
              style={{
                width: CELL,
                height: CELL,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: getCellColor(row, col),
              }}
              onPress={() => onCellPress(row, col)}
            >
              {isValid && !piece && (
                <View style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: Math.floor(dotSize / 2),
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  position: 'absolute',
                }} />
              )}
              {isValid && piece && (
                <View style={{
                  width: captureSize,
                  height: captureSize,
                  borderRadius: Math.floor(captureSize / 2),
                  borderWidth: 4,
                  borderColor: 'rgba(0,0,0,0.3)',
                  backgroundColor: 'transparent',
                  position: 'absolute',
                }} />
              )}
              {piece && <ChessPiece piece={piece} size={CELL} />}
            </TouchableOpacity>
          );
        })
      )}
    </View>
  );
}