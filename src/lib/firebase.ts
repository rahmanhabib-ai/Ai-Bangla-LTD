import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  serverTimestamp,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = (firebaseConfig as any).firestoreDatabaseId
  ? getFirestore(app, (firebaseConfig as any).firestoreDatabaseId)
  : getFirestore(app);

// Test Firestore connection on client boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection notice:', error.message);
    }
  }
}
testConnection();

// Configure Google OAuth Provider with Workspace Scopes (Tasks & Calendar)
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/tasks');
googleProvider.addScope('https://www.googleapis.com/auth/tasks.readonly');
googleProvider.addScope('https://www.googleapis.com/auth/calendar');
googleProvider.addScope('https://www.googleapis.com/auth/calendar.events');
googleProvider.setCustomParameters({
  prompt: 'select_account consent',
});

// Cache variables
let cachedAccessToken: string | null = localStorage.getItem('aibangla_google_access_token');
let isSigningIn = false;

export interface StoredGoogleTokenState {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  accessToken: string;
  connectedAt: string;
  scopes: string[];
  updatedAt?: any;
}

/**
 * Persists user's Google OAuth tokens and connection info to Firestore
 */
export async function saveTokenToFirestore(data: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  accessToken: string;
  scopes: string[];
}): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', data.uid, 'integrations', 'google_workspace');
    const tokenPayload: StoredGoogleTokenState = {
      uid: data.uid,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL || '',
      accessToken: data.accessToken,
      connectedAt: new Date().toISOString(),
      scopes: data.scopes,
      updatedAt: serverTimestamp(),
    };
    await setDoc(userDocRef, tokenPayload, { merge: true });

    // Also write to global tokens collection for admin/backend lookup
    const globalTokenRef = doc(db, 'oauth_tokens', 'google_workspace');
    await setDoc(globalTokenRef, tokenPayload, { merge: true });
  } catch (err) {
    console.error('Error storing Google OAuth token in Firestore:', err);
  }
}

/**
 * Fetches token state from Firestore
 */
export async function fetchTokenFromFirestore(uid: string): Promise<StoredGoogleTokenState | null> {
  try {
    const userDocRef = doc(db, 'users', uid, 'integrations', 'google_workspace');
    const snapshot = await getDoc(userDocRef);
    if (snapshot.exists()) {
      return snapshot.data() as StoredGoogleTokenState;
    }
  } catch (err) {
    console.warn('Could not read Google OAuth token from Firestore:', err);
  }
  return null;
}

/**
 * Initiates Google OAuth Sign-In Popup using Firebase Auth & Google Credentials
 */
export async function signInWithGoogleOAuth(): Promise<{
  user: User;
  accessToken: string;
  email: string;
  scopes: string[];
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google OAuth access token from Firebase credential result');
    }

    const accessToken = credential.accessToken;
    cachedAccessToken = accessToken;
    localStorage.setItem('aibangla_google_access_token', accessToken);
    localStorage.setItem('aibangla_google_user_email', result.user.email || '');

    const grantedScopes = [
      'https://www.googleapis.com/auth/tasks',
      'https://www.googleapis.com/auth/tasks.readonly',
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events',
    ];

    // Store in Firestore securely
    await saveTokenToFirestore({
      uid: result.user.uid,
      email: result.user.email || '',
      displayName: result.user.displayName || 'Ai Bangla Admin',
      photoURL: result.user.photoURL || '',
      accessToken,
      scopes: grantedScopes,
    });

    // Notify backend API
    await fetch('/api/google-connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: result.user.email,
        scopes: grantedScopes,
      }),
    });

    return {
      user: result.user,
      accessToken,
      email: result.user.email || '',
      scopes: grantedScopes,
    };
  } catch (error: any) {
    console.error('Google OAuth2 Sign-In Failed:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
}

/**
 * Sign out and clear stored tokens
 */
export async function signOutGoogleOAuth(): Promise<void> {
  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const userDocRef = doc(db, 'users', currentUser.uid, 'integrations', 'google_workspace');
      await deleteDoc(userDocRef).catch(() => {});
    }
    await signOut(auth);
  } catch (err) {
    console.error('Error during Google OAuth signout:', err);
  } finally {
    cachedAccessToken = null;
    localStorage.removeItem('aibangla_google_access_token');
    localStorage.removeItem('aibangla_google_user_email');
    await fetch('/api/google-disconnect', { method: 'POST' }).catch(() => {});
  }
}

/**
 * Returns cached Google access token if available
 */
export function getGoogleAccessToken(): string | null {
  return cachedAccessToken || localStorage.getItem('aibangla_google_access_token');
}

/**
 * Subscribe to auth state changes to restore session across page reloads
 */
export function subscribeToAuthChanges(
  onSuccess: (user: User, token: string | null) => void,
  onFailed: () => void
) {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const token = getGoogleAccessToken();
      // Restore token from Firestore if not in local state
      let firestoreToken: string | null = token;
      if (!firestoreToken) {
        const storedData = await fetchTokenFromFirestore(user.uid);
        if (storedData?.accessToken) {
          firestoreToken = storedData.accessToken;
          cachedAccessToken = firestoreToken;
          localStorage.setItem('aibangla_google_access_token', firestoreToken);
          localStorage.setItem('aibangla_google_user_email', storedData.email);
        }
      }
      onSuccess(user, firestoreToken);
    } else {
      cachedAccessToken = null;
      onFailed();
    }
  });
}
