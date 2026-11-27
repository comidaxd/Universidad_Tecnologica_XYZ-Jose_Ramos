const { AppError } = require('../middlewares/error.middleware');

class CourseService {
  constructor(courseRepository) {
    this.courseRepository = courseRepository;
  }

  async createCourse(payload) {
    return this.courseRepository.create(payload);
  }

  async listCourses({ page = 1, limit = 10 } = {}) {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.courseRepository.findAll({ limit, offset });

    return {
      data: rows,
      paginacion: {
        total: count,
        pagina: page,
        limite: limit,
        totalPaginas: Math.ceil(count / limit) || 1,
      },
    };
  }

  async getCourse(identifier) {
    const course = await this.courseRepository.findByIdOrCodigo(identifier);
    if (!course) {
      throw new AppError(404, 'Curso no encontrado');
    }
    return course;
  }

  async updateCourse(identifier, changes) {
    const updated = await this.courseRepository.update(identifier, changes);
    if (!updated) {
      throw new AppError(404, 'Curso no encontrado');
    }
    return updated;
  }

  async deleteCourse(identifier) {
    const deleted = await this.courseRepository.delete(identifier);
    if (!deleted) {
      throw new AppError(404, 'Curso no encontrado');
    }
    return deleted;
  }
}

module.exports = { CourseService };
