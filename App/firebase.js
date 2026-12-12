import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const config = {
  apiKey: "AIzaSyAts8T6yp3e1J1hhNO2WiHXqi_meioNY4g",
  authDomain: "smartsort.firebaseapp.com",
  databaseURL: "https://smartsort.firebaseio.com",
  projectId: "smartsort",
  storageBucket: "smartsort.appspot.com",
  messagingSenderId: "606208222810"
}

export const app = getApps().length ? getApp() : initializeApp(config);
export const db = getDatabase(app);

// Keep users signed in between launches (Firebase 5 did this automatically).
let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  // Already initialized (e.g. after a fast refresh).
  auth = getAuth(app);
}
export { auth };
