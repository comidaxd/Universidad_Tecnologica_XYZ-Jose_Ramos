const express = require('express');
const proxy = require('express-http-proxy');

async function probeService(url) {
  try {
    const response = await fetch(`${url}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      return { estado: 'degradado', codigoHttp: response.status, detalle: body };
    }
    return { estado: 'ok', codigoHttp: response.status, detalle: body };
  } catch (err) {
    return { estado: 'caido', error: err.message };
  }
}

function buildProxyMiddleware(targetUrl, serviceName) {
  return proxy(targetUrl, {
    proxyReqPathResolver: (req) => req.originalUrl,
    proxyErrorHandler: (_err, res) => {
      res.status(502).json({
        error: `No se pudo comunicar con ${serviceName}`,
      });
    },
  });
}

function createApp({
  studentsServiceUrl = process.env.STUDENTS_SERVICE_URL ||
    'http://students-service:3001',
  coursesServiceUrl = process.env.COURSES_SERVICE_URL ||
    'http://courses-service:3002',
} = {}) {
  const app = express();

  app.get('/health', async (_req, res) => {
    const [students, courses] = await Promise.all([
      probeService(studentsServiceUrl),
      probeService(coursesServiceUrl),
    ]);

    const allHealthy = students.estado === 'ok' && courses.estado === 'ok';
    return res.status(allHealthy ? 200 : 503).json({
      servicio: 'api-gateway',
      estado: allHealthy ? 'ok' : 'degradado',
      servicios: {
        students,
        courses,
      },
    });
  });

  app.use(
    '/api/students',
    buildProxyMiddleware(studentsServiceUrl, 'students-service')
  );
  app.use(
    '/api/courses',
    buildProxyMiddleware(coursesServiceUrl, 'courses-service')
  );

  app.use((_req, res) => {
    return res.status(404).json({ error: 'Ruta no encontrada en api-gateway' });
  });

  return app;
}

module.exports = { createApp };
