const { adminDb } = require('../config/firebase');

const COLLECTION = 'equipments';

/**
 * GET /api/dashboard/summary
 */
const getSummary = async (req, res, next) => {
  try {
    const totalSnapshot = await adminDb.collection(COLLECTION).get();
    const totalEquipments = totalSnapshot.size;

    const activeSnapshot = await adminDb
      .collection(COLLECTION)
      .where('status', '==', 'ACTIVE')
      .get();
    const maintenanceSnapshot = await adminDb
      .collection(COLLECTION)
      .where('status', '==', 'MAINTENANCE')
      .get();
    const breakdownSnapshot = await adminDb
      .collection(COLLECTION)
      .where('status', '==', 'BREAKDOWN')
      .get();

    const activeCount = activeSnapshot.size;
    const maintenanceCount = maintenanceSnapshot.size;
    const breakdownCount = breakdownSnapshot.size;

    const availabilityRate = totalEquipments
      ? Number(((activeCount / totalEquipments) * 100).toFixed(2))
      : 0;

    return res.status(200).json({
      totalEquipments,
      activeCount,
      maintenanceCount,
      breakdownCount,
      availabilityRate,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary };
