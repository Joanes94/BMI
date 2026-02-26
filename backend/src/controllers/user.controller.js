const { adminAuth, adminDb } = require('../config/firebase');

/**
 * GET /api/users/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const userDoc = await adminDb.collection('users').doc(req.user.uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Profil introuvable' });
    }

    return res.status(200).json({ profile: userDoc.data() });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/profile
 */
const updateProfile = async (req, res, next) => {
  const { nom, prenoms, sexe, telephone, adresse } = req.body;

  if (sexe && !['M', 'F'].includes(sexe)) {
    return res.status(400).json({ message: 'Sexe invalide. Valeurs acceptées : M, F' });
  }

  const updates = {};
  if (nom !== undefined) updates.nom = nom;
  if (prenoms !== undefined) updates.prenoms = prenoms;
  if (sexe !== undefined) updates.sexe = sexe;
  if (telephone !== undefined) updates.telephone = telephone;
  if (adresse !== undefined) updates.adresse = adresse;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Aucun champ à mettre à jour' });
  }

  try {
    await adminDb.collection('users').doc(req.user.uid).update(updates);

    return res.status(200).json({ message: 'Profil mis à jour', updates });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/profile
 * L'utilisateur supprime son propre compte
 */
const deleteAccount = async (req, res, next) => {
  try {
    await adminDb.collection('users').doc(req.user.uid).delete();
    await adminAuth.deleteUser(req.user.uid);

    return res.status(200).json({ message: 'Compte supprimé avec succès' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/technicians
 */
const listTechnicians = async (req, res, next) => {
  try {
    const snapshot = await adminDb
      .collection('users')
      .where('role', '==', 'TECHNICIEN')
      .get();

    const technicians = snapshot.docs.map((doc) => ({ uid: doc.id, ...doc.data() }));

    return res.status(200).json({ technicians });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, deleteAccount, listTechnicians };
