const { Sequelize } = require('sequelize');
const configs = require('./config');

const env = process.env.NODE_ENV || 'development';
const dbConfig = configs[env] || configs.development;

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  }
);

async function checkDatabaseHealth() {
  try {
    await sequelize.authenticate();
    return true;
  } catch {
    return false;
  }
}

module.exports = { sequelize, checkDatabaseHealth };
