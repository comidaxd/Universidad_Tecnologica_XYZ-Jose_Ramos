const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Student = sequelize.define(
  'Student',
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
    nombres: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    apellidos: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    correo: {
      type: DataTypes.STRING(180),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    carrera: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
  },
  {
    tableName: 'students',
    underscored: true,
    timestamps: true,
  }
);

module.exports = { Student };
