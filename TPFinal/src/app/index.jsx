import { useState } from 'react';
import { Image, Pressable, ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { styles } from '../styles';

// Photo du Théâtre Hector-Charland publiée par Quoi faire en famille.
const photo = { uri: 'https://quoifaireenfamille.com/en/images/800x0/listing/4337852d-ae9b-11f0-acbf-a8a159884adc/20251030-01e734e8a0-theatre-hector-charland-facade.jpg' };

export default function Accueil() {
  const [photoIndisponible, setPhotoIndisponible] = useState(false);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.accueil}>
      {photoIndisponible ? (
        <Text style={styles.texte}>Photo du théâtre indisponible hors ligne.</Text>
      ) : (
        <Image source={photo} style={styles.photo}
          accessibilityLabel="Façade du Théâtre Hector-Charland"
          onError={() => setPhotoIndisponible(true)} />
      )}
      <Text style={styles.legende}>Théâtre Hector-Charland · L’Assomption</Text>
      <Text style={styles.titre}>Découvrir L’Assomption</Text>
      <Text style={styles.texte}>
        À L’Assomption, dans Lanaudière, le théâtre côtoie le vieux palais de justice et le collège.
        Choisissez un rayon pour découvrir les attraits autour de vous à vol d’oiseau.
      </Text>
      <Pressable style={styles.bouton} accessibilityRole="button"
        onPress={() => router.push('/liste')}>
        <Text style={styles.action}>Voir les attraits</Text>
      </Pressable>
    </ScrollView>
  );
}
