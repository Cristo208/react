import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FAF8F1' },
  accueil: { padding: 22, gap: 14, paddingBottom: 48 },
  photo: { width: '100%', aspectRatio: 1.35, borderRadius: 14 },
  legende: { color: '#65594D', fontSize: 14 },
  titre: { fontSize: 32, fontWeight: '700', color: '#183F38' },
  texte: { fontSize: 18, lineHeight: 27, color: '#363E36' },
  bouton: { backgroundColor: '#183F38', padding: 18, borderRadius: 10, marginTop: 12 },
  action: { color: 'white', fontSize: 18, fontWeight: '600', textAlign: 'center' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  liste: { padding: 20, gap: 14, paddingBottom: 32 },
  ligne: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 18,
    borderBottomColor: '#D8D6CB', borderBottomWidth: 1
  },
  nom: { flex: 1, color: '#183F38', fontWeight: '600', fontSize: 17 },
  distance: { color: '#854129', fontWeight: '700', fontSize: 16 }
});
