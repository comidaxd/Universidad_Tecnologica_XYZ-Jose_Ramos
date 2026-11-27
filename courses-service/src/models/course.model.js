const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Course = sequelize.define(
  'Course',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    codigo: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    creditos: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    docente: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
  },
  {
    tableName: 'courses',
    underscored: true,
    timestamps: true,
  }
);

module.exports = { Course };
