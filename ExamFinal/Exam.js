
import { FlatList, StyleSheet, Text, TouchableOpacity, View, Pressable, Image, SafeAreaView } from 'react-native';
import { useState } from 'react';
import { equipes } from './equipes';

export default function Exam() {
  const [data, setData] = useState(equipes)
  const [valImg, setVal]= useState("")
  const [equipeChoissi, setE]= useState("svp, vs devez choissir un equipe en premier:)")
  const handlePress = (item) => {
      setVal(item.image)
      setE(item.nom)
    };
  
  const afficherEquipes = ({item}) => (
    <TouchableOpacity>
      onPress={changment}
    </TouchableOpacity>
  );
  return (
      <View>
        <View style={styles.header}>
          <Text style={styles.title}>Super League du Nord</Text> 
        </View>

        <View style={styles.main}>
            <FlatList  data={data} renderItem={({ item, index }) =>
                <Pressable style={styles.container} onPress={() => handlePress(item)}>
                    <View >
                        <Text >{item.ville}</Text>
                    </View>
                </Pressable>
            } />
            <View style={styles.container}>
              <Image  style={styles.img} source={valImg}/>
              
              
            </View>
            <View>
              <Text >{equipeChoissi}</Text>

            </View>
        </View>
      </View>
      
  

    );
}

const styles = StyleSheet.create({
  main:{
    paddingTop: 20,
    alignContent: "center",
    justifyContent: "center"    
  },
  container: {
    
    marginTop: 20,
    padding:10,
    color: "red",
    alignItems: 'center',    
    borderColor: 'blue',
    borderWidth: 1,
  },
  img:{
    justifyContent: 'center',
    with:100,
    height:300
  },
  
  header:{
    
    backgroundColor: 'orange',
    color: "blue",
    fontStyle: "italic"
  },
  title:{
    paddingTop: 40,
    
    color: "blue",
    fontStyle: "italic"
  }
});