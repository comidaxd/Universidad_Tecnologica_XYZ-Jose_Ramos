require('dotenv').config();
const { createApp } = require('./app');
const { sequelize } = require('./config/database');

const PORT = Number(process.env.PORT || 3002);
const app = createApp();

async function start() {
  try {
    await sequelize.authenticate();
    app.listen(PORT, () => {
      console.log(`courses-service escuchando en el puerto ${PORT}`);
    });
  } catch (err) {
    console.error('No se pudo conectar con PostgreSQL en courses-service:', err.message);
    process.exit(1);
  }
}

start();
