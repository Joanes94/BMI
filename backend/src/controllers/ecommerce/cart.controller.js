const { adminDb, admin } = require('../../config/firebase');

const COLLECTION = 'carts';

const getCart = async (req, res, next) => {
  try {
    const docRef = adminDb.collection(COLLECTION).doc(req.user.uid);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(200).json({ cart: { items: [] } });
    }

    return res.status(200).json({ cart: { id: docSnap.id, ...docSnap.data() } });
  } catch (err) {
    next(err);
  }
};

const updateCart = async (req, res, next) => {
  try {
    const payload = {
      items: req.body.items,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = adminDb.collection(COLLECTION).doc(req.user.uid);
    await docRef.set(payload, { merge: true });

    const docSnap = await docRef.get();
    return res.status(200).json({ cart: { id: docSnap.id, ...docSnap.data() } });
  } catch (err) {
    next(err);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const docRef = adminDb.collection(COLLECTION).doc(req.user.uid);
    await docRef.set({ items: [], updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    return res.status(200).json({ message: 'Panier vide' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, updateCart, clearCart };
