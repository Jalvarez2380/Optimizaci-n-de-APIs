const DataLoader = require('dataloader');
const User = require('../models/User');
const Product = require('../models/Product');

/**
 * DataLoader para Users - Previene problema N+1
 */
const createUserLoader = () => {
  return new DataLoader(async (userIds) => {
    console.log(`📦 DataLoader: Cargando ${userIds.length} usuarios en batch`);
    
    const users = await User.find({ _id: { $in: userIds } });
    
    // Crear un mapa para mantener el orden
    const userMap = {};
    users.forEach(user => {
      userMap[user._id.toString()] = user;
    });
    
    // Retornar en el mismo orden que se solicitó
    return userIds.map(id => userMap[id.toString()] || null);
  }, {
    cache: process.env.DATALOADER_CACHE_ENABLED !== 'false',
    maxBatchSize: parseInt(process.env.DATALOADER_BATCH_SIZE) || 100
  });
};

/**
 * DataLoader para Products - Previene problema N+1
 */
const createProductLoader = () => {
  return new DataLoader(async (productIds) => {
    console.log(`📦 DataLoader: Cargando ${productIds.length} productos en batch`);
    
    const products = await Product.find({ _id: { $in: productIds } });
    
    const productMap = {};
    products.forEach(product => {
      productMap[product._id.toString()] = product;
    });
    
    return productIds.map(id => productMap[id.toString()] || null);
  }, {
    cache: process.env.DATALOADER_CACHE_ENABLED !== 'false',
    maxBatchSize: parseInt(process.env.DATALOADER_BATCH_SIZE) || 100
  });
};

/**
 * DataLoader para Products por Usuario
 * Útil para cargar todos los productos de pedidos de un usuario
 */
const createUserProductsLoader = () => {
  return new DataLoader(async (userIds) => {
    console.log(`📦 DataLoader: Cargando productos de ${userIds.length} usuarios en batch`);
    
    const Order = require('../models/Order');
    const orders = await Order.find({ 
      userId: { $in: userIds } 
    }).populate('items.productId');
    
    const userProductsMap = {};
    userIds.forEach(id => {
      userProductsMap[id.toString()] = [];
    });
    
    orders.forEach(order => {
      const userId = order.userId.toString();
      const products = order.items
        .map(item => item.productId)
        .filter(p => p); // Filtrar nulls
      
      if (!userProductsMap[userId]) {
        userProductsMap[userId] = [];
      }
      userProductsMap[userId].push(...products);
    });
    
    return userIds.map(id => userProductsMap[id.toString()] || []);
  });
};

/**
 * Factory para crear todos los loaders
 * Se debe crear una nueva instancia por request
 */
const createLoaders = () => {
  return {
    userLoader: createUserLoader(),
    productLoader: createProductLoader(),
    userProductsLoader: createUserProductsLoader()
  };
};

module.exports = { createLoaders };
