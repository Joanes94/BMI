const { adminDb, admin } = require('../../config/firebase');

const COLLECTION = 'categories';

const listCategories = async (req, res, next) => {
  try {
    const snapshot = await adminDb.collection(COLLECTION).get();
    const categories = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.status(200).json({ categories });
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const payload = {
      name,
      description: description || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await adminDb.collection(COLLECTION).add(payload);
    const docSnap = await docRef.get();

    return res.status(201).json({ id: docRef.id, category: docSnap.data() });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  const { id } = req.params;
  const updates = {};

  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.description !== undefined) updates.description = req.body.description;

  if (!Object.keys(updates).length) {
    return res.status(400).json({ message: 'Aucun champ a mettre a jour' });
  }

  try {
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Categorie introuvable' });
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();
    return res.status(200).json({ id, category: updatedSnap.data() });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  const { id } = req.params;

  try {
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Categorie introuvable' });
    }

    await docRef.delete();
    return res.status(200).json({ message: 'Categorie supprimee', id });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
