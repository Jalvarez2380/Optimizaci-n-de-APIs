const Order = require('../models/Order');

/**
 * C. Obtener pedidos CON DataLoader (previene N+1)
 * Demuestra cómo cargar relaciones eficientemente
 */
const getOrdersWithUsers = async (req, res) => {
  try {
    const { limit = 10, includeItems = 'true' } = req.query;
    
    // 1. Obtener pedidos
    const orders = await Order.find()
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    // 2. Usar DataLoader para cargar usuarios en batch
    const ordersWithUsers = await Promise.all(
      orders.map(async (order) => {
        const user = await req.loaders.userLoader.load(order.userId);
        
        let items = order.items;
        
        // 3. Si se solicitan items, cargar productos con DataLoader
        if (includeItems === 'true' && order.items.length > 0) {
          items = await Promise.all(
            order.items.map(async (item) => {
              const product = await req.loaders.productLoader.load(item.productId);
              return {
                ...item.toObject(),
                product: product ? {
                  _id: product._id,
                  name: product.name,
                  category: product.category,
                } : null,
              };
            })
          );
        }
        
        return {
          ...order.toObject(),
          user: user ? {
            _id: user._id,
            name: user.name,
            email: user.email,
          } : null,
          items,
        };
      })
    );
    
    res.json({
      success: true,
      count: ordersWithUsers.length,
      data: ordersWithUsers,
      note: 'Usando DataLoader para prevenir problema N+1',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Obtener pedidos SIN DataLoader (para comparación - problema N+1)
 */
const getOrdersWithoutDataLoader = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // Obtener pedidos
    const orders = await Order.find()
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    // ❌ PROBLEMA N+1: Una consulta por cada pedido
    const ordersWithUsers = await Promise.all(
      orders.map(async (order) => {
        const populatedOrder = await Order.findById(order._id)
          .populate('userId')
          .populate('items.productId');
        
        return populatedOrder;
      })
    );
    
    res.json({
      success: true,
      count: ordersWithUsers.length,
      data: ordersWithUsers,
      warning: '⚠️  Este endpoint tiene problema N+1 - solo para comparación',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Crear pedido
 */
const createOrder = async (req, res) => {
  try {
    const order = await Order.create(req.body);
    
    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * E. Obtener pedidos con lazy-loading de items
 * Solo carga productos si se solicita explícitamente
 */
const getOrdersLazy = async (req, res) => {
  try {
    const { limit = 10, includeItems } = req.query;
    
    // Obtener solo los pedidos básicos
    const orders = await Order.find()
      .limit(parseInt(limit))
      .sort({ createdAt: -1 })
      .select('-items'); // Excluir items por defecto
    
    let ordersData = orders.map(o => o.toObject());
    
    // Lazy-loading: Solo cargar items si se solicita
    if (includeItems === 'true') {
      const fullOrders = await Order.find({ _id: { $in: orders.map(o => o._id) } });
      
      ordersData = await Promise.all(
        fullOrders.map(async (order) => {
          const items = await Promise.all(
            order.items.map(async (item) => {
              const product = await req.loaders.productLoader.load(item.productId);
              return {
                ...item.toObject(),
                product,
              };
            })
          );
          
          return {
            ...order.toObject(),
            items,
          };
        })
      );
    }
    
    res.json({
      success: true,
      count: ordersData.length,
      data: ordersData,
      lazyLoading: includeItems !== 'true' ? 'Items no cargados (usa ?includeItems=true)' : 'Items cargados',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  getOrdersWithUsers,
  getOrdersWithoutDataLoader,
  createOrder,
  getOrdersLazy,
};
