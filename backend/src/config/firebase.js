const admin = require('firebase-admin');
const { initializeApp, getApps } = require('firebase/app');
const { getAuth } = require('firebase/auth');
const { getStorage } = require('firebase/storage');

// ── Firebase Admin SDK ────────────────────────────────
let serviceAccount;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    // Option 1 : chemin vers le fichier JSON (recommandé)
    serviceAccount = require(require('path').resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH));
  } else {
    // Option 2 : JSON inline dans .env.local
    // On corrige les sauts de ligne réels qui corrompent le JSON
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) throw new Error('manquant');
    serviceAccount = JSON.parse(raw);
    // Restaure les \n dans private_key si dotenv les a échappés
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }
  }
} catch (err) {
  throw new Error(
    'FIREBASE_SERVICE_ACCOUNT invalide dans .env.local — ' +
    'utilise FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json à la place'
  );
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();

// ── Firebase Client SDK ───────────────────────────────
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
};

const clientApp = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
const clientAuth = getAuth(clientApp);
const storage = getStorage(clientApp);

module.exports = { admin, adminDb, adminAuth, clientAuth, storage };
