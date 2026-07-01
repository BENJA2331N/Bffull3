const axios = require('axios');
const { SHIPPING_SERVICE_URL } = require('../config/environment');

exports.getShipments = async (req, res) => {
  try {
    const response = await axios.get(SHIPPING_SERVICE_URL);
    res.json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al obtener envíos', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Envíos no disponible',
      detalles: error.response?.data || error.message
    });
  }
};

exports.createShipment = async (req, res) => {
  try {
    const response = await axios.post(SHIPPING_SERVICE_URL, req.body);
    res.status(201).json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al crear envío', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Envíos no disponible para registrar',
      detalles: error.response?.data || error.message
    });
  }
};

exports.dispatchShipment = async (req, res) => {
  const shipmentId = req.params.id;
  try {
    const response = await axios.put(`${SHIPPING_SERVICE_URL}/${shipmentId}/despachar`);
    res.json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al despachar envío', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Envíos no disponible para despachar',
      detalles: error.response?.data || error.message
    });
  }
};

exports.deliverShipment = async (req, res) => {
  const shipmentId = req.params.id;
  try {
    const response = await axios.put(`${SHIPPING_SERVICE_URL}/${shipmentId}/entregar`);
    res.json(response.data);
  } catch (error) {
    console.error('BFF Error: Error al confirmar entrega de envío', error.message);
    res.status(error.response?.status || 503).json({
      error: 'Microservicio de Envíos no disponible para confirmar entrega',
      detalles: error.response?.data || error.message
    });
  }
};
