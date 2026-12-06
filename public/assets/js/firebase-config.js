/* Firebase Console -> Project settings -> Your apps -> Web app -> copy the config here. */
window.FIREBASE_CONFIG = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT',
  storageBucket: 'YOUR_PROJECT.appspot.com',   // only used if useStorage is true
  appId: 'YOUR_APP_ID'
};
// false = images are compressed and saved inside Firestore (free, no billing). true = Firebase Storage (needs Blaze plan).
window.FIREBASE_USE_STORAGE = false;
