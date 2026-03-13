import { View, Image, StyleSheet } from 'react-native';

const IMAGES = {
  white: {
    K: require('../../assets/pièces-img/blanc-roi.png'),
    Q: require('../../assets/pièces-img/blanc-reine.png'),
    R: require('../../assets/pièces-img/blanc-tour.png'),
    B: require('../../assets/pièces-img/blanc-fou.png'),
    N: require('../../assets/pièces-img/blanc-cavalier.png'),
    P: require('../../assets/pièces-img/blanc-pion.png'),
  },
  black: {
    K: require('../../assets/pièces-img/noir-roi.png'),
    Q: require('../../assets/pièces-img/noir-reine.png'),
    R: require('../../assets/pièces-img/noir-tour.png'),
    B: require('../../assets/pièces-img/noir-fou.png'),
    N: require('../../assets/pièces-img/noir-cavalier.png'),
    P: require('../../assets/pièces-img/noir-pion.png'),
  },
};

export default function CapturedPieces({ captured, color }) {
  const pieces = captured.filter(p => p.color === color);
  if (pieces.length === 0) return <View style={s.empty} />;

  return (
    <View style={s.container}>
      {pieces.map((piece, i) => (
        <Image
          key={i}
          source={IMAGES[piece.color][piece.type]}
          style={s.piece}
          resizeMode="contain"
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', minHeight: 28, paddingHorizontal: 4 },
  empty: { height: 28 },
  piece: { width: 22, height: 22, marginLeft: -6 },
});