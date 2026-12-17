import { router } from 'expo-router';
import { Button, Image, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const photo = require('../../assets/images/Lassomption.jpg');

export default function Accueil() {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <Text style={styles.titre}>L’Assomption</Text>
        <Image source={photo} style={styles.photo} accessibilityLabel="Vue de L’Assomption" />
        {/* Wikipédia, « L’Assomption » — https://fr.wikipedia.org/wiki/L%27Assomption */}
        <Text style={styles.texte}>
          L’Assomption est une ville canadienne qui est le chef-lieu de la municipalité
          régionale de comté de L’Assomption dans la région administrative de Lanaudière au Québec.
        </Text>
        <Text style={styles.source}>Source : Wikipédia, « L’Assomption »</Text>
        <Text style={styles.texte}>
          Choisissez un rayon pour découvrir les commerces et les attraits près de vous.
        </Text>
        <Button title="Explorer les environs" color="#18574B" onPress={() => router.push('/explore')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FAF9F4' },
  contenu: { padding: 24, paddingBottom: 110, gap: 16 },
  titre: { fontSize: 34, fontWeight: 'bold', color: '#18574B' },
  photo: { width: '100%', aspectRatio: 1.6, borderRadius: 12 },
  texte: { fontSize: 17, lineHeight: 25, color: '#233531' },
  source: { fontSize: 13, color: '#546761', fontStyle: 'italic' },
});