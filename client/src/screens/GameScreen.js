import { View, Text, StyleSheet, Alert, Animated } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import ChessBoard from '../components/ChessBoard';
import Timer from '../components/Timer';
import MoveHistory from '../components/MoveHistory';
import GameControls from '../components/GameControls';
import CapturedPieces from '../components/CapturedPieces';
import { getValidMoves, isInCheck, isCheckmate, isStalemate } from '../engine/chessEngine';
import { getSocket } from '../hooks/useSocket';
import { getGameState } from '../store/gameStore';

const INITIAL_TIME = 10 * 60;

export default function GameScreen({ navigation }) {
  const { board: initialBoard, myColor, code } = getGameState();
  const [board, setBoard] = useState(initialBoard);
  const [turn, setTurn] = useState('white');
  const [selected, setSelected] = useState(null);
  const [validMoves, setValidMoves] = useState([]);
  const [status, setStatus] = useState('playing');
  const [lastMove, setLastMove] = useState(null);
  const [moveHistory, setMoveHistory] = useState([]);
  const [capturedPieces, setCapturedPieces] = useState([]);
  const [drawOffered, setDrawOffered] = useState(false);
  const [whiteTime, setWhiteTime] = useState(INITIAL_TIME);
  const [blackTime, setBlackTime] = useState(INITIAL_TIME);
  const timerRef = useRef(null);
  const checkAnim = useRef(new Animated.Value(0)).current;
  const boardRef = useRef(initialBoard);

  const socket = getSocket();
  const isMyTurn = turn === myColor;

  // Garde boardRef à jour pour accéder au board dans les closures
  useEffect(() => { boardRef.current = board; }, [board]);

  // Timer
  useEffect(() => {
    if (status !== 'playing') { clearInterval(timerRef.current); return; }
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (turn === 'white') {
        setWhiteTime(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            socket.emit('timeout', { code, color: 'white' });
            return 0;
          }
          return t - 1;
        });
      } else {
        setBlackTime(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            socket.emit('timeout', { code, color: 'black' });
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

  useEffect(() => {
    socket.on('move_made', ({ board: newBoard, from, to, turn: newTurn, status: newStatus }) => {
      const movedPiece = newBoard[to.row][to.col];
      const captured = boardRef.current[to.row][to.col];

      // Ajoute la pièce capturée
      if (captured) {
        setCapturedPieces(prev => [...prev, captured]);
      }

      // Ajoute dans l'historique
      setMoveHistory(prev => [...prev, { from, to, piece: movedPiece }]);

      setBoard(newBoard);
      setTurn(newTurn);
      setLastMove({ piece: movedPiece, from, to });
      setSelected(null);
      setValidMoves([]);
      setDrawOffered(false);

      if (isCheckmate(newBoard, newTurn)) {
        clearInterval(timerRef.current);
        setStatus('finished');
        const winner = newTurn === 'white' ? '♚ Les noirs gagnent !' : '♔ Les blancs gagnent !';
        Alert.alert('Échec et mat !', winner, [{ text: 'OK', onPress: () => navigation.replace('Home') }]);
      } else if (isStalemate(newBoard, newTurn)) {
        clearInterval(timerRef.current);
        setStatus('finished');
        Alert.alert('Pat !', 'Match nul', [{ text: 'OK', onPress: () => navigation.replace('Home') }]);
      } else if (newStatus !== 'playing') {
        handleGameOver(newStatus);
      }
    });

    socket.on('draw_offered', () => {
      setDrawOffered(true);
      Alert.alert(
        'Nulle proposée',
        "Votre adversaire propose la nulle",
        [
          { text: 'Refuser', style: 'cancel', onPress: () => setDrawOffered(false) },
          { text: 'Accepter', onPress: () => socket.emit('accept_draw', { code }) },
        ]
      );
    });

    socket.on('game_over', ({ reason, winner }) => {
      clearInterval(timerRef.current);
      setStatus('finished');
      let title = '';
      let msg = '';
      if (reason === 'draw') {
        title = 'Match nul';
        msg = 'Les deux joueurs ont accepté la nulle';
      } else if (reason === 'resign') {
        title = 'Abandon';
        msg = winner === myColor ? '🏆 Vous gagnez, adversaire abandonné !' : 'Vous avez abandonné';
      } else if (reason === 'timeout') {
        title = 'Temps écoulé';
        msg = winner === myColor ? '⏱ Vous gagnez au temps !' : '⏱ Votre temps est écoulé';
      }
      Alert.alert(title, msg, [{ text: 'OK', onPress: () => navigation.replace('Home') }]);
    });

    socket.on('opponent_disconnected', () => {
      clearInterval(timerRef.current);
      setStatus('finished');
      Alert.alert('Partie terminée', "L'adversaire s'est déconnecté", [
        { text: 'OK', onPress: () => navigation.replace('Home') }
      ]);
    });

    return () => {
      socket.off('move_made');
      socket.off('draw_offered');
      socket.off('game_over');
      socket.off('opponent_disconnected');
    };
  }, []);

  function handleGameOver(s) {
    clearInterval(timerRef.current);
    setStatus('finished');
    const msg = s === 'white_wins' ? '♔ Les blancs gagnent !' : '♚ Les noirs gagnent !';
    Alert.alert('Fin de partie', msg, [{ text: 'OK', onPress: () => navigation.replace('Home') }]);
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
      if (!isMyTurn) return;
      socket.emit('make_move', { code, from: selected, to: { row, col } });
      return;
    }

    if (piece && piece.color === myColor && isMyTurn) {
      setSelected({ row, col });
      setValidMoves(getValidMoves(board, row, col, lastMove));
    }
  }

  const inCheck = isInCheck(board, turn);
  const checkBg = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1a1a2e', '#3d0000']
  });

  const topColor = myColor === 'white' ? 'black' : 'white';
  const topTime = topColor === 'white' ? whiteTime : blackTime;
  const bottomTime = myColor === 'white' ? whiteTime : blackTime;

  return (
    <Animated.View style={[s.container, { backgroundColor: checkBg }]}>

      {/* Timer adverse */}
      <Timer
        seconds={topTime}
        isActive={turn === topColor && status === 'playing'}
        color={topColor}
      />

      {/* Pièces capturées par moi (pièces adverses) */}
      <CapturedPieces captured={capturedPieces} color={topColor} />

      {/* Historique */}
      <MoveHistory moves={moveHistory} />

      {/* Statut */}
      <View style={s.info}>
        <Text style={s.infoText}>
          {status !== 'playing'
            ? '🏁 Partie terminée'
            : isMyTurn ? '🟢 Votre tour' : '⏳ Tour adverse'}
        </Text>
        {inCheck && status === 'playing' && (
          <Text style={s.check}>⚠ ÉCHEC !</Text>
        )}
      </View>

      {/* Plateau */}
      <ChessBoard
        board={board}
        selectedCell={selected}
        validMoves={validMoves}
        onCellPress={onCellPress}
        myColor={myColor}
        lastMove={lastMove}
      />

      {/* Pièces capturées par l'adversaire (mes pièces) */}
      <CapturedPieces captured={capturedPieces} color={myColor} />

      {/* Timer joueur */}
      <Timer
        seconds={bottomTime}
        isActive={turn === myColor && status === 'playing'}
        color={myColor}
      />

      {/* Contrôles */}
      {status === 'playing' && (
        <GameControls
          onResign={() => socket.emit('resign', { code, color: myColor })}
          onOfferDraw={() => socket.emit('offer_draw', { code })}
          drawOffered={drawOffered}
          onAcceptDraw={() => socket.emit('accept_draw', { code })}
        />
      )}

    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8, gap: 4 },
  info: { alignItems: 'center' },
  infoText: { color: '#fff', fontSize: 15, textAlign: 'center' },
  check: { color: '#FF5252', fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
});