const express = require('express');
const { checkDatabaseHealth: defaultDbCheck } = require('./config/database');
const { StudentRepository } = require('./repositories/student.repository');
const { StudentService } = require('./services/student.service');
const { StudentController } = require('./controllers/student.controller');
const { createStudentRoutes } = require('./routes/student.routes');
const { errorHandler } = require('./middlewares/error.middleware');

function createApp({
  studentRepository = new StudentRepository(),
  checkDatabaseHealth = defaultDbCheck,
} = {}) {
  const app = express();
  app.use(express.json());

  app.get('/health', async (_req, res) => {
    const dbOk = await checkDatabaseHealth();
    const status = dbOk ? 200 : 503;
    return res.status(status).json({
      servicio: 'students-service',
      estado: dbOk ? 'ok' : 'degradado',
      baseDeDatos: dbOk ? 'conectada' : 'desconectada',
    });
  });

  const studentService = new StudentService(studentRepository);
  const studentController = new StudentController(studentService);
  app.use('/api/students', createStudentRoutes(studentController));

  app.use((_req, res) => {
    return res.status(404).json({ error: 'Ruta no encontrada en students-service' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
