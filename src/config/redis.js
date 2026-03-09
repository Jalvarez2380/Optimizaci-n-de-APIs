const redis = require('redis');
require('dotenv').config();

let redisClient = null;

const connectRedis = async () => {
  // Si Redis está deshabilitado, no intentar conectar
  if (process.env.CACHE_ENABLED === 'false') {
    console.log('⚠️  Redis deshabilitado - Caché no disponible');
    return null;
  }

  try {
    redisClient = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
      },
      password: process.env.REDIS_PASSWORD || undefined,
    });

    redisClient.on('error', (err) => {
      console.error('❌ Error de Redis:', err);
    });

    redisClient.on('connect', () => {
      console.log('🔗 Conectando a Redis...');
    });

    redisClient.on('ready', () => {
      console.log('✅ Redis conectado y listo');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.error('❌ Error al conectar Redis:', error.message);
    console.log('⚠️  Continuando sin Redis - Caché deshabilitado');
    return null;
  }
};

const getRedisClient = () => {
  return redisClient;
};

module.exports = { connectRedis, getRedisClient };
