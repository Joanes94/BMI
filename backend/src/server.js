require('dotenv').config({ path: '.env.local' });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { swaggerUi, swaggerDocument } = require('./config/swagger');
const { initNeonDB } = require('./config/neon');
const errorMiddleware = require('./middlewares/error.middleware');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const adminRoutes = require('./routes/admin.routes');
const equipmentRoutes = require('./routes/equipment.routes');
const maintenanceRoutes = require('./routes/maintenance.routes');
const breakdownRoutes = require('./routes/breakdown.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const ecommerceRoutes = require('./routes/ecommerce.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(cors());
app.use(express.json());

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/equipments', equipmentRoutes);
app.use('/api/maintenances', maintenanceRoutes);
app.use('/api/breakdowns', breakdownRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ecommerce', ecommerceRoutes);

// Middleware d'erreurs (doit être en dernier)
app.use(errorMiddleware);

const start = async () => {
  await initNeonDB();
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
    console.log(`Documentation disponible sur http://localhost:${PORT}/api-docs`);
  });
};

start().catch((err) => {
  console.error('Erreur au démarrage :', err.message);
  process.exit(1);
});
