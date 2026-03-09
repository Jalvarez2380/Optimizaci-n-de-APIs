/**
 * Middleware para logging de requests con métricas de rendimiento
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Guardar el método original res.json
  const originalJson = res.json.bind(res);
  
  // Override res.json para capturar el tiempo de respuesta
  res.json = function(data) {
    const duration = Date.now() - start;
    
    // Log de la request
    const logData = {
      method: req.method,
      path: req.path,
      query: Object.keys(req.query).length > 0 ? req.query : undefined,
      status: res.statusCode,
      duration: `${duration}ms`,
      cache: res.getHeader('X-Cache'),
      timestamp: new Date().toISOString(),
    };
    
    // Color según el status
    const statusColor = res.statusCode >= 500 ? '🔴'
      : res.statusCode >= 400 ? '🟡'
      : res.statusCode >= 300 ? '🔵'
      : '🟢';
    
    console.log(
      `${statusColor} ${req.method} ${req.path}`,
      `[${res.statusCode}]`,
      `${duration}ms`,
      res.getHeader('X-Cache') ? `[Cache: ${res.getHeader('X-Cache')}]` : ''
    );
    
    return originalJson(data);
  };
  
  next();
};

module.exports = requestLogger;
