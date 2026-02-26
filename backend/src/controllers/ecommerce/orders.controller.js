const { adminDb, admin } = require('../../config/firebase');

const COLLECTION = 'orders';
const PAYMENT_METHODS = ['CARD', 'MOBILE_MONEY', 'TRANSFER', 'CASH'];

const listOrders = async (req, res, next) => {
  try {
    const { status, all } = req.query;
    let query = adminDb.collection(COLLECTION);

    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin || !all) {
      query = query.where('userId', '==', req.user.uid);
    }

    if (status) {
      query = query.where('status', '==', status);
    }

    const snapshot = await query.get();
    const orders = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Commande introuvable' });
    }

    const order = docSnap.data();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin && order.userId !== req.user.uid) {
      return res.status(403).json({ message: 'Acces refuse' });
    }

    return res.status(200).json({ id, order });
  } catch (err) {
    next(err);
  }
};

const createOrder = async (req, res, next) => {
  try {
    const { items, total, shippingAddress } = req.body;

    const payload = {
      items,
      total: Number(total),
      shippingAddress,
      status: 'PENDING',
      userId: req.user.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await adminDb.collection(COLLECTION).add(payload);
    const docSnap = await docRef.get();

    return res.status(201).json({ id: docRef.id, order: docSnap.data() });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/ecommerce/orders/:id/pay
 */
const payOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paymentMethod } = req.body;

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ message: 'Methode de paiement invalide' });
    }

    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Commande introuvable' });
    }

    const order = docSnap.data();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin && order.userId !== req.user.uid) {
      return res.status(403).json({ message: 'Acces refuse' });
    }

    if (order.status === 'PAID') {
      return res.status(400).json({ message: 'Commande deja payee' });
    }

    await docRef.update({
      status: 'PAID',
      paymentMethod,
      paidAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const updatedSnap = await docRef.get();
    return res.status(200).json({ id, order: updatedSnap.data() });
  } catch (err) {
    next(err);
  }
};

module.exports = { listOrders, getOrderById, createOrder, payOrder };
