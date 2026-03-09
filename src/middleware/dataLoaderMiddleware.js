const { createLoaders } = require('../services/dataLoaderService');

/**
 * Middleware para agregar DataLoaders al request
 * Crea una nueva instancia de loaders por cada request
 */
const dataLoaderMiddleware = (req, res, next) => {
  // Crear loaders frescos para este request
  req.loaders = createLoaders();
  
  next();
};

module.exports = dataLoaderMiddleware;
