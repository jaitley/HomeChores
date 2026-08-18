import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAP-xU46IBTiYgItrlZQpZ614kU-sxRiys",
  authDomain: "djs-home-chores.firebaseapp.com",
  projectId: "djs-home-chores",
  storageBucket: "djs-home-chores.firebasestorage.app",
  messagingSenderId: "956996085803",
  appId: "1:956996085803:web:5e2e5e9c32a04d1b29626e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Set persistence to local
setPersistence(auth, browserLocalPersistence);
export { auth };
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);