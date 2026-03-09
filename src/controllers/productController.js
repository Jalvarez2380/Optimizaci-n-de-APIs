const Product = require('../models/Product');
const cacheService = require('../services/cacheService');

/**
 * A. Obtener todos los productos (con caché)
 */
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    
    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * B. Obtener productos por categoría (con caché)
 */
const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    const products = await Product.find({ category });
    
    res.json({
      success: true,
      category,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Obtener configuración del catálogo (con caché)
 */
const getCatalogConfig = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    const totalProducts = await Product.countDocuments();
    
    const config = {
      categories,
      totalProducts,
      lastUpdated: new Date(),
    };
    
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Crear producto (invalida caché)
 */
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    
    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Actualizar producto (invalida caché)
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado',
      });
    }
    
    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Eliminar producto (invalida caché)
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findByIdAndDelete(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado',
      });
    }
    
    res.json({
      success: true,
      message: 'Producto eliminado correctamente',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  getAllProducts,
  getProductsByCategory,
  getCatalogConfig,
  createProduct,
  updateProduct,
  deleteProduct,
};
