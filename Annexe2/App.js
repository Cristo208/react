
import { StyleSheet, Text, View, Image } from 'react-native';


const imagePlay = require('./assets/images/play.png')
const imageHD = require('./assets/images/hd-sign.png')
const imageFS = require('./assets/images/full-screen.png')
const imageSound = require('./assets/images/sound.png')
const imageVideo = require('./assets/images/video.jpg')

export default function App() {
  return (
    <View style={styles.container}>
      <Image source={imageVideo}></Image>

      <View style={styles.ligne}>
        <Image source={imagePlay}></Image>    
        <Image source={imageSound}></Image>
        <Image source={imageHD}></Image>
        <Image source={imageFS}></Image>
      </View>
      
    </View>
    
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  ligne:{
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-around'
    
  }
});
