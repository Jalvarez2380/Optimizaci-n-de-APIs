const express = require('express');
const router = express.Router();
const {
  getOrdersWithUsers,
  getOrdersWithoutDataLoader,
  createOrder,
  getOrdersLazy,
} = require('../controllers/orderController');

/**
 * C. Endpoints con DataLoader (previene N+1)
 */

// GET /api/orders - Obtener pedidos con DataLoader
router.get('/', getOrdersWithUsers);

// GET /api/orders/lazy - Lazy-loading de relaciones
router.get('/lazy', getOrdersLazy);

/**
 * Endpoint de comparación (muestra problema N+1)
 */

// GET /api/orders/no-dataloader - Sin DataLoader (para comparación)
router.get('/no-dataloader', getOrdersWithoutDataLoader);

/**
 * Operaciones de escritura
 */

// POST /api/orders - Crear pedido
router.post('/', createOrder);

module.exports = router;
