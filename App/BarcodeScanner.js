import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { Camera, CameraView } from 'expo-camera';
import { onValue, ref, set } from 'firebase/database';

import { db } from "./firebase.js";


export default class User extends React.Component {
  static defaultProps = {
    user: {},
    scanInitial: false,
    navigate: (page) => {}
  }

  unsub = null;

  state = {
    hasCameraPermission: null,
    scanned: false
  }

  componentDidUpdate(prevProps, prevState) {
    if(!prevProps.scanInitial && this.props.scanInitial){
      this.handleBarCodeScanned();
    }
  }

  async componentDidMount() {
    if(this.props.scanInitial) {
      this.handleBarCodeScanned();
    }
    const { status } = await Camera.requestCameraPermissionsAsync();
    this.setState({ hasCameraPermission: status === 'granted' });
  }

  handleBarCodeScanned = () => {
    if(this.unsub)
      return;

    this.setState({scanned: true})
    // TODO: check bar code
    set(ref(db, 'inProgress'), {status: 1, user: this.props.user.uid})
    this.unsub = onValue(ref(db, "inProgress"), (snapshot) => {
      try{
        let val = snapshot.val();
        if(val.status === 0){
          this.unsub();
          this.unsub = null;
          const label = val.imageTag
          let points;
          switch(label){
            case 'Recycling':
              points = 5;
              break;
            case 'Compost':
              points = 2;
              break;
            case 'Trash':
            default:
              points = 1;
              break;
          }
          console.log(val)
          alert(`Your item is sorted as ${val.imageTag}. You earned ${points} points!`)
          this.props.navigate("user");
        }
      }catch(e){
        //ignore
      }
    });

  }

  componentWillUnmount() {
    if(this.unsub) {
      this.unsub();
      this.unsub = null;
    }
  }

  render() {
    const { hasCameraPermission, scanned } = this.state;

    let view;
    if(scanned) {
      view = <Text>Scanned! Processing...</Text>
    } else if (hasCameraPermission === null) {
      view = <Text>Requesting for camera permission</Text>;
    } else if (hasCameraPermission === false) {
      view = <Text>No access to camera</Text>;
    } else {
      view = <CameraView
          facing="back"
          onBarcodeScanned={this.handleBarCodeScanned}
          style={StyleSheet.absoluteFill}
      />
    }

    return (
      <View style={styles.container}>
        {view}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 16,
    alignItems: 'center'
  }
});
