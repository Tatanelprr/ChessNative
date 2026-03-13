import { useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const COLS = ['a','b','c','d','e','f','g','h'];
const PIECE_SYMBOLS = { K:'♔', Q:'♕', R:'♖', B:'♗', N:'♘', P:'♙', k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' };

function formatMove(from, to, piece) {
  const col = COLS[to.col];
  const row = 8 - to.row;
  const symbol = piece?.type === 'P' ? '' : (PIECE_SYMBOLS[piece?.type] || '');
  return `${symbol}${col}${row}`;
}

export default function MoveHistory({ moves }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [moves]);

  const pairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({ white: moves[i], black: moves[i + 1] });
  }

  if (pairs.length === 0) {
    return (
      <View style={s.container}>
        <Text style={s.empty}>Aucun coup joué</Text>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <ScrollView ref={scrollRef} style={s.scroll} showsVerticalScrollIndicator={false} horizontal={false}>
        <View style={s.grid}>
          {pairs.map((pair, i) => (
            <View key={i} style={s.row}>
              <Text style={s.number}>{i + 1}.</Text>
              <Text style={[s.move, s.white]}>
                {formatMove(pair.white.from, pair.white.to, pair.white.piece)}
              </Text>
              <Text style={[s.move, s.black]}>
                {pair.black ? formatMove(pair.black.from, pair.black.to, pair.black.piece) : ''}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { backgroundColor: '#16213e', borderRadius: 12, padding: 8, width: '100%', height: 80 },
  scroll: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', width: 110, marginBottom: 2 },
  number: { color: '#555', fontSize: 11, width: 20 },
  move: { fontSize: 12, fontWeight: '600', width: 44 },
  white: { color: '#f0d9b5' },
  black: { color: '#aaa' },
  empty: { color: '#555', fontSize: 12, textAlign: 'center', marginTop: 24 },
});