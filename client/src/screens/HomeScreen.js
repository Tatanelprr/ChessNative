import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { getSocket } from '../hooks/useSocket';

const SERVER_URL = 'http://TON_IP:3000';

export default function HomeScreen({ navigation }) {
  const [joinCode, setJoinCode] = useState('');

  const handleCreate = () => {
    const socket = getSocket(SERVER_URL);
    socket.emit('create_room', ({ code, error }) => {
      if (error) return Alert.alert('Erreur', error);
      navigation.navigate('Lobby', { code, color: 'white', isHost: true });
    });
  };

  const handleJoin = () => {
    if (joinCode.length !== 6) return Alert.alert('Code invalide', 'Entrez un code à 6 chiffres');
    const socket = getSocket(SERVER_URL);
    socket.emit('join_room', { code: joinCode }, ({ error }) => {
      if (error) return Alert.alert('Erreur', error);
      navigation.navigate('Lobby', { code: joinCode, color: 'black', isHost: false });
    });
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>♟ Échecs</Text>
      <TouchableOpacity style={s.btn} onPress={handleCreate}>
        <Text style={s.btnText}>Créer une partie</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[s.btn, s.btnLocal]} onPress={() => navigation.navigate('LocalGame')}>
        <Text style={s.btnText}>⚔ Jouer en local</Text>
      </TouchableOpacity>
      <Text style={s.or}>— ou —</Text>
      <TextInput
        style={s.input}
        placeholder="Code à 6 chiffres"
        keyboardType="numeric"
        maxLength={6}
        value={joinCode}
        onChangeText={setJoinCode}
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={[s.btn, s.btnSecondary]} onPress={handleJoin}>
        <Text style={s.btnText}>Rejoindre</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 48, color: '#fff', marginBottom: 40, fontWeight: 'bold' },
  btn: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 12, width: '100%', alignItems: 'center', marginBottom: 12 },
  btnSecondary: { backgroundColor: '#2196F3' },
  btnLocal: { backgroundColor: '#9C27B0' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  or: { color: '#aaa', marginVertical: 16 },
  input: { borderWidth: 1, borderColor: '#555', borderRadius: 12, padding: 14, width: '100%', color: '#fff', fontSize: 20, textAlign: 'center', marginBottom: 12, backgroundColor: '#16213e' },
});