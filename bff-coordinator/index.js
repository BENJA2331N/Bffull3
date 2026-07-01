const express = require('express');
const cors = require('cors');
const { PORT } = require('./config/environment');
const bffRoutes = require('./routes/bffRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Registro de rutas del BFF
app.use('/api/bff', bffRoutes);

app.listen(PORT, () => {
  console.log(`BFF Coordinador corriendo en http://localhost:${PORT}`);
});
