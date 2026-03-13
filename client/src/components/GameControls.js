import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function GameControls({ onResign, onOfferDraw, drawOffered, onAcceptDraw }) {
  const handleResign = () => {
    Alert.alert(
      'Abandonner',
      'Es-tu sûr de vouloir abandonner ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Abandonner', style: 'destructive', onPress: onResign },
      ]
    );
  };

  const handleOfferDraw = () => {
    Alert.alert(
      'Proposer nulle',
      'Proposer la nulle à ton adversaire ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Proposer', onPress: onOfferDraw },
      ]
    );
  };

  return (
    <View style={s.container}>
      {drawOffered ? (
        <TouchableOpacity style={[s.btn, s.accept]} onPress={onAcceptDraw}>
          <Text style={s.btnText}>✓ Accepter la nulle</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={[s.btn, s.draw]} onPress={handleOfferDraw}>
          <Text style={s.btnText}>½ Proposer nulle</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={[s.btn, s.resign]} onPress={handleResign}>
        <Text style={s.btnText}>⚑ Abandonner</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flexDirection: 'row', gap: 10, marginTop: 4, paddingHorizontal: 8, width: '100%' },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  draw: { backgroundColor: '#1e3a5f' },
  accept: { backgroundColor: '#1a3d1a' },
  resign: { backgroundColor: '#3d1a1a' },
  btnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});