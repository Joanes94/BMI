const { adminAuth, adminDb, clientAuth } = require('../config/firebase');
const { signInWithEmailAndPassword } = require('firebase/auth');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES_ALLOWED = ['TECHNICIEN', 'GESTIONNAIRE', 'ADMIN', 'CLIENT'];

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  const { nom, prenoms, email, sexe, role, password, passwordConfirm, telephone } = req.body;

  // Validation des champs requis
  if (!nom || !prenoms || !email || !sexe || !role || !password || !passwordConfirm || !telephone) {
    return res.status(400).json({ message: 'Tous les champs sont requis' });
  }

  // Validation format email
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ message: 'Format email invalide' });
  }

  // Validation sexe
  if (!['M', 'F'].includes(sexe)) {
    return res.status(400).json({ message: 'Sexe invalide. Valeurs acceptées : M, F' });
  }

  // Validation rôle
  if (!ROLES_ALLOWED.includes(role)) {
    return res.status(400).json({
      message: `Rôle invalide. Valeurs acceptées : ${ROLES_ALLOWED.join(', ')}`,
    });
  }

  // Confirmation mot de passe
  if (password !== passwordConfirm) {
    return res.status(400).json({ message: 'Les mots de passe ne correspondent pas' });
  }

  // Longueur minimale mot de passe
  if (password.length < 6) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
  }

  try {
    const userRecord = await adminAuth.createUser({ email: email.trim().toLowerCase(), password });

    await adminDb.collection('users').doc(userRecord.uid).set({
      nom,
      prenoms,
      email: email.trim().toLowerCase(),
      sexe,
      role,
      telephone,
      actif: true,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({
      message: 'Compte créé avec succès',
      uid: userRecord.uid,
    });
  } catch (err) {
    if (err.code === 'auth/email-already-exists') {
      return res.status(409).json({ message: 'Email déjà utilisé' });
    }
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email et mot de passe requis' });
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ message: 'Format email invalide' });
  }

  try {
    const userCredential = await signInWithEmailAndPassword(
      clientAuth,
      email.trim().toLowerCase(),
      password
    );
    const idToken = await userCredential.user.getIdToken();

    const userDoc = await adminDb.collection('users').doc(userCredential.user.uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Profil utilisateur introuvable' });
    }

    const userData = userDoc.data();

    if (!userData.actif) {
      return res.status(403).json({ message: 'Compte désactivé. Contactez un administrateur.' });
    }

    return res.status(200).json({
      message: 'Connexion réussie',
      token: idToken,
      uid: userCredential.user.uid,
      role: userData.role,
    });
  } catch (err) {
    if (
      err.code === 'auth/user-not-found' ||
      err.code === 'auth/wrong-password' ||
      err.code === 'auth/invalid-credential'
    ) {
      return res.status(401).json({ message: 'Identifiants incorrects' });
    }
    next(err);
  }
};

module.exports = { register, login };
