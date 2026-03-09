const cacheService = require('../services/cacheService');

/**
 * Middleware para cachear respuestas GET
 */
const cacheMiddleware = (options = {}) => {
  const {
    ttl = null,
    keyPrefix = 'api',
    keyGenerator = null,
  } = options;

  return async (req, res, next) => {
    // Solo cachear GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Generar clave de caché
    const cacheKey = keyGenerator 
      ? keyGenerator(req)
      : cacheService.generateKey(keyPrefix, {
          path: req.path,
          query: JSON.stringify(req.query)
        });

    try {
      // Intentar obtener del caché
      const cachedData = await cacheService.get(cacheKey);
      
      if (cachedData) {
        // Agregar header para indicar que viene del caché
        res.setHeader('X-Cache', 'HIT');
        return res.json(cachedData);
      }

      // No está en caché, continuar con el request
      res.setHeader('X-Cache', 'MISS');

      // Interceptar res.json para guardar en caché
      const originalJson = res.json.bind(res);
      
      res.json = function(data) {
        // Solo cachear respuestas exitosas
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cacheService.set(cacheKey, data, ttl);
        }
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error('Error en cache middleware:', error);
      next();
    }
  };
};

/**
 * Middleware para invalidar caché después de operaciones de escritura
 */
const invalidateCacheMiddleware = (patterns) => {
  return async (req, res, next) => {
    // Interceptar res.json para invalidar después de una respuesta exitosa
    const originalJson = res.json.bind(res);
    
    res.json = async function(data) {
      // Solo invalidar si la operación fue exitosa
      if (res.statusCode >= 200 && res.statusCode < 300) {
        if (Array.isArray(patterns)) {
          for (const pattern of patterns) {
            await cacheService.invalidate(pattern);
          }
        } else if (typeof patterns === 'function') {
          const patternList = patterns(req);
          for (const pattern of patternList) {
            await cacheService.invalidate(pattern);
          }
        } else {
          await cacheService.invalidate(patterns);
        }
      }
      return originalJson(data);
    };

    next();
  };
};

module.exports = {
  cacheMiddleware,
  invalidateCacheMiddleware,
};
