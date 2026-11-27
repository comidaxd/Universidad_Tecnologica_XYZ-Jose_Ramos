class StudentController {
  constructor(studentService) {
    this.studentService = studentService;
  }

  create = async (req, res, next) => {
    try {
      const student = await this.studentService.createStudent(req.body);
      return res.status(201).json({
        mensaje: 'Estudiante registrado correctamente',
        data: student,
      });
    } catch (err) {
      return next(err);
    }
  };

  list = async (req, res, next) => {
    try {
      const result = await this.studentService.listStudents(req.query);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  };

  getById = async (req, res, next) => {
    try {
      const student = await this.studentService.getStudent(req.params.id);
      return res.status(200).json({ data: student });
    } catch (err) {
      return next(err);
    }
  };

  update = async (req, res, next) => {
    try {
      const student = await this.studentService.updateStudent(
        req.params.id,
        req.body
      );
      return res.status(200).json({
        mensaje: 'Estudiante actualizado correctamente',
        data: student,
      });
    } catch (err) {
      return next(err);
    }
  };

  remove = async (req, res, next) => {
    try {
      const student = await this.studentService.deleteStudent(req.params.id);
      return res.status(200).json({
        mensaje: 'Estudiante eliminado correctamente',
        data: student,
      });
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = { StudentController };
