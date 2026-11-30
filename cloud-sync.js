/**
 * GATE CS 2027 — Firebase Auth & Cloud Firestore Sync Module
 * Uses Firebase Compat Web SDK v10 via classic <script> tags so it works on both
 * GitHub Pages (https://), localhost (http://), and local file:// without module CORS issues.
 */

(function () {
  'use strict';

  const cfg = window.GATE_FIREBASE_CONFIG;
  const isConfigured = !!(
    cfg &&
    cfg.apiKey &&
    cfg.projectId &&
    !cfg.apiKey.startsWith('YOUR_') &&
    !cfg.projectId.startsWith('YOUR_')
  );

  let auth = null;
  let db = null;
  let currentUser = null;
  let syncTimer = null;
  let isApplyingRemote = false;

  function updateUI(statusText, mode = 'idle') {
    if (window.GATE_CLOUD_UI && typeof window.GATE_CLOUD_UI.onStatusChange === 'function') {
      window.GATE_CLOUD_UI.onStatusChange({
        configured: isConfigured,
        user: currentUser,
        statusText,
        mode
      });
    }
  }

  async function pullAndMergeFromCloud(user) {
    if (!db || !user) return;
    updateUI('Syncing...', 'syncing');
    try {
      const ref = db.collection('users').doc(user.uid);
      const snap = await ref.get();
      if (snap.exists) {
        const data = snap.data();
        if (data && data.progress && window.GATE_CLOUD_UI && window.GATE_CLOUD_UI.mergeRemoteProgress) {
          isApplyingRemote = true;
          try {
            window.GATE_CLOUD_UI.mergeRemoteProgress(data.progress);
          } finally {
            isApplyingRemote = false;
          }
        }
      }
      await pushProgressToCloud(user, true);
      updateUI('Synced', 'synced');
    } catch (err) {
      console.error('Cloud sync pull failed:', err);
      updateUI('Sync error', 'error');
    }
  }

  async function pushProgressToCloud(user = currentUser, silent = false) {
    if (!db || !user || isApplyingRemote) return;
    if (!window.GATE_CLOUD_UI || !window.GATE_CLOUD_UI.exportLocalProgress) return;
    if (!silent) updateUI('Syncing...', 'syncing');
    try {
      const progress = window.GATE_CLOUD_UI.exportLocalProgress();
      await db.collection('users').doc(user.uid).set(
        {
          email: user.email || '',
          displayName: user.displayName || '',
          updatedAt: Date.now(),
          progress
        },
        { merge: true }
      );
      updateUI('Synced', 'synced');
    } catch (err) {
      console.error('Cloud sync push failed:', err);
      updateUI('Sync error', 'error');
    }
  }

  function schedulePush() {
    if (!currentUser || !isConfigured || isApplyingRemote) return;
    if (syncTimer) clearTimeout(syncTimer);
    updateUI('Saving...', 'syncing');
    syncTimer = setTimeout(() => {
      pushProgressToCloud(currentUser);
    }, 1200);
  }

  function formatAuthError(err) {
    const code = err && err.code ? err.code : '';
    if (code === 'auth/operation-not-supported-in-this-environment') {
      return 'Browser sign-in requires http://localhost or your GitHub Pages https:// URL (not file://).';
    }
    if (code === 'auth/unauthorized-domain') {
      return `Domain "${window.location.hostname || 'file://'}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    if (code === 'auth/popup-closed-by-user') return 'Sign-in popup was closed before completing.';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Invalid email or password.';
    }
    if (code === 'auth/email-already-in-use') return 'An account with this email already exists. Try signing in instead.';
    if (code === 'auth/weak-password') return 'Password should be at least 6 characters.';
    if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
    return err && err.message ? err.message : 'Authentication failed.';
  }

  if (isConfigured && typeof window.firebase !== 'undefined') {
    try {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(cfg);
      }
      auth = window.firebase.auth();
      db = window.firebase.firestore();

      auth.getRedirectResult().catch((err) => {
        if (err) console.warn('Redirect sign-in error:', err);
      });

      auth.onAuthStateChanged(async (user) => {
        currentUser = user;
        if (user) {
          await pullAndMergeFromCloud(user);
        } else {
          updateUI('Sign In', 'idle');
        }
      });

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && currentUser) {
          pullAndMergeFromCloud(currentUser);
        }
      });
    } catch (err) {
      console.error('Firebase init failed:', err);
      updateUI('Config error', 'error');
    }
  } else if (!isConfigured) {
    updateUI('Sign In', 'unconfigured');
  } else {
    updateUI('Sign In', 'error');
  }

  window.GATE_CLOUD = {
    isConfigured: () => isConfigured,
    isSdkLoaded: () => !!(auth && db),
    getUser: () => currentUser,
    schedulePush,
    syncNow: () => pullAndMergeFromCloud(currentUser),

    async signInWithGoogle() {
      if (!auth) throw new Error('Firebase SDK is not loaded. Check your internet connection or open via http:// / https://.');
      if (window.location.protocol === 'file:') {
        throw new Error('Google Sign-In requires http://localhost or your live GitHub Pages URL (https://) — browsers block OAuth popups on file://.');
      }
      const provider = new window.firebase.auth.GoogleAuthProvider();
      try {
        const res = await auth.signInWithPopup(provider);
        return res.user;
      } catch (err) {
        if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
          await auth.signInWithRedirect(provider);
          return null;
        }
        throw new Error(formatAuthError(err));
      }
    },

    async signInEmail(email, password) {
      if (!auth) throw new Error('Firebase SDK is not loaded. Check your internet connection.');
      try {
        const res = await auth.signInWithEmailAndPassword(email, password);
        return res.user;
      } catch (err) {
        throw new Error(formatAuthError(err));
      }
    },

    async signUpEmail(email, password, displayName) {
      if (!auth) throw new Error('Firebase SDK is not loaded. Check your internet connection.');
      try {
        const res = await auth.createUserWithEmailAndPassword(email, password);
        if (displayName && res.user) {
          await res.user.updateProfile({ displayName: displayName.trim() });
        }
        return res.user;
      } catch (err) {
        throw new Error(formatAuthError(err));
      }
    },

    async resetPassword(email) {
      if (!auth) throw new Error('Firebase SDK is not loaded. Check your internet connection.');
      try {
        await auth.sendPasswordResetEmail(email);
      } catch (err) {
        throw new Error(formatAuthError(err));
      }
    },

    async logout() {
      if (!auth) return;
      await auth.signOut();
    }
  };
})();
