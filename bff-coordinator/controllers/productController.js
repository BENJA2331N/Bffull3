const axios = require('axios');
const { INVENTORY_SERVICE_URL } = require('../config/environment');

exports.createProduct = async (req, res) => {
  try {
    const response = await axios.post(INVENTORY_SERVICE_URL, req.body);
    res.status(201).json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al crear producto', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Inventario no disponible para crear producto',
      detalles: error.response?.data || error.message
    });
  }
};
