const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductsByCategory,
  getCatalogConfig,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { cacheMiddleware, invalidateCacheMiddleware } = require('../middleware/cacheMiddleware');

/**
 * A. Endpoints de lectura (CON caché)
 */

// GET /api/products - Obtener todos los productos
router.get(
  '/',
  cacheMiddleware({ 
    ttl: 3600, // 1 hora
    keyPrefix: 'products:all' 
  }),
  getAllProducts
);

// GET /api/products/category/:category - Productos por categoría
router.get(
  '/category/:category',
  cacheMiddleware({ 
    ttl: 3600,
    keyPrefix: 'products:category',
    keyGenerator: (req) => `products:category:${req.params.category}`
  }),
  getProductsByCategory
);

// GET /api/products/config - Configuración del catálogo
router.get(
  '/config',
  cacheMiddleware({ 
    ttl: 7200, // 2 horas
    keyPrefix: 'products:config'
  }),
  getCatalogConfig
);

/**
 * Endpoints de escritura (INVALIDAN caché)
 */

// POST /api/products - Crear producto
router.post(
  '/',
  invalidateCacheMiddleware(['products:*']),
  createProduct
);

// PUT /api/products/:id - Actualizar producto
router.put(
  '/:id',
  invalidateCacheMiddleware(['products:*']),
  updateProduct
);

// DELETE /api/products/:id - Eliminar producto
router.delete(
  '/:id',
  invalidateCacheMiddleware(['products:*']),
  deleteProduct
);

module.exports = router;
