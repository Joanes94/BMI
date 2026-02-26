const { adminDb, admin } = require('../config/firebase');

const COLLECTIONS = {
  EQUIPMENTS: 'equipments',
  MAINTENANCES: 'maintenances',
  BREAKDOWNS: 'breakdowns',
};

const getEquipmentStatus = async (equipmentId) => {
  const openBreakdowns = await adminDb
    .collection(COLLECTIONS.BREAKDOWNS)
    .where('equipmentId', '==', equipmentId)
    .where('status', '==', 'OPEN')
    .limit(1)
    .get();

  if (!openBreakdowns.empty) {
    return 'BREAKDOWN';
  }

  const now = admin.firestore.Timestamp.fromDate(new Date());
  const plannedMaintenances = await adminDb
    .collection(COLLECTIONS.MAINTENANCES)
    .where('equipmentId', '==', equipmentId)
    .where('date', '>=', now)
    .limit(1)
    .get();

  if (!plannedMaintenances.empty) {
    return 'MAINTENANCE';
  }

  return 'ACTIVE';
};

const syncEquipmentStatus = async (equipmentId) => {
  const status = await getEquipmentStatus(equipmentId);

  await adminDb
    .collection(COLLECTIONS.EQUIPMENTS)
    .doc(equipmentId)
    .update({ status });

  return status;
};

module.exports = { getEquipmentStatus, syncEquipmentStatus, COLLECTIONS };
