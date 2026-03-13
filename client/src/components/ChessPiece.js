import { Image, StyleSheet } from 'react-native';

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

export default function ChessPiece({ piece, size }) {
  const source = IMAGES[piece.color]?.[piece.type];
  if (!source) return null;
  return (
    <Image
      source={source}
      style={{ width: size * 0.85, height: size * 0.85 }}
      resizeMode="contain"
    />
  );
}