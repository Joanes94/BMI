const { adminDb, admin } = require('../config/firebase');
const { syncEquipmentStatus, COLLECTIONS } = require('../services/equipment-status.service');

const SEVERITY_VALUES = ['LOW', 'MEDIUM', 'HIGH'];

const ensureEquipmentExists = async (equipmentId) => {
  const equipmentDoc = await adminDb.collection(COLLECTIONS.EQUIPMENTS).doc(equipmentId).get();
  return equipmentDoc.exists;
};

/**
 * POST /api/breakdowns
 */
const createBreakdown = async (req, res, next) => {
  try {
    const { equipmentId, description, severity } = req.body;

    if (!SEVERITY_VALUES.includes(severity)) {
      return res.status(400).json({ message: 'Gravite invalide' });
    }

    const exists = await ensureEquipmentExists(equipmentId);
    if (!exists) {
      return res.status(404).json({ message: 'Equipement introuvable' });
    }

    const payload = {
      equipmentId,
      reportedBy: req.user.uid,
      description,
      severity,
      status: 'OPEN',
      reportedAt: admin.firestore.FieldValue.serverTimestamp(),
      resolvedAt: null,
    };

    const docRef = await adminDb.collection(COLLECTIONS.BREAKDOWNS).add(payload);
    await syncEquipmentStatus(equipmentId);

    const docSnap = await docRef.get();
    return res.status(201).json({ id: docRef.id, breakdown: docSnap.data() });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/breakdowns
 */
const listBreakdowns = async (req, res, next) => {
  try {
    const { equipmentId, status, severity, reportedBy } = req.query;
    let query = adminDb.collection(COLLECTIONS.BREAKDOWNS);

    if (equipmentId) query = query.where('equipmentId', '==', equipmentId);
    if (status) query = query.where('status', '==', status);
    if (severity) query = query.where('severity', '==', severity);
    if (reportedBy) query = query.where('reportedBy', '==', reportedBy);

    const snapshot = await query.get();
    const breakdowns = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.status(200).json({ breakdowns });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/breakdowns/:id/resolve
 */
const resolveBreakdown = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTIONS.BREAKDOWNS).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Panne introuvable' });
    }

    const breakdown = docSnap.data();

    if (breakdown.status === 'RESOLVED') {
      return res.status(400).json({ message: 'Panne deja resolue' });
    }

    await docRef.update({
      status: 'RESOLVED',
      resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (breakdown.equipmentId) {
      await syncEquipmentStatus(breakdown.equipmentId);
    }

    const updatedSnap = await docRef.get();
    return res.status(200).json({
      message: 'Panne resolue',
      breakdown: { id, ...updatedSnap.data() },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/breakdowns/:id
 */
const deleteBreakdown = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTIONS.BREAKDOWNS).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Panne introuvable' });
    }

    const { equipmentId } = docSnap.data();

    await docRef.delete();

    if (equipmentId) {
      await syncEquipmentStatus(equipmentId);
    }

    return res.status(200).json({ message: 'Panne supprimee', id });
  } catch (err) {
    next(err);
  }
};

module.exports = { createBreakdown, listBreakdowns, resolveBreakdown, deleteBreakdown };