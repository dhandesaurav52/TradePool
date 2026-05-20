import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Check if admin
        const isHardcodedAdmin = firebaseUser.email?.trim().toLowerCase() === 'dhandesaurav37@gmail.com';
        let isDbAdmin = false;
        
        try {
          const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
          isDbAdmin = adminDoc.exists();
        } catch (e) {
          console.warn("Admin check failed:", e);
        }

        setIsAdmin(isHardcodedAdmin || isDbAdmin);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    if (isLoggingIn) return;
    
    setIsLoggingIn(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      // Ignore common errors that don't need a loud alert
      const ignoredErrors = [
        'auth/popup-closed-by-user',
        'auth/cancelled-popup-request'
      ];
      
      if (ignoredErrors.includes(error.code)) {
        console.log("Login attempt cancelled or closed by user.");
        return;
      }

      console.error("Login failed:", error);
      if (error.code === 'auth/popup-blocked') {
        alert("Sign-in popup was blocked by your browser. Please allow popups for this site and try again.");
      } else if (error.code === 'auth/network-request-failed') {
        alert("Authentication failed due to a network error. This is commonly caused by: \n1. Ad-blockers or firewalls blocking Google services.\n2. Third-party cookies being disabled in your browser.\n3. The domain not being authorized in Firebase Console.\n\nPlease try disabling ad-blockers or opening the app in a new tab/incognito mode.");
      } else {
        alert(`Authentication Error: ${error.message}`);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error("Password reset failed:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, login, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
