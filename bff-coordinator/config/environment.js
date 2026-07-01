module.exports = {
  PORT: process.env.PORT || 8083,
  INVENTORY_SERVICE_URL: process.env.INVENTORY_SERVICE_URL || 'http://localhost:8081/api/productos',
  ORDER_SERVICE_URL: process.env.ORDER_SERVICE_URL || 'http://localhost:8082/api/pedidos',
  SHIPPING_SERVICE_URL: process.env.SHIPPING_SERVICE_URL || 'http://localhost:8084/api/envios'
};
