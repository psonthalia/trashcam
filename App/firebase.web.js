import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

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

export const auth = getAuth(app);
