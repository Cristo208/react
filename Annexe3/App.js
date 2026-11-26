import { StyleSheet, Text, View, Button } from 'react-native';
import { useState } from 'react';
export default function App() {
  const nom = "cliquez";
  const [valeur, setValeur] = useState(1)
  const gestion = () => {setValeur(valeur+1)}
  return (
    <View style={style.conteneur}>
      <Button onPress={gestion} title={nom}></Button>
      <Text>{valeur}</Text>

    </View>
  );
}


const style = StyleSheet.create(
  {
    conteneur : {
      justifyContent : 'center',
      alignContent:'center',
      flex:1,
    }
  }
)