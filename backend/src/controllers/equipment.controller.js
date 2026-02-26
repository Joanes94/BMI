const { adminDb, admin } = require('../config/firebase');
const { sql } = require('../config/neon');
const { v4: uuidv4 } = require('uuid');

const COLLECTION = 'equipments';
const STATUS_VALUES = ['ACTIVE', 'MAINTENANCE', 'BREAKDOWN'];
const IMAGE_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

const buildEquipmentPayload = (data, { isCreate = false } = {}) => {
  const payload = {};

  if (data.name !== undefined) payload.name = data.name;
  if (data.type !== undefined) payload.type = data.type;
  if (data.manufacturer !== undefined) payload.manufacturer = data.manufacturer;
  if (data.serialNumber !== undefined) payload.serialNumber = data.serialNumber;
  if (data.installationDate !== undefined) {
    const installationDate = data.installationDate instanceof Date
      ? data.installationDate
      : new Date(data.installationDate);
    payload.installationDate = admin.firestore.Timestamp.fromDate(installationDate);
  }
  if (data.status !== undefined) payload.status = data.status;
  if (data.imageUrl !== undefined) payload.imageUrl = data.imageUrl;

  if (isCreate) {
    payload.status = payload.status || 'ACTIVE';
  }

  return payload;
};

/**
 * POST /api/equipments
 */
const createEquipment = async (req, res, next) => {
  try {
    const payload = buildEquipmentPayload(req.body, { isCreate: true });

    if (payload.status && !STATUS_VALUES.includes(payload.status)) {
      return res.status(400).json({ message: 'Statut invalide' });
    }

    payload.createdBy = req.user.uid;
    payload.createdAt = admin.firestore.FieldValue.serverTimestamp();

    const docRef = await adminDb.collection(COLLECTION).add(payload);
    const docSnap = await docRef.get();

    return res.status(201).json({
      id: docRef.id,
      equipment: docSnap.data(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/equipments
 */
const listEquipments = async (req, res, next) => {
  try {
    const { status, manufacturer } = req.query;
    let query = adminDb.collection(COLLECTION);

    if (status) query = query.where('status', '==', status);
    if (manufacturer) query = query.where('manufacturer', '==', manufacturer);

    const snapshot = await query.get();
    const equipments = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.status(200).json({ equipments });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/equipments/:id
 */
const getEquipmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docSnap = await adminDb.collection(COLLECTION).doc(id).get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Equipement introuvable' });
    }

    return res.status(200).json({ id: docSnap.id, ...docSnap.data() });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/equipments/:id
 */
const updateEquipment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Equipement introuvable' });
    }

    const updates = buildEquipmentPayload(req.body);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Aucun champ a mettre a jour' });
    }

    if (updates.status && !STATUS_VALUES.includes(updates.status)) {
      return res.status(400).json({ message: 'Statut invalide' });
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();

    return res.status(200).json({
      message: 'Equipement mis a jour',
      equipment: { id, ...updatedSnap.data() },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/equipments/:id
 */
const deleteEquipment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Equipement introuvable' });
    }

    await docRef.delete();

    return res.status(200).json({ message: 'Equipement supprime', id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/equipments/:id/image
 */
const uploadEquipmentImage = async (req, res, next) => {
  try {
    const { id: equipmentId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'Image manquante' });
    }

    const docRef = adminDb.collection(COLLECTION).doc(equipmentId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Equipement introuvable' });
    }

    const extension = IMAGE_MIME[req.file.mimetype];
    if (!extension) {
      return res.status(400).json({ message: 'Format invalide. JPG ou PNG uniquement' });
    }

    const imageId = uuidv4();
    const filename = `${imageId}.${extension}`;
    const url = `${req.protocol}://${req.get('host')}/api/equipments/${equipmentId}/image/${imageId}`;

    await sql`
      INSERT INTO equipment_images (id, equipment_id, filename, mimetype, size, url, data)
      VALUES (${imageId}, ${equipmentId}, ${filename}, ${req.file.mimetype}, ${req.file.size}, ${url}, ${req.file.buffer})
    `;

    await docRef.update({ imageUrl: url });

    return res.status(201).json({
      message: 'Image chargee',
      imageId,
      imageUrl: url,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/equipments/:id/image/:imageId
 */
const getEquipmentImage = async (req, res, next) => {
  try {
    const { id: equipmentId, imageId } = req.params;

    const rows = await sql`
      SELECT mimetype, data
      FROM equipment_images
      WHERE id = ${imageId} AND equipment_id = ${equipmentId}
      LIMIT 1
    `;

    if (!rows.length) {
      return res.status(404).json({ message: 'Image introuvable' });
    }

    const { mimetype, data } = rows[0];
    let buffer;

    if (Buffer.isBuffer(data)) {
      buffer = data;
    } else if (data instanceof Uint8Array) {
      buffer = Buffer.from(data);
    } else if (Array.isArray(data)) {
      buffer = Buffer.from(data);
    } else if (typeof data === 'string') {
      buffer = data.startsWith('\\x') ? Buffer.from(data.slice(2), 'hex') : Buffer.from(data, 'base64');
    } else {
      buffer = Buffer.from(data);
    }

    res.set('Content-Type', mimetype);
    res.set('Content-Length', String(buffer.length));
    return res.status(200).send(buffer);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createEquipment,
  listEquipments,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
  uploadEquipmentImage,
  getEquipmentImage,
};
