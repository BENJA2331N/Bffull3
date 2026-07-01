const axios = require('axios');
const { INVENTORY_SERVICE_URL, ORDER_SERVICE_URL } = require('../config/environment');

exports.approveOrder = async (req, res) => {
  const orderId = req.params.id;
  try {
    // A. Obtener detalles del pedido desde el Microservicio de Pedidos
    let order;
    try {
      const orderRes = await axios.get(`${ORDER_SERVICE_URL}/${orderId}`);
      order = orderRes.data;
    } catch (orderErr) {
      console.error('BFF Error: No se pudo obtener el pedido de ventas', orderErr.message);
      return res.status(503).json({
        error: 'Microservicio de Pedidos no disponible',
        detalles: orderErr.message
      });
    }

    if (order.estado !== 'PENDIENTE') {
      return res.status(400).json({ error: 'El pedido ya fue procesado.' });
    }

    // B. Intentar descontar el stock en el Microservicio de Inventario
    try {
      await axios.put(`${INVENTORY_SERVICE_URL}/${order.productoId}/descontar`, null, {
        params: { cantidad: order.cantidad }
      });
    } catch (invError) {
      if (invError.code === 'ECONNREFUSED') {
        console.error('BFF Error: Microservicio de Inventario inaccesible durante aprobación', invError.message);
        return res.status(503).json({
          error: 'No se pudo verificar el stock. El Microservicio de Inventario está fuera de línea.',
          detalles: invError.message
        });
      }

      // Si el microservicio de inventario retorna un error lógico (ej. stock insuficiente)
      // Actualizamos el estado del pedido a RECHAZADO automáticamente
      try {
        await axios.put(`${ORDER_SERVICE_URL}/${orderId}/rechazar`);
      } catch (rejectErr) {
        console.error('BFF Error: Falló el rechazo automático de la orden', rejectErr.message);
      }

      return res.status(400).json({ 
        error: 'Stock insuficiente. El pedido ha sido rechazado automáticamente.',
        detalles: invError.response?.data || invError.message 
      });
    }

    // C. Si el stock se descontó correctamente, aprobamos el pedido
    try {
      const approvedOrderRes = await axios.put(`${ORDER_SERVICE_URL}/${orderId}/aprobar`);
      res.json({
        mensaje: 'Pedido aprobado y stock descontado con éxito',
        pedido: approvedOrderRes.data
      });
    } catch (approveErr) {
      console.error('BFF Error: Error al confirmar aprobación de orden', approveErr.message);
      res.status(502).json({
        error: 'El stock fue descontado, pero no se pudo actualizar el estado de la orden.',
        detalles: approveErr.message
      });
    }

  } catch (error) {
    res.status(500).json({ error: 'Error interno en la coordinación de la transacción: ' + error.message });
  }
};

exports.rejectOrder = async (req, res) => {
  const orderId = req.params.id;
  try {
    const response = await axios.put(`${ORDER_SERVICE_URL}/${orderId}/rechazar`);
    res.json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al rechazar pedido', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Pedidos no disponible para rechazar',
      detalles: error.response?.data || error.message
    });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const response = await axios.post(ORDER_SERVICE_URL, req.body);
    res.status(201).json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al crear pedido', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Pedidos no disponible para crear',
      detalles: error.response?.data || error.message
    });
  }
};
