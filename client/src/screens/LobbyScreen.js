import { View, Text, StyleSheet } from 'react-native';
import { useEffect, useRef } from 'react';
import { getSocket } from '../hooks/useSocket';
import { setGameState } from '../store/gameStore';

export default function LobbyScreen({ navigation, route }) {
  const { code, color, isHost } = route.params;
  const hasNavigated = useRef(false);

  useEffect(() => {
    const socket = getSocket();

    const handleGameStart = (data) => {
      if (hasNavigated.current) return;
      hasNavigated.current = true;
      setGameState({
        board: data.board,
        myColor: String(color),
        code: String(code),
      });
      navigation.replace('Game');
    };

    socket.off('game_start');
    socket.on('game_start', handleGameStart);

    // Si le joueur 2 a raté l'event, on redemande
    if (!isHost) {
      socket.emit('request_game_state', { code }, (data) => {
        if (data && data.board) {
          handleGameStart(data);
        }
      });
    }

    return () => socket.off('game_start', handleGameStart);
  }, []);

  return (
    <View style={s.container}>
      <Text style={s.label}>Code de la partie</Text>
      <Text style={s.code}>{code}</Text>
      <Text style={s.waiting}>
        {isHost ? 'En attente du joueur 2…' : 'Connexion…'}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center' },
  label: { color: '#aaa', fontSize: 16, marginBottom: 8 },
  code: { fontSize: 52, fontWeight: 'bold', color: '#FFD700', marginBottom: 32 },
  waiting: { color: '#aaa', fontSize: 16 },
});