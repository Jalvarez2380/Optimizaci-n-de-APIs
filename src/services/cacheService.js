const { getRedisClient } = require('../config/redis');

class CacheService {
  constructor() {
    this.defaultTTL = parseInt(process.env.CACHE_TTL) || 3600; // 1 hora por defecto
    this.enabled = process.env.CACHE_ENABLED === 'true';
  }

  /**
   * Obtener valor del caché
   */
  async get(key) {
    if (!this.enabled) return null;
    
    const client = getRedisClient();
    if (!client) return null;

    try {
      const value = await client.get(key);
      if (value) {
        console.log(`🎯 Cache HIT: ${key}`);
        return JSON.parse(value);
      }
      console.log(`❌ Cache MISS: ${key}`);
      return null;
    } catch (error) {
      console.error('Error al obtener del caché:', error);
      return null;
    }
  }

  /**
   * Guardar valor en caché
   */
  async set(key, value, ttl = null) {
    if (!this.enabled) return false;
    
    const client = getRedisClient();
    if (!client) return false;

    try {
      const expiry = ttl || this.defaultTTL;
      await client.setEx(key, expiry, JSON.stringify(value));
      console.log(`💾 Cache SET: ${key} (TTL: ${expiry}s)`);
      return true;
    } catch (error) {
      console.error('Error al guardar en caché:', error);
      return false;
    }
  }

  /**
   * Invalidar una o más claves
   */
  async invalidate(pattern) {
    if (!this.enabled) return false;
    
    const client = getRedisClient();
    if (!client) return false;

    try {
      if (pattern.includes('*')) {
        // Patrón con wildcard
        const keys = await client.keys(pattern);
        if (keys.length > 0) {
          await client.del(keys);
          console.log(`🗑️  Cache INVALIDATE: ${keys.length} claves eliminadas (${pattern})`);
        }
      } else {
        // Clave única
        await client.del(pattern);
        console.log(`🗑️  Cache INVALIDATE: ${pattern}`);
      }
      return true;
    } catch (error) {
      console.error('Error al invalidar caché:', error);
      return false;
    }
  }

  /**
   * Limpiar todo el caché
   */
  async flush() {
    if (!this.enabled) return false;
    
    const client = getRedisClient();
    if (!client) return false;

    try {
      await client.flushDb();
      console.log('🗑️  Cache completamente limpiado');
      return true;
    } catch (error) {
      console.error('Error al limpiar caché:', error);
      return false;
    }
  }

  /**
   * Generar clave de caché a partir de parámetros
   */
  generateKey(prefix, params = {}) {
    const paramsString = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|');
    
    return paramsString ? `${prefix}:${paramsString}` : prefix;
  }
}

module.exports = new CacheService();
