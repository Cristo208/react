import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, FlatList, Text, View } from 'react-native';
import * as Location from 'expo-location';
import Slider from '@react-native-community/slider';
import { attraits } from '../data/attraits';
import { distanceMetres } from '../distance';
import { styles } from '../styles';

function afficherLigne({ item }) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.nom}>{item.nom}</Text>
      <Text style={styles.distance}>{Math.round(item.distance)} m</Text>
    </View>
  );
}

export default function Liste() {
  const [rayon, setRayon] = useState(1000);
  const [position, setPosition] = useState(null);
  const [erreur, setErreur] = useState('');
  const [tentative, setTentative] = useState(0);

  // On relit la position à l'ouverture et sur demande, indépendamment du rayon.
  useEffect(() => {
    let active = true;

    async function obtenirPosition() {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (permission.status !== 'granted') {
          setErreur('Autorisez la localisation dans les réglages de l’application.');
          return;
        }
        const resultat = await Location.getCurrentPositionAsync({});
        if (active) setPosition(resultat.coords);
      } catch {
        if (active) setErreur('Position indisponible. Vérifiez la localisation du téléphone.');
      }
    }

    obtenirPosition();
    // Ignorer une réponse qui arrive après avoir quitté la page.
    return () => { active = false; };
  }, [tentative]);

  function actualiser() {
    setErreur('');
    setPosition(null);
    setTentative(tentative + 1);
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>{erreur}</Text>
        <Button title="Réessayer" onPress={actualiser} />
      </View>
    );
  }

  if (position === null) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color="#183F38" />
        <Text style={styles.texte}>Recherche de votre position…</Text>
      </View>
    );
  }

  // Comme dans ListePM, repartir du tableau complet à chaque changement.
  // Conserver les décimales pour le filtre et arrondir seulement à l'affichage.
  const avecDistance = attraits.map(lieu => ({
    ...lieu,
    distance: distanceMetres(position, lieu)
  }));
  const visibles = avecDistance.filter(lieu => lieu.distance <= rayon);

  return (
    <View style={[styles.page, styles.liste]}>
      <Text style={styles.legende}>DISTANCE À VOL D’OISEAU</Text>
      <Text style={styles.titre}>Rayon de {rayon} m</Text>
      <Slider minimumValue={0} maximumValue={10000} step={10}
        accessibilityLabel="Rayon en mètres" minimumTrackTintColor="#854129"
        thumbTintColor="#854129" value={rayon} onValueChange={setRayon} />
      <Text style={styles.legende}>
        Ma position · {position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}
      </Text>
      <Button title="Actualiser ma position" color="#183F38" onPress={actualiser} />
      <FlatList
        data={visibles}
        renderItem={afficherLigne}
        keyExtractor={item => item.id.toString()}
        ListEmptyComponent={<Text style={styles.texte}>Aucun attrait dans ce rayon. Essayez un rayon plus grand.</Text>}
      />
    </View>
  );
}
