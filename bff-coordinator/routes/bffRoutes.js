const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const orderController = require('../controllers/orderController');
const productController = require('../controllers/productController');
const shippingController = require('../controllers/shippingController');

// 1. Endpoint Agregador: Consolida pedidos junto con los datos de sus productos
router.get('/dashboard', dashboardController.getDashboard);

// 2. Coordinación: Aprobar Pedido y Descontar Stock
router.put('/pedidos/:id/aprobar', orderController.approveOrder);

// 3. Rechazar Pedido
router.put('/pedidos/:id/rechazar', orderController.rejectOrder);

// 4. Registrar Producto
router.post('/productos', productController.createProduct);

// 5. Registrar Pedido
router.post('/pedidos', orderController.createOrder);

// 6. Rutas de Envíos (Shipping)
router.get('/envios', shippingController.getShipments);
router.post('/envios', shippingController.createShipment);
router.put('/envios/:id/despachar', shippingController.dispatchShipment);
router.put('/envios/:id/entregar', shippingController.deliverShipment);

module.exports = router;
