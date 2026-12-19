import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type FirebaseUser,
  db
} from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: (notification?: any) => void;
          renderButton: (parent: HTMLElement, options: any) => void;
        };
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: any; error_description?: string }) => void;
            error_callback?: (error: any) => void;
          }) => {
            requestAccessToken: (overrideConfig?: any) => void;
          };
        };
      };
    };
  }
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'Super Admin' | 'Admin' | 'Property Manager' | 'Executive';
  isAdmin: boolean;
  isSuperAdmin: boolean;
  emailVerified?: boolean;
  isLocalPreview?: boolean;
}

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  authError: string | null;
  setAuthError: (err: string | null) => void;
  signInWithGoogle: () => Promise<void>;
  signInAsGuestPreview: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SUPER_ADMIN_EMAIL = 'kalyanvaddepalli03@gmail.com';
const STORAGE_KEY_GUEST_PREVIEW = 'vassetraa_guest_preview_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const buildAuthenticatedProfile = async (user: FirebaseUser): Promise<UserProfile> => {
    const email = (user.email || '').trim();
    const isSuper = Boolean(
      user.emailVerified &&
      email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    );

    let hasAdminRecord = false;
    if (!isSuper && user.emailVerified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        hasAdminRecord = adminSnap.exists();
      } catch {
        hasAdminRecord = false;
      }
    }

    const role: UserProfile['role'] = isSuper ? 'Super Admin' : hasAdminRecord ? 'Admin' : 'Executive';
    const displayName = (user.displayName || email.split('@')[0] || 'Team Member').slice(0, 120);
    const photoURL = (
      user.photoURL ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=2563eb&color=fff`
    ).slice(0, 500);

    return {
      uid: user.uid,
      email,
      displayName,
      photoURL,
      role,
      isAdmin: isSuper || hasAdminRecord,
      isSuperAdmin: isSuper,
      emailVerified: Boolean(user.emailVerified),
      isLocalPreview: false
    };
  };

  const syncUserToFirestore = async (profile: UserProfile) => {
    if (!auth.currentUser || auth.currentUser.uid !== profile.uid || profile.isLocalPreview) {
      return;
    }

    try {
      const userRef = doc(db, 'users', profile.uid);
      await setDoc(userRef, {
        email: profile.email.slice(0, 200),
        displayName: profile.displayName.slice(0, 120),
        photoURL: (profile.photoURL || '').slice(0, 500),
        role: profile.role,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      if (profile.isSuperAdmin && auth.currentUser.emailVerified) {
        try {
          const adminRef = doc(db, 'admins', profile.uid);
          await setDoc(adminRef, {
            email: profile.email.slice(0, 200),
            role: 'Super Admin',
            updatedAt: new Date().toISOString()
          }, { merge: true });
        } catch {
          // Non-blocking admin registry update
        }
      }
    } catch (err) {
      console.warn('Firestore profile sync skipped:', err);
    }
  };

  useEffect(() => {
    // Subscribe to Firebase Auth state as the single source of truth for real sessions
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email) {
        try {
          localStorage.removeItem(STORAGE_KEY_GUEST_PREVIEW);
        } catch {
          // ignore
        }
        const profile = await buildAuthenticatedProfile(user);
        setCurrentUser(user);
        setUserProfile(profile);
        syncUserToFirestore(profile);
      } else {
        setCurrentUser(null);
        // Only restore explicit non-privileged local preview mode if the user chose it
        try {
          const guestRaw = localStorage.getItem(STORAGE_KEY_GUEST_PREVIEW);
          if (guestRaw === '1') {
            setUserProfile({
              uid: 'local-guest-preview',
              email: 'preview@local.workspace',
              displayName: 'Workspace Preview',
              photoURL: 'https://ui-avatars.com/api/?name=Workspace+Preview&background=334155&color=fff',
              role: 'Executive',
              isAdmin: false,
              isSuperAdmin: false,
              emailVerified: false,
              isLocalPreview: true
            });
          } else {
            setUserProfile(null);
          }
        } catch {
          setUserProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user && result.user.email) {
        try {
          localStorage.removeItem(STORAGE_KEY_GUEST_PREVIEW);
        } catch {
          // ignore
        }
        const profile = await buildAuthenticatedProfile(result.user);
        setCurrentUser(result.user);
        setUserProfile(profile);
        syncUserToFirestore(profile);
      }
    } catch (error: any) {
      let errorMsg = 'Unable to complete Google sign-in. Please try again.';
      if (error?.code === 'auth/popup-blocked') {
        errorMsg = 'Sign-in popup was blocked by your browser. Please allow popups for this site or use Local Preview Mode below.';
      } else if (error?.code === 'auth/popup-closed-by-user') {
        errorMsg = 'Sign-in popup was closed before completing.';
      } else if (error?.code === 'auth/cancelled-popup-request') {
        errorMsg = 'Sign-in request was cancelled.';
      } else if (
        error?.code === 'auth/identity-toolkit-api-has-not-been-used' ||
        String(error?.message || '').includes('identitytoolkit.googleapis.com')
      ) {
        errorMsg = 'Google Sign-In is still activating on this Firebase project. You can continue in Local Preview Mode while it finishes enabling.';
      } else if (error?.message) {
        errorMsg = String(error.message);
      }
      setAuthError(errorMsg);
    }
  };

  // Explicit, non-privileged local workspace preview (never grants Admin / Super Admin)
  const signInAsGuestPreview = () => {
    setAuthError(null);
    try {
      localStorage.setItem(STORAGE_KEY_GUEST_PREVIEW, '1');
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setUserProfile({
      uid: 'local-guest-preview',
      email: 'preview@local.workspace',
      displayName: 'Workspace Preview',
      photoURL: 'https://ui-avatars.com/api/?name=Workspace+Preview&background=334155&color=fff',
      role: 'Executive',
      isAdmin: false,
      isSuperAdmin: false,
      emailVerified: false,
      isLocalPreview: true
    });
  };

  const logout = async () => {
    try {
      localStorage.removeItem(STORAGE_KEY_GUEST_PREVIEW);
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setCurrentUser(null);
      setUserProfile(null);
      setAuthError(null);
    }
  };

  const contextValue = useMemo(() => ({
    currentUser,
    userProfile,
    loading,
    authError,
    setAuthError,
    signInWithGoogle,
    signInAsGuestPreview,
    logout
  }), [currentUser, userProfile, loading, authError]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
