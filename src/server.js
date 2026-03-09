const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');
const { connectRedis } = require('./config/redis');
const requestLogger = require('./middleware/logger');
const dataLoaderMiddleware = require('./middleware/dataLoaderMiddleware');
const { initializeWorkers } = require('./services/workers');

// Importar rutas
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const jobRoutes = require('./routes/jobRoutes');

const app = express();

// Middleware global
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);
app.use(dataLoaderMiddleware);

// Ruta de health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 API de Optimización - Workshop Node.js',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    features: {
      cache: 'Redis + TTL + Invalidación',
      dataLoader: 'Batching para prevenir N+1',
      jobQueue: 'BullMQ para tareas asíncronas',
      lazyLoading: 'Carga condicional de relaciones',
    },
    endpoints: {
      products: '/api/products',
      orders: '/api/orders',
      jobs: '/api/jobs',
    },
  });
});

// Rutas de la API
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/jobs', jobRoutes);

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint no encontrado',
    path: req.path,
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Error interno del servidor',
  });
});

// Inicializar servidor
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    console.log('🚀 Iniciando servidor...\n');
    
    // 1. Conectar a MongoDB
    await connectDB();
    
    // 2. Conectar a Redis (opcional)
    await connectRedis();
    
    // 3. Inicializar workers de la cola
    initializeWorkers();
    
    // 4. Iniciar servidor
    app.listen(PORT, () => {
      console.log('\n' + '='.repeat(60));
      console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
      console.log('='.repeat(60));
      console.log('\n📚 Endpoints disponibles:');
      console.log(`   GET  http://localhost:${PORT}/`);
      console.log(`   GET  http://localhost:${PORT}/api/products`);
      console.log(`   GET  http://localhost:${PORT}/api/products/category/:category`);
      console.log(`   GET  http://localhost:${PORT}/api/orders`);
      console.log(`   GET  http://localhost:${PORT}/api/orders/lazy?includeItems=true`);
      console.log(`   POST http://localhost:${PORT}/api/jobs/reports`);
      console.log(`   GET  http://localhost:${PORT}/api/jobs/status/all`);
      console.log('\n' + '='.repeat(60) + '\n');
    });
  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
};

// Manejo de señales de terminación
process.on('SIGTERM', async () => {
  console.log('⚠️  SIGTERM recibido, cerrando servidor...');
  const jobQueueService = require('./services/jobQueueService');
  await jobQueueService.closeAll();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n⚠️  SIGINT recibido, cerrando servidor...');
  const jobQueueService = require('./services/jobQueueService');
  await jobQueueService.closeAll();
  process.exit(0);
});

// Iniciar
startServer();

module.exports = app;
