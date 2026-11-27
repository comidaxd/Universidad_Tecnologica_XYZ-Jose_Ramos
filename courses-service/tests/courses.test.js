const crypto = require('crypto');
const request = require('supertest');
const { createApp } = require('../src/app');

function createInMemoryCourseRepository() {
  const items = new Map();

  return {
    async create(data) {
      for (const existing of items.values()) {
        if (existing.codigo === data.codigo) {
          const err = new Error('Registro duplicado');
          err.name = 'SequelizeUniqueConstraintError';
          throw err;
        }
      }
      const now = new Date().toISOString();
      const record = {
        id: crypto.randomUUID(),
        ...data,
        createdAt: now,
        updatedAt: now,
      };
      items.set(record.id, record);
      return { ...record };
    },

    async findAll({ limit, offset }) {
      const all = Array.from(items.values());
      return {
        rows: all.slice(offset, offset + limit).map((item) => ({ ...item })),
        count: all.length,
      };
    },

    async findByIdOrCodigo(identifier) {
      if (items.has(identifier)) {
        return { ...items.get(identifier) };
      }
      for (const existing of items.values()) {
        if (existing.codigo === identifier) {
          return { ...existing };
        }
      }
      return null;
    },

    async update(identifier, changes) {
      const current = await this.findByIdOrCodigo(identifier);
      if (!current) return null;

      for (const existing of items.values()) {
        if (existing.id === current.id) continue;
        if (changes.codigo && existing.codigo === changes.codigo) {
          const err = new Error('Registro duplicado');
          err.name = 'SequelizeUniqueConstraintError';
          throw err;
        }
      }

      const updated = {
        ...current,
        ...changes,
        updatedAt: new Date().toISOString(),
      };
      items.set(current.id, updated);
      return { ...updated };
    },

    async delete(identifier) {
      const current = await this.findByIdOrCodigo(identifier);
      if (!current) return null;
      items.delete(current.id);
      return { ...current };
    },
  };
}

describe('API de Cursos (/api/courses)', () => {
  let app;

  beforeEach(() => {
    app = createApp({
      courseRepository: createInMemoryCourseRepository(),
      checkDatabaseHealth: async () => true,
    });
  });

  const sampleCourse = {
    codigo: 'CUR-101',
    nombre: 'Arquitectura de Software',
    creditos: 4,
    docente: 'Mg. Ricardo Mendoza Huamán',
  };

  test('GET /health devuelve estado operativo del microservicio', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      servicio: 'courses-service',
      estado: 'ok',
      baseDeDatos: 'conectada',
    });
  });

  test('POST /api/courses registra un curso válido y devuelve 201', async () => {
    const res = await request(app).post('/api/courses').send(sampleCourse);

    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Curso registrado correctamente');
    expect(res.body.data).toMatchObject(sampleCourse);
    expect(res.body.data.id).toBeDefined();
  });

  test('POST /api/courses devuelve 400 cuando los créditos son <= 0 o faltan datos', async () => {
    const res = await request(app).post('/api/courses').send({
      codigo: 'CUR-102',
      nombre: '',
      creditos: 0,
      docente: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos de entrada inválidos');
    expect(Array.isArray(res.body.detalles)).toBe(true);
    expect(res.body.detalles.length).toBeGreaterThan(0);
  });

  test('POST /api/courses devuelve 409 cuando el código del curso ya existe', async () => {
    await request(app).post('/api/courses').send(sampleCourse);
    const dup = await request(app).post('/api/courses').send({
      ...sampleCourse,
      nombre: 'Otro Curso',
    });

    expect(dup.status).toBe(409);
  });

  test('GET /api/courses lista cursos con paginación básica', async () => {
    await request(app).post('/api/courses').send(sampleCourse);
    await request(app).post('/api/courses').send({
      codigo: 'CUR-102',
      nombre: 'Base de Datos II',
      creditos: 3,
      docente: 'Ing. Patricia Rojas Flores',
    });

    const res = await request(app).get('/api/courses?page=1&limit=1');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.paginacion).toEqual({
      total: 2,
      pagina: 1,
      limite: 1,
      totalPaginas: 2,
    });
  });

  test('GET /api/courses/:id consulta por UUID y por código, y devuelve 404 si no existe', async () => {
    const created = await request(app).post('/api/courses').send(sampleCourse);
    const { id, codigo } = created.body.data;

    const byId = await request(app).get(`/api/courses/${id}`);
    expect(byId.status).toBe(200);
    expect(byId.body.data.codigo).toBe(codigo);

    const byCodigo = await request(app).get(`/api/courses/${codigo}`);
    expect(byCodigo.status).toBe(200);
    expect(byCodigo.body.data.id).toBe(id);

    const notFound = await request(app).get('/api/courses/CUR-999');
    expect(notFound.status).toBe(404);
  });

  test('PUT /api/courses/:id actualiza curso y valida errores 400/404', async () => {
    const created = await request(app).post('/api/courses').send(sampleCourse);
    const { id } = created.body.data;

    const updated = await request(app)
      .put(`/api/courses/${id}`)
      .send({ creditos: 5, docente: 'Dr. Carlos Paredes' });

    expect(updated.status).toBe(200);
    expect(updated.body.data.creditos).toBe(5);
    expect(updated.body.data.docente).toBe('Dr. Carlos Paredes');

    const invalid = await request(app)
      .put(`/api/courses/${id}`)
      .send({ creditos: -2 });
    expect(invalid.status).toBe(400);

    const notFound = await request(app)
      .put('/api/courses/CUR-404')
      .send({ creditos: 3 });
    expect(notFound.status).toBe(404);
  });

  test('DELETE /api/courses/:id elimina un curso y devuelve 404 si ya no existe', async () => {
    const created = await request(app).post('/api/courses').send(sampleCourse);
    const { id } = created.body.data;

    const deleted = await request(app).delete(`/api/courses/${id}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.mensaje).toBe('Curso eliminado correctamente');

    const afterDelete = await request(app).get(`/api/courses/${id}`);
    expect(afterDelete.status).toBe(404);
  });
});
