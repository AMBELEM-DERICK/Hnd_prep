import { initializeApp } from 'firebase/app';
import { getFirestore, serverTimestamp, setDoc, doc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCeP_EBMLK4IV7bxnI4BjQROvaZ5r8TbLo",
  authDomain: "hnd-prep.firebaseapp.com",
  projectId: "hnd-prep",
  storageBucket: "hnd-prep.firebasestorage.app",
  messagingSenderId: "608653337532",
  appId: "1:608653337532:web:ec870bfd39e02c498b01b9",
  measurementId: "G-4MKT6KZL07"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log('🔥 Firebase initialized with project:', firebaseConfig.projectId);
console.log('📊 Firestore instance:', db);

// Simple test function
export const testSimpleFirestore = async () => {
  try {
    console.log('🧪 Starting simple Firestore test...');
    console.log('📊 Firestore instance:', db);
    console.log('🔑 Project ID:', firebaseConfig.projectId);
    
    const testData = {
      message: "Hello Firestore!",
      timestamp: serverTimestamp(),
      test: true,
      projectId: firebaseConfig.projectId
    };
    
    console.log('📝 Data to save:', testData);
    
    const docRef = doc(db, 'simple_test', 'document1');
    console.log('📝 Document reference:', docRef);
    
    await setDoc(docRef, testData);
    
    console.log('✅ Simple test successful!');
    return true;
  } catch (error: any) {
    console.error('❌ Simple test failed:', error);
    console.error('Error type:', typeof error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    return false;
  }
};

export default db;