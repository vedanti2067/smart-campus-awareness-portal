import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyBcmU4q8Up4yEn9gein04T3njZzu60CARw",
  authDomain: "smart-campus-awareness-p-35ceb.firebaseapp.com",
  projectId: "smart-campus-awareness-p-35ceb",
  storageBucket: "smart-campus-awareness-p-35ceb.firebasestorage.app",
  messagingSenderId: "358667556129",
  appId: "1:358667556129:web:ae64d88ece0ba9c1979a60"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

window.auth = auth;
window.db = db;
