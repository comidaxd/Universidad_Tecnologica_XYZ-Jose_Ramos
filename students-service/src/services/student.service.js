const { AppError } = require('../middlewares/error.middleware');

class StudentService {
  constructor(studentRepository) {
    this.studentRepository = studentRepository;
  }

  async createStudent(payload) {
    return this.studentRepository.create(payload);
  }

  async listStudents({ page = 1, limit = 10 } = {}) {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.studentRepository.findAll({ limit, offset });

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

  async getStudent(identifier) {
    const student = await this.studentRepository.findByIdOrCodigo(identifier);
    if (!student) {
      throw new AppError(404, 'Estudiante no encontrado');
    }
    return student;
  }

  async updateStudent(identifier, changes) {
    const updated = await this.studentRepository.update(identifier, changes);
    if (!updated) {
      throw new AppError(404, 'Estudiante no encontrado');
    }
    return updated;
  }

  async deleteStudent(identifier) {
    const deleted = await this.studentRepository.delete(identifier);
    if (!deleted) {
      throw new AppError(404, 'Estudiante no encontrado');
    }
    return deleted;
  }
}

module.exports = { StudentService };
