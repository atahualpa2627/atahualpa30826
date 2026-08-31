/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App instance safely (singleton pattern)
let appInstance: any = null;
let authInstance: any = null;

export const getFirebaseAuth = () => {
  if (!authInstance) {
    try {
      appInstance = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
      authInstance = getAuth(appInstance);
    } catch (e) {
      console.warn('Firebase Auth no disponible en este entorno:', e);
    }
  }
  return authInstance;
};

// Configure Google Auth Provider with Drive scopes
export const SCOPES = [
  'https://www.googleapis.com/auth/drive.file'
];

const getGoogleProvider = () => {
  const provider = new GoogleAuthProvider();
  SCOPES.forEach(scope => provider.addScope(scope));
  provider.setCustomParameters({
    prompt: 'select_account'
  });
  return provider;
};

// Flag to track sign-in state
let isSigningIn = false;
// In-memory token cache (never stored in localStorage for security)
let cachedAccessToken: string | null = null;

/**
 * Initialize auth state listener.
 */
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  try {
    const auth = getFirebaseAuth();
    if (!auth) {
      if (onAuthFailure) onAuthFailure();
      return () => {};
    }
    return onAuthStateChanged(auth, async (user: User | null) => {
      if (user && cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        if (onAuthFailure) onAuthFailure();
      }
    }, (err) => {
      console.warn('Auth state error:', err);
      if (onAuthFailure) onAuthFailure();
    });
  } catch (e) {
    console.warn('initAuth initialization skipped:', e);
    if (onAuthFailure) onAuthFailure();
    return () => {};
  }
};

/**
 * Trigger Google Sign-In popup and retrieve user + OAuth access token.
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error('Servicio de autenticación no inicializado.');
    }
    isSigningIn = true;
    const provider = getGoogleProvider();
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('No se pudo obtener el token de acceso OAuth para Google Drive.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Error al iniciar sesión con Google:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Get current in-memory access token.
 */
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

/**
 * Sign out and clear cached token.
 */
export const logoutGoogle = async () => {
  const auth = getFirebaseAuth();
  if (auth) {
    await signOut(auth);
  }
  cachedAccessToken = null;
};
