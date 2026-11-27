const http = require('http');
const express = require('express');
const request = require('supertest');
const { createApp } = require('../src/app');

function startMockService(name, routePrefix) {
  return new Promise((resolve) => {
    const serviceApp = express();
    serviceApp.use(express.json());
    serviceApp.get('/health', (_req, res) => {
      res.json({ servicio: name, estado: 'ok' });
    });
    serviceApp.get(routePrefix, (req, res) => {
      res.json({ origen: name, ruta: req.originalUrl });
    });
    const server = http.createServer(serviceApp);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

describe('API Gateway', () => {
  let studentsMock;
  let coursesMock;
  let gatewayApp;

  beforeAll(async () => {
    studentsMock = await startMockService('students-service', '/api/students');
    coursesMock = await startMockService('courses-service', '/api/courses');
    gatewayApp = createApp({
      studentsServiceUrl: studentsMock.url,
      coursesServiceUrl: coursesMock.url,
    });
  });

  afterAll(async () => {
    await new Promise((r) => studentsMock.server.close(r));
    await new Promise((r) => coursesMock.server.close(r));
  });

  test('GET /health verifica el estado de ambos microservicios y devuelve 200', async () => {
    const res = await request(gatewayApp).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ok');
    expect(res.body.servicios.students.estado).toBe('ok');
    expect(res.body.servicios.courses.estado).toBe('ok');
  });

  test('Redirige /api/students hacia students-service preservando ruta y query', async () => {
    const res = await request(gatewayApp).get('/api/students?page=1&limit=5');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      origen: 'students-service',
      ruta: '/api/students?page=1&limit=5',
    });
  });

  test('Redirige /api/courses hacia courses-service preservando ruta', async () => {
    const res = await request(gatewayApp).get('/api/courses');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      origen: 'courses-service',
      ruta: '/api/courses',
    });
  });

  test('GET /health devuelve 503 si algún microservicio no responde', async () => {
    const degradedApp = createApp({
      studentsServiceUrl: studentsMock.url,
      coursesServiceUrl: 'http://127.0.0.1:1',
    });

    const res = await request(degradedApp).get('/health');
    expect(res.status).toBe(503);
    expect(res.body.estado).toBe('degradado');
    expect(res.body.servicios.courses.estado).toBe('caido');
  });
});
