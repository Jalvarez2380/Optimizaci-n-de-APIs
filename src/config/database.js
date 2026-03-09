const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
    
    // Crear datos de prueba si la base de datos está vacía
    await createSampleData();
  } catch (error) {
    console.error(`❌ Error de conexión MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const createSampleData = async () => {
  const Product = require('../models/Product');
  const User = require('../models/User');
  const Order = require('../models/Order');

  const productCount = await Product.countDocuments();
  
  if (productCount === 0) {
    console.log('📦 Creando datos de prueba...');

    // Crear usuarios
    const users = await User.insertMany([
      { name: 'Juan Pérez', email: 'juan@example.com', role: 'customer' },
      { name: 'María García', email: 'maria@example.com', role: 'customer' },
      { name: 'Carlos López', email: 'carlos@example.com', role: 'admin' },
      { name: 'Ana Martínez', email: 'ana@example.com', role: 'customer' },
      { name: 'Luis Rodríguez', email: 'luis@example.com', role: 'customer' },
    ]);

    // Crear productos
    const products = await Product.insertMany([
      { name: 'Laptop HP', category: 'Electronics', price: 899.99, stock: 50 },
      { name: 'Mouse Logitech', category: 'Electronics', price: 29.99, stock: 200 },
      { name: 'Teclado Mecánico', category: 'Electronics', price: 149.99, stock: 75 },
      { name: 'Monitor LG 27"', category: 'Electronics', price: 299.99, stock: 30 },
      { name: 'Escritorio Oficina', category: 'Furniture', price: 399.99, stock: 15 },
      { name: 'Silla Ergonómica', category: 'Furniture', price: 249.99, stock: 25 },
      { name: 'Lámpara LED', category: 'Furniture', price: 49.99, stock: 100 },
      { name: 'Cable HDMI', category: 'Accessories', price: 14.99, stock: 300 },
      { name: 'USB-C Hub', category: 'Accessories', price: 39.99, stock: 120 },
      { name: 'Webcam HD', category: 'Electronics', price: 79.99, stock: 45 },
    ]);

    // Crear pedidos
    const orders = [];
    for (let i = 0; i < 20; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomProduct = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;
      
      orders.push({
        userId: randomUser._id,
        items: [{ 
          productId: randomProduct._id, 
          quantity: quantity,
          price: randomProduct.price 
        }],
        total: randomProduct.price * quantity,
        status: ['pending', 'processing', 'completed'][Math.floor(Math.random() * 3)]
      });
    }
    
    await Order.insertMany(orders);

    console.log(`✅ Datos de prueba creados: ${users.length} usuarios, ${products.length} productos, ${orders.length} pedidos`);
  }
};

module.exports = connectDB;
