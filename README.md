# Plataforma Web Académica — Universidad Tecnológica XYZ

Backend académico construido con arquitectura de microservicios en **Node.js + Express**, **PostgreSQL** con bases de datos independientes por servicio, **Sequelize** para migraciones y ORM, **Zod** para validación de entrada, **API Gateway** con `express-http-proxy` y pruebas automatizadas con **Jest + Supertest**.

## Inicio rápido (Docker Compose)

1. Levantar toda la plataforma (bases de datos, migraciones automáticas, microservicios y API Gateway):

```bash
docker compose up --build
```

2. Verificar que el API Gateway y ambos microservicios estén operativos:

```bash
curl -s http://localhost:3000/health
```

## Arquitectura y estructura

Cada microservicio posee su propia base de datos PostgreSQL y una arquitectura por capas (`routes` -> `controllers` -> `services` -> `repositories` -> `models`).

```text
Cliente HTTP
     │
     ▼
┌──────────────────────────────┐
│  api-gateway (puerto 3000)   │
│  GET /health                 │
│  /api/students/** ───────────┼──► students-service (3001) ──► students-db (PostgreSQL)
│  /api/courses/**  ───────────┼──► courses-service  (3002) ──► courses-db  (PostgreSQL)
└──────────────────────────────┘
```

| Carpeta | Puerto | Responsabilidad | Base de datos |
| --- | --- | --- | --- |
| `api-gateway/` | `3000` | Enrutamiento centralizado y chequeo de salud global | Ninguna |
| `students-service/` | `3001` | CRUD de estudiantes (`/api/students`) | `students_db` |
| `courses-service/` | `3002` | CRUD de cursos (`/api/courses`) | `courses_db` |
| `docker-compose.yml` | — | Orquestación de contenedores y volúmenes | 2 instancias PostgreSQL 16 |

## Ejecución local sin Docker

Si no cuentas con Docker en tu equipo, puedes ejecutar los servicios localmente con Node.js y una instancia de PostgreSQL con las bases `students_db` y `courses_db`:

1. Instalar dependencias en cada servicio:

```bash
npm --prefix students-service install
npm --prefix courses-service install
npm --prefix api-gateway install
```

2. Configurar variables de entorno tomando como base `.env.example` en cada carpeta y ejecutar migraciones:

```bash
npm --prefix students-service run migrate
npm --prefix courses-service run migrate
```

3. Iniciar cada servicio en terminales separadas:

```bash
npm --prefix students-service start
npm --prefix courses-service start
STUDENTS_SERVICE_URL=http://localhost:3001 COURSES_SERVICE_URL=http://localhost:3002 npm --prefix api-gateway start
```

## Pruebas automatizadas (Jest + Supertest)

Ejecuta las suites de cada módulo:

```bash
npm --prefix students-service test
npm --prefix courses-service test
npm --prefix api-gateway test
```

## Referencia de endpoints y comandos `curl`

Todos los comandos se ejecutan contra el **API Gateway** en `http://localhost:3000`.

### Estado de la plataforma

```bash
curl -i http://localhost:3000/health
```

### Estudiantes (`/api/students`)

| Método | Ruta | Código esperado | Descripción |
| --- | --- | --- | --- |
| `POST` | `/api/students` | `201` / `400` / `409` | Registrar estudiante |
| `GET` | `/api/students?page=1&limit=10` | `200` / `400` | Listar estudiantes con paginación |
| `GET` | `/api/students/:id` | `200` / `404` | Consultar por UUID o código (`EST-202601`) |
| `PUT` | `/api/students/:id` | `200` / `400` / `404` / `409` | Actualizar estudiante |
| `DELETE` | `/api/students/:id` | `200` / `404` | Eliminar estudiante |

```bash
# 1. Registrar estudiante
curl -i -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "codigo": "EST-202601",
    "nombres": "Mateo Alonso",
    "apellidos": "Quispe Salazar",
    "correo": "mateo.quispe@xyz.edu.pe",
    "carrera": "Ingeniería de Software"
  }'

# 2. Listar estudiantes (paginación opcional)
curl -i "http://localhost:3000/api/students?page=1&limit=10"

# 3. Consultar por código (también acepta UUID)
curl -i http://localhost:3000/api/students/EST-202601

# 4. Actualizar estudiante
curl -i -X PUT http://localhost:3000/api/students/EST-202601 \
  -H "Content-Type: application/json" \
  -d '{"carrera": "Ingeniería de Sistemas"}'

# 5. Eliminar estudiante
curl -i -X DELETE http://localhost:3000/api/students/EST-202601
```

### Cursos (`/api/courses`)

| Método | Ruta | Código esperado | Descripción |
| --- | --- | --- | --- |
| `POST` | `/api/courses` | `201` / `400` / `409` | Registrar curso |
| `GET` | `/api/courses?page=1&limit=10` | `200` / `400` | Listar cursos con paginación |
| `GET` | `/api/courses/:id` | `200` / `404` | Consultar por UUID o código (`CUR-101`) |
| `PUT` | `/api/courses/:id` | `200` / `400` / `404` / `409` | Actualizar curso |
| `DELETE` | `/api/courses/:id` | `200` / `404` | Eliminar curso |

```bash
# 1. Registrar curso
curl -i -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "codigo": "CUR-101",
    "nombre": "Arquitectura de Software",
    "creditos": 4,
    "docente": "Mg. Ricardo Mendoza Huamán"
  }'

# 2. Listar cursos
curl -i "http://localhost:3000/api/courses?page=1&limit=10"

# 3. Consultar por código (también acepta UUID)
curl -i http://localhost:3000/api/courses/CUR-101

# 4. Actualizar curso
curl -i -X PUT http://localhost:3000/api/courses/CUR-101 \
  -H "Content-Type: application/json" \
  -d '{"creditos": 5, "docente": "Dr. Carlos Paredes"}'

# 5. Eliminar curso
curl -i -X DELETE http://localhost:3000/api/courses/CUR-101
```

## Convenciones de códigos HTTP

- `200 OK`: Consulta, actualización o eliminación exitosa.
- `201 Created`: Recurso creado correctamente.
- `400 Bad Request`: Error de validación de esquema (Zod) o JSON malformado.
- `404 Not Found`: Recurso o ruta inexistente.
- `409 Conflict`: Violación de unicidad (`codigo` o `correo` duplicado).
- `500 Internal Server Error` / `502 Bad Gateway` / `503 Service Unavailable`: Error interno o servicio dependiente no disponible.
