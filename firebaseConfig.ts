import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPhoneNumber, RecaptchaVerifier, updateProfile } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, getFirestore, query, serverTimestamp, setDoc, where } from 'firebase/firestore';

// Your web app's Firebase configuration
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

// Initialize and export services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Generate random 6-digit OTP
const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Test function to check Firestore connectivity
export const testFirestoreConnection = async (): Promise<boolean> => {
  try {
    const testDoc = {
      test: true,
      timestamp: serverTimestamp()
    };
    await setDoc(doc(db, 'test', 'connection'), testDoc);
    console.log('✅ Firestore connection successful');
    return true;
  } catch (error) {
    console.error('❌ Firestore connection failed:', error);
    return false;
  }
};

// Send OTP via email using a Cloud Function
const sendOTPEmail = async (email: string, name: string, otp: string): Promise<boolean> => {
  try {
    // For now, just log the OTP (upgrade to Blaze plan to enable email sending)
    console.log('==========================================');
    console.log('OTP FOR TESTING:', otp);
    console.log('Email:', email);
    console.log('Name:', name);
    console.log('==========================================');
    
    // TODO: Uncomment this after upgrading to Blaze plan
    /*
    const response = await fetch('https://us-central1-hnd-prep.cloudfunctions.net/sendOTPEmail', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        name: name,
        otp: otp
      })
    });

    const result = await response.json();
    return result.success || false;
    */
    
    return true; // Return true for testing
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Firebase utility functions for Phone Authentication
export const firebaseUtils = {
  /**
   * Send OTP to phone number
   */
  sendPhoneOTP: async (
    phone: string,
    name: string,
    password?: string
  ): Promise<{ success: boolean; error?: string; userId?: string; otp?: string; confirmation?: any }> => {
    try {
      // Validate phone number
      if (!phone.trim()) {
        return { success: false, error: 'Phone number is required' };
      }

      // Format phone number (ensure it starts with +)
      let formattedPhone = phone.trim();
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+237' + formattedPhone; // Default Cameroon country code
      }

      // Generate OTP for testing (in production, use Firebase Phone Auth)
      const otp = generateOTP();
      const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

      console.log('==========================================');
      console.log('OTP FOR TESTING (SMS):', otp);
      console.log('Phone:', formattedPhone);
      console.log('Name:', name);
      console.log('==========================================');

      // Create a temporary user ID based on phone number
      const tempUserId = 'temp_' + formattedPhone.replace(/\D/g, '');

      // Store OTP data in Firestore (in production, this would be handled by Firebase Phone Auth)
      const otpData = {
        phone: formattedPhone,
        name: name.trim(),
        password: password || null,
        otp: otp,
        otpCreatedAt: serverTimestamp(),
        otpExpiresAt: otpExpiresAt.toISOString(),
        status: 'pending'
      };
      
      console.log('🔥 About to store OTP data:', {
        tempUserId,
        collection: 'temp_users',
        data: otpData
      });
      
      console.log('📦 Firestore instance:', db);
      console.log('📝 Document reference:', doc(db, 'temp_users', tempUserId));
      
      await setDoc(doc(db, 'temp_users', tempUserId), otpData);
      
      console.log('✅ OTP data stored successfully for tempUserId:', tempUserId);

      return { 
        success: true, 
        userId: tempUserId, 
        otp: otp,
        confirmation: { phone: formattedPhone } // Mock confirmation object
      };

    } catch (error: any) {
      console.error('Send phone OTP error:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      return { success: false, error: error.message || 'Failed to send OTP' };
    }
  },

  /**
   * Verify phone OTP and create user account
   */
  verifyPhoneOTP: async (
    tempUserId: string,
    enteredOTP: string,
    name: string,
    phone: string
  ): Promise<{ success: boolean; error?: string; userId?: string }> => {
    try {
      // Get temp user data
      const tempUserDocRef = doc(db, 'temp_users', tempUserId);
      const tempUserDoc = await getDoc(tempUserDocRef);
      
      if (!tempUserDoc.exists()) {
        return { success: false, error: 'OTP session expired. Please try again.' };
      }

      const tempUserData = tempUserDoc.data();
      const storedOTP = tempUserData?.otp;
      const otpExpiresAt = tempUserData?.otpExpiresAt;

      // Check if OTP has expired
      if (new Date() > new Date(otpExpiresAt)) {
        return { success: false, error: 'OTP has expired. Please request a new one.' };
      }

      // Verify OTP
      if (storedOTP !== enteredOTP) {
        return { success: false, error: 'Invalid OTP. Please try again.' };
      }

      // Create permanent user account
      const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      await setDoc(doc(db, 'users', userId), {
        name: name.trim(),
        phone: phone.trim(),
        uid: userId,
        createdAt: serverTimestamp(),
        profileComplete: false,
        isVerified: true,
        verifiedAt: serverTimestamp(),
      });

      // Clean up temp user data
      await setDoc(tempUserDocRef, { status: 'verified' }, { merge: true });

      console.log('User account created successfully:', userId);

      return { success: true, userId: userId };

    } catch (error: any) {
      console.error('Verify phone OTP error:', error);
      return { success: false, error: error.message || 'Failed to verify OTP' };
    }
  },

  /**
   * Handle user login with phone number and password
   */
  handlePhoneLogin: async (
    phone: string
  ): Promise<{ success: boolean; error?: string; userId?: string; otp?: string }> => {
    try {
      // Validate phone number
      if (!phone.trim()) {
        return { success: false, error: 'Phone number is required' };
      }

      // Format phone number
      let formattedPhone = phone.trim();
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+237' + formattedPhone;
      }

      // Check if user exists
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('phone', '==', formattedPhone));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, error: 'No account found with this phone number' };
      }

      // Generate OTP for login
      const otp = generateOTP();
      const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

      console.log('==========================================');
      console.log('LOGIN OTP FOR TESTING (SMS):', otp);
      console.log('Phone:', formattedPhone);
      console.log('==========================================');

      // Store login OTP
      const loginUserId = 'login_' + formattedPhone.replace(/\D/g, '');
      await setDoc(doc(db, 'login_attempts', loginUserId), {
        phone: formattedPhone,
        otp: otp,
        otpCreatedAt: serverTimestamp(),
        otpExpiresAt: otpExpiresAt.toISOString(),
        status: 'pending'
      });

      return { success: true, userId: loginUserId, otp: otp };

    } catch (error: any) {
      console.error('Phone login error:', error);
      return { success: false, error: error.message || 'Failed to send login OTP' };
    }
  },

  /**
   * Verify login OTP
   */
  verifyLoginOTP: async (
    loginUserId: string,
    enteredOTP: string
  ): Promise<{ success: boolean; error?: string; userId?: string }> => {
    try {
      // Get login attempt data
      const loginDocRef = doc(db, 'login_attempts', loginUserId);
      const loginDoc = await getDoc(loginDocRef);
      
      if (!loginDoc.exists()) {
        return { success: false, error: 'Login session expired. Please try again.' };
      }

      const loginData = loginDoc.data();
      const storedOTP = loginData?.otp;
      const otpExpiresAt = loginData?.otpExpiresAt;
      const phone = loginData?.phone;

      // Check if OTP has expired
      if (new Date() > new Date(otpExpiresAt)) {
        return { success: false, error: 'OTP has expired. Please request a new one.' };
      }

      // Verify OTP
      if (storedOTP !== enteredOTP) {
        return { success: false, error: 'Invalid OTP. Please try again.' };
      }

      // Find the actual user
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('phone', '==', phone));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, error: 'User account not found' };
      }

      const userDoc = querySnapshot.docs[0];
      const userId = userDoc.id;

      // Clean up login attempt
      await setDoc(loginDocRef, { status: 'verified' }, { merge: true });

      console.log('User logged in successfully:', userId);

      return { success: true, userId: userId };

    } catch (error: any) {
      console.error('Verify login OTP error:', error);
      return { success: false, error: error.message || 'Failed to verify OTP' };
    }
  },

  // Sign out function
  handleSignOut: async () => {
    try {
      // For phone auth, we just clear local state
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // Get current user (for phone auth, this would be stored locally)
  getCurrentUser: () => {
    return null; // In phone auth, user is managed locally
  },

  // Test Firestore connection
  testFirestoreConnection: async (): Promise<boolean> => {
    try {
      const testDoc = {
        test: true,
        timestamp: serverTimestamp()
      };
      await setDoc(doc(db, 'test', 'connection'), testDoc);
      console.log('✅ Firestore connection successful');
      return true;
    } catch (error) {
      console.error('❌ Firestore connection failed:', error);
      return false;
    }
  },
};

export default firebaseUtils;