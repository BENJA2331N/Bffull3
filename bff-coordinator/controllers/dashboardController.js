const axios = require('axios');
const { INVENTORY_SERVICE_URL, ORDER_SERVICE_URL, SHIPPING_SERVICE_URL } = require('../config/environment');

exports.getDashboard = async (req, res) => {
  try {
    // Consulta paralela a los microservicios con control de fallos individual
    let products = [];
    let orders = [];
    let envios = [];
    let inventoryError = false;
    let ordersError = false;
    let shippingError = false;

    try {
      const productsRes = await axios.get(INVENTORY_SERVICE_URL);
      products = productsRes.data;
    } catch (err) {
      console.error('BFF Error: Microservicio de Inventario inaccesible', err.message);
      inventoryError = true;
    }

    try {
      const ordersRes = await axios.get(ORDER_SERVICE_URL);
      orders = ordersRes.data;
    } catch (err) {
      console.error('BFF Error: Microservicio de Pedidos inaccesible', err.message);
      ordersError = true;
    }

    try {
      const shippingRes = await axios.get(SHIPPING_SERVICE_URL);
      envios = shippingRes.data;
    } catch (err) {
      console.error('BFF Error: Microservicio de Envíos inaccesible', err.message);
      shippingError = true;
    }

    // Si ambos servicios clave están caídos
    if (inventoryError && ordersError) {
      return res.status(503).json({
        error: 'Servicios no disponibles',
        detalles: 'Tanto el Microservicio de Inventario como el de Pedidos se encuentran fuera de línea.'
      });
    }

    // Consolidar detalles de productos en los pedidos
    const consolidatedOrders = orders.map(order => {
      const product = products.find(p => p.id === order.productoId);
      return {
        ...order,
        productoDetalle: product ? { 
          nombre: product.nombre, 
          sku: product.sku, 
          bodega: product.ubicacionBodega 
        } : (inventoryError ? { nombre: 'Cargando...', sku: 'N/A', bodega: 'Bodega inaccesible' } : null)
      };
    });

    res.json({
      productos: products,
      pedidos: consolidatedOrders,
      envios: envios,
      status: {
        inventarioOnline: !inventoryError,
        pedidosOnline: !ordersError,
        enviosOnline: !shippingError
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Error general en la orquestación del dashboard', 
      detalles: error.message 
    });
  }
};
