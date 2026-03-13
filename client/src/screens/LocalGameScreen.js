import { View, Text, StyleSheet, Alert, Animated } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import ChessBoard from '../components/ChessBoard';
import CapturedPieces from '../components/CapturedPieces';
import MoveHistory from '../components/MoveHistory';
import GameControls from '../components/GameControls';
import { getValidMoves, isInCheck, isCheckmate, isStalemate } from '../engine/chessEngine';

const INITIAL_TIME = 10 * 60;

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

export default function LocalGameScreen({ navigation }) {
  const [board, setBoard] = useState(initialBoard());
  const [turn, setTurn] = useState('white');
  const [selected, setSelected] = useState(null);
  const [validMoves, setValidMoves] = useState([]);
  const [status, setStatus] = useState('playing');
  const [lastMove, setLastMove] = useState(null);
  const [moveHistory, setMoveHistory] = useState([]);
  const [capturedPieces, setCapturedPieces] = useState([]);
  const [whiteTime, setWhiteTime] = useState(INITIAL_TIME);
  const [blackTime, setBlackTime] = useState(INITIAL_TIME);
  const [currentViewColor, setCurrentViewColor] = useState('white');
  const timerRef = useRef(null);
  const checkAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const boardRef = useRef(initialBoard());

  useEffect(() => { boardRef.current = board; }, [board]);

  // Timer
  useEffect(() => {
    if (status !== 'playing') {
      clearInterval(timerRef.current);
      return;
    }
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (turn === 'white') {
        setWhiteTime(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            endGame('timeout', 'black');
            return 0;
          }
          return t - 1;
        });
      } else {
        setBlackTime(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            endGame('timeout', 'white');
            return 0;
          }
          return t - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [turn, status]);

  // Animation échec
  useEffect(() => {
    if (isInCheck(board, turn) && status === 'playing') {
      Animated.sequence([
        Animated.timing(checkAnim, { toValue: 1, duration: 150, useNativeDriver: false }),
        Animated.timing(checkAnim, { toValue: 0, duration: 150, useNativeDriver: false }),
        Animated.timing(checkAnim, { toValue: 1, duration: 150, useNativeDriver: false }),
        Animated.timing(checkAnim, { toValue: 0, duration: 150, useNativeDriver: false }),
      ]).start();
    }
  }, [turn]);

  function endGame(reason, winner) {
    clearInterval(timerRef.current);
    setStatus('finished');
    let title = '';
    let msg = '';
    if (reason === 'checkmate') {
      title = 'Échec et mat !';
      msg = winner === 'white' ? '♔ Les blancs gagnent !' : '♚ Les noirs gagnent !';
    } else if (reason === 'stalemate') {
      title = 'Pat !';
      msg = 'Match nul';
    } else if (reason === 'timeout') {
      title = 'Temps écoulé !';
      msg = winner === 'white' ? '♔ Les blancs gagnent !' : '♚ Les noirs gagnent !';
    } else if (reason === 'resign') {
      title = 'Abandon';
      msg = winner === 'white' ? '♔ Les blancs gagnent !' : '♚ Les noirs gagnent !';
    } else if (reason === 'draw') {
      title = 'Match nul';
      msg = 'Les deux joueurs acceptent la nulle';
    }
    Alert.alert(title, msg, [{ text: 'OK', onPress: () => navigation.replace('Home') }]);
  }

  function onCellPress(row, col) {
    if (status !== 'playing') return;
    const piece = board[row][col];

    if (selected?.row === row && selected?.col === col) {
      setSelected(null);
      setValidMoves([]);
      return;
    }

    if (selected && validMoves.some(m => m.row === row && m.col === col)) {
      applyMove(selected, { row, col });
      return;
    }

    if (piece && piece.color === turn) {
      setSelected({ row, col });
      setValidMoves(getValidMoves(board, row, col, lastMove));
    }
  }

  function applyMove(from, to) {
    const newBoard = boardRef.current.map(r => [...r]);
    const piece = { ...newBoard[from.row][from.col] };
    const captured = newBoard[to.row][to.col];

    newBoard[to.row][to.col] = piece;
    newBoard[from.row][from.col] = null;

    if (to.enPassant) newBoard[from.row][to.col] = null;
    if (piece.type === 'P' && (to.row === 0 || to.row === 7)) {
      newBoard[to.row][to.col] = { type: 'Q', color: piece.color };
    }

    if (captured) setCapturedPieces(prev => [...prev, captured]);
    setMoveHistory(prev => [...prev, { from, to, piece }]);
    setBoard(newBoard);
    setSelected(null);
    setValidMoves([]);
    setLastMove({ piece, from, to });

    const nextColor = turn === 'white' ? 'black' : 'white';

    if (isCheckmate(newBoard, nextColor)) {
      endGame('checkmate', turn);
    } else if (isStalemate(newBoard, nextColor)) {
      endGame('stalemate', null);
    } else {
      setTurn(nextColor);
      Animated.sequence([
        Animated.timing(rotateAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(rotateAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]).start(() => setCurrentViewColor(nextColor));
    }
  }

  const inCheck = isInCheck(board, turn);
  const checkBg = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1a1a2e', '#3d0000'],
  });

  const topColor = currentViewColor === 'white' ? 'black' : 'white';
  const topTime = topColor === 'white' ? whiteTime : blackTime;
  const bottomTime = currentViewColor === 'white' ? whiteTime : blackTime;

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <Animated.View style={[s.container, { backgroundColor: checkBg }]}>

      <View style={s.timerRow}>
        <Text style={s.timerText}>
          {topColor === 'white' ? '♔' : '♚'} {Math.floor(topTime / 60).toString().padStart(2,'0')}:{(topTime % 60).toString().padStart(2,'0')}
        </Text>
      </View>

      <CapturedPieces captured={capturedPieces} color={topColor} />

      <MoveHistory moves={moveHistory} />

      <View style={s.info}>
        <Text style={s.infoText}>
          {turn === 'white' ? '♔ Tour des blancs' : '♚ Tour des noirs'}
        </Text>
        {inCheck && status === 'playing' && (
          <Text style={s.check}>⚠ ÉCHEC !</Text>
        )}
      </View>

      <Animated.View style={{ transform: [{ rotate }] }}>
        <ChessBoard
          board={board}
          selectedCell={selected}
          validMoves={validMoves}
          onCellPress={onCellPress}
          myColor={currentViewColor}
          lastMove={lastMove}
        />
      </Animated.View>

      <CapturedPieces captured={capturedPieces} color={currentViewColor} />

      <View style={s.timerRow}>
        <Text style={[s.timerText, s.timerActive]}>
          {currentViewColor === 'white' ? '♔' : '♚'} {Math.floor(bottomTime / 60).toString().padStart(2,'0')}:{(bottomTime % 60).toString().padStart(2,'0')}
        </Text>
      </View>

      {status === 'playing' && (
        <GameControls
          onResign={() => endGame('resign', turn === 'white' ? 'black' : 'white')}
          onOfferDraw={() => {
            Alert.alert('Nulle', 'Les deux joueurs acceptent la nulle ?', [
              { text: 'Non', style: 'cancel' },
              { text: 'Oui', onPress: () => endGame('draw', null) },
            ]);
          }}
          drawOffered={false}
          onAcceptDraw={() => {}}
        />
      )}

    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8, gap: 4 },
  info: { alignItems: 'center' },
  infoText: { color: '#fff', fontSize: 15, textAlign: 'center' },
  check: { color: '#FF5252', fontSize: 16, fontWeight: 'bold' },
  timerRow: { width: '100%', paddingHorizontal: 8 },
  timerText: { color: '#555', fontSize: 22, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  timerActive: { color: '#fff' },
});