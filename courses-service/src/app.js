const express = require('express');
const { checkDatabaseHealth: defaultDbCheck } = require('./config/database');
const { CourseRepository } = require('./repositories/course.repository');
const { CourseService } = require('./services/course.service');
const { CourseController } = require('./controllers/course.controller');
const { createCourseRoutes } = require('./routes/course.routes');
const { errorHandler } = require('./middlewares/error.middleware');

function createApp({
  courseRepository = new CourseRepository(),
  checkDatabaseHealth = defaultDbCheck,
} = {}) {
  const app = express();
  app.use(express.json());

  app.get('/health', async (_req, res) => {
    const dbOk = await checkDatabaseHealth();
    const status = dbOk ? 200 : 503;
    return res.status(status).json({
      servicio: 'courses-service',
      estado: dbOk ? 'ok' : 'degradado',
      baseDeDatos: dbOk ? 'conectada' : 'desconectada',
    });
  });

  const courseService = new CourseService(courseRepository);
  const courseController = new CourseController(courseService);
  app.use('/api/courses', createCourseRoutes(courseController));

  app.use((_req, res) => {
    return res.status(404).json({ error: 'Ruta no encontrada en courses-service' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
