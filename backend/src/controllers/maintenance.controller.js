const { adminDb, admin } = require('../config/firebase');
const { syncEquipmentStatus, COLLECTIONS } = require('../services/equipment-status.service');

const TYPES = ['PREVENTIVE', 'CORRECTIVE'];
const STATUS_VALUES = ['PENDING', 'DONE'];

const ensureEquipmentExists = async (equipmentId) => {
  const equipmentDoc = await adminDb.collection(COLLECTIONS.EQUIPMENTS).doc(equipmentId).get();
  return equipmentDoc.exists;
};

const buildMaintenancePayload = (data, { isCreate = false } = {}) => {
  const payload = {};

  if (data.equipmentId !== undefined) payload.equipmentId = data.equipmentId;
  if (data.type !== undefined) payload.type = data.type;
  if (data.description !== undefined) payload.description = data.description;
  if (data.date !== undefined) {
    const date = data.date instanceof Date ? data.date : new Date(data.date);
    payload.date = admin.firestore.Timestamp.fromDate(date);
  }
  if (data.nextMaintenanceDate !== undefined) {
    const next = data.nextMaintenanceDate instanceof Date
      ? data.nextMaintenanceDate
      : new Date(data.nextMaintenanceDate);
    payload.nextMaintenanceDate = admin.firestore.Timestamp.fromDate(next);
  }
  if (data.status !== undefined) payload.status = data.status;
  if (data.report !== undefined) payload.report = data.report;

  if (isCreate) {
    payload.technicianId = data.technicianId;
    payload.status = payload.status || 'PENDING';
  }

  return payload;
};

/**
 * POST /api/maintenances
 */
const createMaintenance = async (req, res, next) => {
  try {
    const payload = buildMaintenancePayload(
      { ...req.body, technicianId: req.user.uid },
      { isCreate: true }
    );

    if (!TYPES.includes(payload.type)) {
      return res.status(400).json({ message: 'Type de maintenance invalide' });
    }

    if (payload.status && !STATUS_VALUES.includes(payload.status)) {
      return res.status(400).json({ message: 'Statut de maintenance invalide' });
    }

    const exists = await ensureEquipmentExists(payload.equipmentId);
    if (!exists) {
      return res.status(404).json({ message: 'Equipement introuvable' });
    }

    const docRef = await adminDb.collection(COLLECTIONS.MAINTENANCES).add(payload);
    await syncEquipmentStatus(payload.equipmentId);

    const docSnap = await docRef.get();
    return res.status(201).json({ id: docRef.id, maintenance: docSnap.data() });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/maintenances
 */
const listMaintenances = async (req, res, next) => {
  try {
    const { equipmentId, technicianId, type } = req.query;
    let query = adminDb.collection(COLLECTIONS.MAINTENANCES);

    if (equipmentId) query = query.where('equipmentId', '==', equipmentId);
    if (technicianId) query = query.where('technicianId', '==', technicianId);
    if (type) query = query.where('type', '==', type);

    const snapshot = await query.get();
    const maintenances = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.status(200).json({ maintenances });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/maintenances/:equipmentId
 */
const listMaintenancesByEquipment = async (req, res, next) => {
  try {
    const { equipmentId } = req.params;

    const snapshot = await adminDb
      .collection(COLLECTIONS.MAINTENANCES)
      .where('equipmentId', '==', equipmentId)
      .get();

    const maintenances = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.status(200).json({ maintenances });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/maintenances/:id
 */
const updateMaintenance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTIONS.MAINTENANCES).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Maintenance introuvable' });
    }

    const updates = buildMaintenancePayload(req.body);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Aucun champ a mettre a jour' });
    }

    if (updates.type && !TYPES.includes(updates.type)) {
      return res.status(400).json({ message: 'Type de maintenance invalide' });
    }

    if (updates.status && !STATUS_VALUES.includes(updates.status)) {
      return res.status(400).json({ message: 'Statut de maintenance invalide' });
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();

    const equipmentId = updatedSnap.data().equipmentId;
    if (equipmentId) {
      await syncEquipmentStatus(equipmentId);
    }

    return res.status(200).json({
      message: 'Maintenance mise a jour',
      maintenance: { id, ...updatedSnap.data() },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/maintenances/:id
 */
const deleteMaintenance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTIONS.MAINTENANCES).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Maintenance introuvable' });
    }

    const { equipmentId } = docSnap.data();

    await docRef.delete();

    if (equipmentId) {
      await syncEquipmentStatus(equipmentId);
    }

    return res.status(200).json({ message: 'Maintenance supprimee', id });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createMaintenance,
  listMaintenances,
  listMaintenancesByEquipment,
  updateMaintenance,
  deleteMaintenance,
};
