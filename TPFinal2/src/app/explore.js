
import Slider from '@react-native-community/slider';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Button,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lieux } from '../data/commerces';

// Formule de Haversine : distance entre 2 points sur une sphère (en mètres)
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const versRad = (deg) => (deg * Math.PI) / 180;

  const dLat = versRad(lat2 - lat1);
  const dLon = versRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(versRad(lat1)) *
      Math.cos(versRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const Separateur = () => <View style={styles.separateur} />;

export default function Explore() {
  const [location, setLocation] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [rayon, setRayon] = useState(1000); // mètres

  const obtenirPosition = async () => {
    setChargement(true);
    setErreur(null);

    const UTILISER_POSITION_FIXE = true; // Cambiar a false para usar el GPS real

    try {
      if (UTILISER_POSITION_FIXE) {
        // Mismo formato que devuelve expo-location (con .coords)
        setLocation({
          coords: {
            latitude: 45.82561,
            longitude: -73.42366,
          },
        });
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErreur('Permission de localisation refusée.');
        return;
      }

      const pos = await Location.getCurrentPositionAsync({});
      setLocation(pos);
    } catch (e) {
      setErreur('Impossible d’obtenir la position.');
    } finally {
      setChargement(false);
    }
  };
  // Exécuté une seule fois à l'ouverture de l'écran
  useEffect(() => {
    obtenirPosition();
  }, []);

  // Calcul des distances + filtre selon le rayon du Slider
  const lieuxFiltres = location
    ? lieux
        .map((item) => ({
          ...item,
          distance: haversine(
            location.coords.latitude,
            location.coords.longitude,
            item.latitude,
            item.longitude
          ),
        }))
        .filter((item) => item.distance <= rayon)
    : [];

  const afficherLieu = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() =>
        Alert.alert(
          item.nom,
          `${item.categorie}\n${item.adresse}\nDistance : ${Math.round(item.distance)} m`
        )
      }
    >
      <Text style={styles.nom}>{item.nom}</Text>
      <Text style={styles.details}>
        {item.categorie} — {Math.round(item.distance)} m
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.page} edges={['bottom']}>
      <View style={styles.conteneur}>
        <Text style={styles.sousTitre}>Position actuelle :</Text>

        {chargement ? (
          <ActivityIndicator size="large" color="#18574B" style={styles.loader} />
        ) : erreur ? (
          <Text style={styles.erreur}>{erreur}</Text>
        ) : location ? (
          <View style={styles.blocCoords}>
            <Text style={styles.coord}>
              Latitude : {location.coords.latitude.toFixed(5)}
            </Text>
            <Text style={styles.coord}>
              Longitude : {location.coords.longitude.toFixed(5)}
            </Text>
          </View>
        ) : null}

        <Button title="Actualiser la position" color="#18574B" onPress={obtenirPosition} />

        <Text style={styles.labelRayon}>
          Rayon : {Math.round(rayon)} m ({lieuxFiltres.length} lieu(x))
        </Text>

        <Slider
          style={styles.slider}
          minimumValue={100}
          maximumValue={6000}
          step={50}
          value={rayon}
          onValueChange={setRayon}
          minimumTrackTintColor="#18574B"
          maximumTrackTintColor="#C5D1CD"
          thumbTintColor="#18574B"
        />

        <FlatList
          data={lieuxFiltres}
          renderItem={afficherLieu}
          keyExtractor={(item) => item.id.toString()}
          ItemSeparatorComponent={Separateur}
          ListEmptyComponent={
            !chargement ? (
              <Text style={styles.vide}>Aucun lieu dans ce rayon.</Text>
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FAF9F4' },
  conteneur: { flex: 1, padding: 20 },
  sousTitre: { fontSize: 18, fontWeight: 'bold', color: '#18574B', marginBottom: 6 },
  loader: { marginVertical: 12 },
  erreur: { color: '#B42318', marginBottom: 10 },
  blocCoords: { marginBottom: 10 },
  coord: { fontSize: 15, color: '#233531' },
  labelRayon: { fontSize: 16, fontWeight: 'bold', color: '#233531', marginTop: 14 },
  slider: { width: '100%', height: 40, marginVertical: 4 },
  item: { paddingVertical: 12 },
  nom: { fontSize: 17, fontWeight: 'bold', color: '#233531' },
  details: { fontSize: 14, color: '#546761', fontStyle: 'italic' },
  separateur: { height: 1, backgroundColor: '#D6DFDB' },
  vide: { textAlign: 'center', marginTop: 24, color: '#546761' },
});