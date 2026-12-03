// Importa los componentes necesarios de React Native
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Alert, TextInput, SafeAreaView,  } from 'react-native';
import { useState } from 'react';
// Importa los datos (lista de primeros ministros)
import { premiersMinistres } from './premiersMinistres';



// Componente principal: muestra la lista de primeros ministros
export default function ListePM() {

  const [recherche, setRecherche] = useState("");

  const ministresFiltres = premiersMinistres.filter((ministre) =>
    ministre.nom.toLowerCase().includes(recherche.toLowerCase()) ||
    ministre.parti.toLowerCase().includes(recherche.toLowerCase())
  );
  // Muestra una alerta con los detalles del elemento seleccionado
  const afficherDetails = (item) => {
    Alert.alert(
      item.nom, // Título: nombre del primer ministro
      `Parti politique : ${item.parti}\nID : ${item.id}` // Mensaje: partido e ID
    );
  };

  // Define cómo se dibuja cada fila de la lista
  const afficherLigneMinistre = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      // Al presionar, abre la alerta con los detalles
      onPress={() => afficherDetails(item)}
    >
      <Text style={styles.nom}>{item.nom}</Text>
      <Text style={styles.parti}>{item.parti}</Text>
    </TouchableOpacity>
  );

  
  

  // Línea separadora entre elementos
  const Separateur = () => <View style={styles.separateur} />;

  return (
    
      <View style={styles.conteneur}>
        <View>
          <TextInput 
                  placeholder="Rechercher un premier ministre..."
                  maxLength={40} 
                  onChangeText={setRecherche}
                  value={recherche}
                  style={styles.textInput} /> 
        </View>
        
                  
                
        <FlatList
          data={ministresFiltres} // Fuente de datos
          renderItem={afficherLigneMinistre} // Función que pasa los datos a la función de renderizado
          keyExtractor={(item) => item.id.toString()} // Clave única por elemento
          ItemSeparatorComponent={Separateur} // Separador entre filas
        />
      </View>
    
    
  );
}

// Estilos del componente (solo los esenciales)
const styles = StyleSheet.create({
  // Ocupa toda la pantalla
  conteneur: {
    flex: 1,
  },
  // Espacio interno de cada fila
  item: {
    padding: 15,
  },
  // Nombre en negrita
  nom: {
    fontWeight: 'bold',
  },
  // Partido en cursiva
  parti: {
    fontStyle: 'italic',
  },
  // Línea delgada entre filas
  separateur: {
    height: 1,
    backgroundColor: '#000',
  },
  textInput: {
    padding: 10,
    borderColor: '#000',
    borderWidth: 1,
    margin: 12,
  },
});
