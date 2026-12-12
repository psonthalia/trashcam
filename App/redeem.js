import * as React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

const offers = [
  { name: 'McDonalds', deal: '15% Off Your Next Order', points: 10, image: require('./assets/mcdonalds.png') },
  { name: 'Chipotle', deal: '20% Off Your Next Order', points: 20, image: require('./assets/chipotle.gif') },
  { name: 'Taco Bell', deal: 'One Free Taco', points: 40, image: require('./assets/taco-bell.jpg') },
  { name: 'Subway', deal: '1 Free Six Inch', points: 50, image: require('./assets/subway.jpeg') },
];

export default class Redeem extends React.Component {
  render() {
    return (
        <ScrollView style={styles.container}>
          {offers.map((offer) => (
            <Card key={offer.name} style={styles.card}>
              <Card.Title
                title={offer.name}
                subtitle={offer.deal}
                right={() => <Text style={styles.points}>{offer.points} Points</Text>}
              />
              <Card.Cover source={offer.image} style={styles.image} />
              <Card.Actions>
                <Button mode="text">REDEEM</Button>
              </Card.Actions>
            </Card>
          ))}
        </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingLeft: 8,
    paddingRight: 8,
    paddingBottom: 16
  },
  card: {
    marginTop: 8,
  },
  image: {
    height: 200,
  },
  points: {
    marginRight: 16,
  }
});
