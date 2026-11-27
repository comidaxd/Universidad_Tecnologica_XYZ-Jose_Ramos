const crypto = require('crypto');
const request = require('supertest');
const { createApp } = require('../src/app');

function createInMemoryStudentRepository() {
  const items = new Map();

  return {
    async create(data) {
      for (const existing of items.values()) {
        if (existing.codigo === data.codigo || existing.correo === data.correo) {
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
        if (
          (changes.codigo && existing.codigo === changes.codigo) ||
          (changes.correo && existing.correo === changes.correo)
        ) {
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

describe('API de Estudiantes (/api/students)', () => {
  let app;

  beforeEach(() => {
    app = createApp({
      studentRepository: createInMemoryStudentRepository(),
      checkDatabaseHealth: async () => true,
    });
  });

  const sampleStudent = {
    codigo: 'EST-202601',
    nombres: 'Mateo Alonso',
    apellidos: 'Quispe Salazar',
    correo: 'mateo.quispe@xyz.edu.pe',
    carrera: 'Ingeniería de Software',
  };

  test('GET /health devuelve estado operativo del microservicio', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      servicio: 'students-service',
      estado: 'ok',
      baseDeDatos: 'conectada',
    });
  });

  test('POST /api/students registra un estudiante válido y devuelve 201', async () => {
    const res = await request(app).post('/api/students').send(sampleStudent);

    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Estudiante registrado correctamente');
    expect(res.body.data).toMatchObject(sampleStudent);
    expect(res.body.data.id).toBeDefined();
  });

  test('POST /api/students devuelve 400 cuando faltan campos o el correo es inválido', async () => {
    const res = await request(app).post('/api/students').send({
      codigo: '',
      nombres: 'Lucía',
      correo: 'correo-invalido',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos de entrada inválidos');
    expect(Array.isArray(res.body.detalles)).toBe(true);
    expect(res.body.detalles.length).toBeGreaterThan(0);
  });

  test('POST /api/students devuelve 409 cuando el código o correo está duplicado', async () => {
    await request(app).post('/api/students').send(sampleStudent);

    const dupCode = await request(app).post('/api/students').send({
      ...sampleStudent,
      correo: 'otro.correo@xyz.edu.pe',
    });
    expect(dupCode.status).toBe(409);

    const dupEmail = await request(app).post('/api/students').send({
      ...sampleStudent,
      codigo: 'EST-202602',
    });
    expect(dupEmail.status).toBe(409);
  });

  test('GET /api/students lista estudiantes con paginación básica', async () => {
    await request(app).post('/api/students').send(sampleStudent);
    await request(app).post('/api/students').send({
      codigo: 'EST-202602',
      nombres: 'Camila',
      apellidos: 'Vargas Paredes',
      correo: 'camila.vargas@xyz.edu.pe',
      carrera: 'Ciencia de la Computación',
    });

    const res = await request(app).get('/api/students?page=1&limit=1');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.paginacion).toEqual({
      total: 2,
      pagina: 1,
      limite: 1,
      totalPaginas: 2,
    });
  });

  test('GET /api/students/:id consulta por UUID y por código, y devuelve 404 si no existe', async () => {
    const created = await request(app).post('/api/students').send(sampleStudent);
    const { id, codigo } = created.body.data;

    const byId = await request(app).get(`/api/students/${id}`);
    expect(byId.status).toBe(200);
    expect(byId.body.data.codigo).toBe(codigo);

    const byCodigo = await request(app).get(`/api/students/${codigo}`);
    expect(byCodigo.status).toBe(200);
    expect(byCodigo.body.data.id).toBe(id);

    const notFound = await request(app).get('/api/students/EST-999999');
    expect(notFound.status).toBe(404);
  });

  test('PUT /api/students/:id actualiza datos y valida errores 400/404', async () => {
    const created = await request(app).post('/api/students').send(sampleStudent);
    const { id } = created.body.data;

    const updated = await request(app)
      .put(`/api/students/${id}`)
      .send({ carrera: 'Ingeniería de Sistemas' });

    expect(updated.status).toBe(200);
    expect(updated.body.data.carrera).toBe('Ingeniería de Sistemas');

    const invalid = await request(app)
      .put(`/api/students/${id}`)
      .send({ correo: 'mal-formato' });
    expect(invalid.status).toBe(400);

    const notFound = await request(app)
      .put('/api/students/EST-404')
      .send({ carrera: 'Arquitectura' });
    expect(notFound.status).toBe(404);
  });

  test('DELETE /api/students/:id elimina un estudiante y devuelve 404 si ya no existe', async () => {
    const created = await request(app).post('/api/students').send(sampleStudent);
    const { id } = created.body.data;

    const deleted = await request(app).delete(`/api/students/${id}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.mensaje).toBe('Estudiante eliminado correctamente');

    const afterDelete = await request(app).get(`/api/students/${id}`);
    expect(afterDelete.status).toBe(404);
  });
});
