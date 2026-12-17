import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { useState } from 'react';

export default function Coeur() {
  const coeur = require('./assets/heart.png');
  const [valeur, setValeur] = useState("J'aime pas");

  const gestion = () => {
    setValeur(valeur === "J'aime" ? "J'aime pas" : "J'aime");
  };

  // Le style se met à jour automatiquement dès que "valeur" change
  const aimer = valeur === "J'aime" ? style.aime : style.aimePas;

  return (
    <View style={style.conteneur}>
      <TouchableOpacity onPress={gestion}>
        <Image source={coeur} style={aimer} />
      </TouchableOpacity>
      <Text>{valeur}</Text>
    </View>
  );
}

const style = StyleSheet.create({
  conteneur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aime: {
    tintColor: 'red', // rouge quand aimé
  },
  aimePas: {
    tintColor: 'gray', // gris sinon
  },
  img:{
    with:100,
    length:100,
  }
});