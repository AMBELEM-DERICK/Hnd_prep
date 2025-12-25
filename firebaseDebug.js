// Super minimal Firebase test
console.log('=== Firebase Debug Start ===');

try {
  console.log('1. Importing Firebase...');
  const { initializeApp } = require('firebase/app');
  const { getFirestore } = require('firebase/firestore');
  
  console.log('2. Firebase config:', {
    projectId: "hnd-prep",
    apiKey: "AIzaSyCeP_EBMLK4IV7bxnI4BjQROvaZ5r8TbLo"
  });
  
  console.log('3. Initializing Firebase...');
  const app = initializeApp({
    apiKey: "AIzaSyCeP_EBMLK4IV7bxnI4BjQROvaZ5r8TbLo",
    authDomain: "hnd-prep.firebaseapp.com",
    projectId: "hnd-prep",
    storageBucket: "hnd-prep.firebasestorage.app",
    messagingSenderId: "608653337532",
    appId: "1:608653337532:web:ec870bfd39e02c498b01b9"
  });
  
  console.log('4. Getting Firestore...');
  const db = getFirestore(app);
  console.log('Firestore instance:', db);
  
  console.log('5. Testing database connection...');
  
  // Try a simple read operation
  const { doc, getDoc } = require('firebase/firestore');
  const testRef = doc(db, 'debug', 'test1');
  
  getDoc(testRef).then((docSnapshot) => {
    console.log('6. Read operation successful!');
    console.log('Document exists:', docSnapshot.exists());
    if (docSnapshot.exists()) {
      console.log('Document data:', docSnapshot.data());
    }
  }).catch((error) => {
    console.error('6. Read operation failed:', error);
  });
  
} catch (error) {
  console.error('❌ Firebase debug failed:', error);
}

console.log('=== Firebase Debug End ===');