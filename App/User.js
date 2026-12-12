import * as React from 'react';
import { View, StyleSheet, ScrollView, Dimensions, Linking } from 'react-native';
import { Button, Divider, Text } from 'react-native-paper';
import { get, onValue, ref } from 'firebase/database';

import BarChart from './components/BarChart'
import { db } from "./firebase.js";

export default class User extends React.Component {
  state = {
    points: 0,
    data: 
      {
        labels: ['Trash', 'Compost', 'Recycling'],
        datasets: [{
          data: [ 0, 0, 0 ]
        }]
      },
    snapshot: {
      Compost:{},
      Recycling: {},
      Trash: {}
    },
      allPlayers: []
  }

  unsub = null;

  componentDidMount() {
    let thisUID =  this.props.user.uid;
    this.unsub = onValue(ref(db, thisUID), (snapshot) => {
      const numTrash = snapshot.child('Trash').size
      const numRecycle = snapshot.child('Recycling').size
      const numCompost = snapshot.child('Compost').size
      this.setState({
        data: {
          labels: ['Trash', 'Recycling', 'Compost'],
          datasets: [{
            data: [
              numTrash, 
              numRecycle, 
              numCompost
            ]
          }]
        },
        snapshot: snapshot.val(),
        points: 5*numRecycle + 2*numCompost + numTrash
      });
    });

    get(ref(db, "/")).then((snapshot) => {
      let allPlayers = [];
      snapshot.forEach((child) => {
        if (child.key !== "TestData" && child.key !== "inProgress") {
          const numTrash = child.child('Trash').size;
          const numRecycle = child.child('Recycling').size;
          const numCompost = child.child('Compost').size;

          let pointTotal = 5*numRecycle + 2*numCompost + numTrash;
          let name = child.child("name").val();

          if (child.key === thisUID) {
            name = "YOU"
          }

          allPlayers.push([pointTotal, name]);
        }
      });
      allPlayers.sort(this.sortFunc);
      this.setState({allPlayers: allPlayers})
    });
  }

  componentWillUnmount() {
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
  }

  sortFunc(a, b) {
    if (a[0] === b[0]) {
      return 0;
    }
    else {
      return (a[0] > b[0]) ? -1 : 1;
    }
  }

  onScanPress = () => {
    this.props.navigate('scanner')
  }

  onRedeemPress = () => {
    this.props.navigate('redeem')
  }

  onHelpPress = () => {
    Linking.openURL('sms:2053015769').catch(console.error)
  }

  render() {
    const screenWidth = Dimensions.get('window').width;
    const chartConfig = {
      backgroundGradientFrom: '#ffffff',
      backgroundGradientTo: '#ffffff',
      color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
      strokeWidth: 2, // optional, default 3,
      decimalPlaces: 0
    };

    return (
      <ScrollView style={styles.container}>
          <BarChart
              style={{ marginVertical: 8, borderRadius: 16}}
              data={this.state.data}
              width={screenWidth-16}
              height={220}
              yAxisLabel={''}
              chartConfig={chartConfig}
          />
          <Text style={styles.points}>
              {this.state.points} points
          </Text>
          <Text style={styles.leaderBoardText}>Leader Board</Text>
          <View style={styles.list}>
              {this.state.allPlayers.map((item, index) =>
                  <View key={item[0]}>
                      <View style={styles.listitem}>
                          {item[1] && item[0] ? (<>
                            <Text>{(index+1).toString() + ". " + item[1].toString()}</Text>
                            <Text>{item[0].toString() + " Pts"}</Text></>) : null}

                      </View>
                      <Divider />
                  </View>
              )}
          </View>

          <View style={styles.buttonHolder}>
              <Button mode="contained" style={styles.scanButton} onPress={this.onScanPress}>Scan Barcode</Button>
              <Button mode="contained" style={styles.scanButton} onPress={this.onRedeemPress}>Redeem</Button>
          </View>
          <Button compact mode="contained-tonal" style={styles.helpButton} onPress={this.onHelpPress}>Need Help?</Button>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16
  },
  paragraph: {
    margin: 24,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  points: {
    textAlign: 'center',
    margin: 24,
    fontSize: 24
  },
  leaderBoardText: {
    textAlign: 'center',
    margin: 24,
    fontSize: 20
  },
  scanButton: {
    alignSelf: 'center',
    marginRight: 10,
  },
  buttonHolder: {
    flex: 1,
    flexDirection: 'row',
    alignSelf: 'center'
  },
  list: {
    width: Dimensions.get('window').width - 20,
  },
  helpButton: {
    marginTop: 8,
    marginBottom: 64,
    alignSelf: 'center'
  },
  listitem: {
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between'
  }
});
