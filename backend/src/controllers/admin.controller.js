const { adminAuth, adminDb } = require('../config/firebase');

const ROLES_ALLOWED = ['TECHNICIEN', 'GESTIONNAIRE', 'ADMIN', 'CLIENT'];

/**
 * GET /api/admin/users
 * Lister tous les utilisateurs (optionnel: ?role=TECHNICIEN)
 */
const listUsers = async (req, res, next) => {
  const { role } = req.query;

  if (role && !ROLES_ALLOWED.includes(role)) {
    return res.status(400).json({
      message: `Rôle invalide. Valeurs acceptées : ${ROLES_ALLOWED.join(', ')}`,
    });
  }

  try {
    let query = adminDb.collection('users');
    if (role) {
      query = query.where('role', '==', role);
    }

    const snapshot = await query.get();
    const users = snapshot.docs.map((doc) => ({ uid: doc.id, ...doc.data() }));

    return res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/users/:uid/role
 * Changer le rôle d'un utilisateur
 */
const changeRole = async (req, res, next) => {
  const { uid } = req.params;
  const { role } = req.body;

  if (!role || !ROLES_ALLOWED.includes(role)) {
    return res.status(400).json({
      message: `Rôle invalide. Valeurs acceptées : ${ROLES_ALLOWED.join(', ')}`,
    });
  }

  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    await adminDb.collection('users').doc(uid).update({ role });

    return res.status(200).json({ message: `Rôle mis à jour : ${role}`, uid });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/users/:uid/status
 * Activer ou désactiver un compte utilisateur
 */
const toggleAccount = async (req, res, next) => {
  const { uid } = req.params;

  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    const actifActuel = userDoc.data().actif;
    const nouvelEtat = !actifActuel;

    await adminDb.collection('users').doc(uid).update({ actif: nouvelEtat });
    await adminAuth.updateUser(uid, { disabled: !nouvelEtat });

    return res.status(200).json({
      message: `Compte ${nouvelEtat ? 'activé' : 'désactivé'} avec succès`,
      uid,
      actif: nouvelEtat,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/admin/users/:uid
 * Supprimer un compte utilisateur
 */
const deleteUser = async (req, res, next) => {
  const { uid } = req.params;

  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    await adminDb.collection('users').doc(uid).delete();
    await adminAuth.deleteUser(uid);

    return res.status(200).json({ message: 'Utilisateur supprimé avec succès', uid });
  } catch (err) {
    next(err);
  }
};

module.exports = { listUsers, changeRole, toggleAccount, deleteUser };
