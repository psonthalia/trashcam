import { auth, db } from './firebase.js';
import React, { Component } from 'react';
import { View, StyleSheet, BackHandler, LogBox } from 'react-native';
import { Appbar, Button, PaperProvider, TextInput } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { ref, update } from 'firebase/database';

import User from './User.js'
import Redeem from './redeem.js';
import BarcodeScanner from './BarcodeScanner'

LogBox.ignoreAllLogs();

export default class App extends Component {
  constructor(props) {
    super(props);
    this.unsubscriber = null;
    this.linkSubscription = null;
    this.backSubscription = null;
    this.state = {
      user: null,
      inputEmail: '',
      inputPassword: '',
      scanInitial: false,
      page: 'user'
    };
  }

  login = () => {
    var email = this.state.inputEmail;
    var password = this.state.inputPassword;
    if (email.length < 4) {
      alert('Please enter an email address.');
      return;
    }
    if (password.length < 4) {
      alert('Please enter a password.');
      return;
    }
    // Sign in with email and pass.
    signInWithEmailAndPassword(auth, email, password).catch(function(error) {
      // Handle Errors here.
      var errorCode = error.code;
      var errorMessage = error.message;
      if (errorCode === 'auth/wrong-password') {
        alert('Wrong password.');
      } else {
        alert(errorMessage);
      }
      console.log(error);
    });
  }

  signUp = () => {
      var email = this.state.inputEmail;
      var password = this.state.inputPassword;
      if (email.length < 4) {
        alert('Please enter an email address.');
        return;
      }
      if (password.length < 4) {
        alert('Please enter a password.');
        return;
      }
      // Sign in with email and pass.
      createUserWithEmailAndPassword(auth, email, password).catch(function(error) {
        // Handle Errors here.
        var errorCode = error.code;
        var errorMessage = error.message;
        if (errorCode == 'auth/weak-password') {
          alert('The password is too weak.');
        } else {
          alert(errorMessage);
        }
        console.log(error);
      });
  }

  componentDidMount(){
    this.backSubscription = BackHandler.addEventListener('hardwareBackPress', this.onBackPressed);
    this.unsubscriber = onAuthStateChanged(auth, (user) => {
      if(user) {
        this.setState({user});
        const handleUrl = (url) => {
          if (!url) return;
          let { queryParams } = Linking.parse(url);
          if(queryParams && Object.keys(queryParams).length != 0){
            this.setState({scanInitial: true})
            this.navigate('scanner')
          }
        };
        Linking.getInitialURL().then(handleUrl)
        if (this.linkSubscription) this.linkSubscription.remove();
        this.linkSubscription = Linking.addEventListener('url', ({ url }) => handleUrl(url))
        update(ref(db, user.uid), {"name": user.email.substring(0, user.email.indexOf("@"))});
      } else {
        this.setState({user: null});
      }
    });
  }

  componentWillUnmount() {
    if (this.unsubscriber) {
      this.unsubscriber();
    }
    if (this.linkSubscription) {
      this.linkSubscription.remove();
    }
    if (this.backSubscription) {
      this.backSubscription.remove();
    }
  }

  onSignoutPressed = () => {
    signOut(auth);
  }

  onBackPressed = () => {
    if(this.state.user && this.state.page !== 'page') {
      this.navigate('user')
      return true
    }
    return false
  }

  navigate = (page) => {
    this.setState({page})
    if(page==='user'){
      this.setState({scanInitial: false})
    }
  }

  render() {
    let view;
    if(this.state.user){
      switch(this.state.page){
        case 'redeem':
          view = <Redeem navigate={this.navigate}/>;
          break;
        case 'scanner':
          view = <BarcodeScanner navigate={this.navigate} user={this.state.user} scanInitial={this.state.scanInitial}/>;
          break;
        case 'user':
        default:
          view = <User user={this.state.user} navigate={this.navigate}/>;
          break;
      }
    } else {
      view = (<View style={styles.container}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          autoComplete="email"
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={(inputEmail) => this.setState({inputEmail})}
        />
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Password"
          onChangeText={(inputPassword) => this.setState({inputPassword})}/>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            style={styles.button}
            onPress= {this.login}>
            Login
          </Button>

          <Button
            mode="contained"
            style={styles.button}
            onPress= {this.signUp}>
            Sign Up
          </Button>
        </View>
      </View>);
    }

    return (
      <SafeAreaProvider>
        <PaperProvider>
          <StatusBar style="light" />
          <Appbar.Header style={styles.header}>
            {this.state.user && this.state.page !== 'user' ? (
                <Appbar.BackAction color="#fff" onPress={this.onBackPressed} />) : null}
            <Appbar.Content title="Trash Cam" color="#fff" />
            {this.state.user ? (
                <Appbar.Action icon="exit-to-app" color="#fff" onPress={this.onSignoutPressed} />) : null}
          </Appbar.Header>
          {view}
        </PaperProvider>
      </SafeAreaProvider>
    );
  }
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    padding: 8,
  },
  input: {
    marginBottom: 8,
  },
  button: {
    margin: 16
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center"
  }
});
