class CourseController {
  constructor(courseService) {
    this.courseService = courseService;
  }

  create = async (req, res, next) => {
    try {
      const course = await this.courseService.createCourse(req.body);
      return res.status(201).json({
        mensaje: 'Curso registrado correctamente',
        data: course,
      });
    } catch (err) {
      return next(err);
    }
  };

  list = async (req, res, next) => {
    try {
      const result = await this.courseService.listCourses(req.query);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  };

  getById = async (req, res, next) => {
    try {
      const course = await this.courseService.getCourse(req.params.id);
      return res.status(200).json({ data: course });
    } catch (err) {
      return next(err);
    }
  };

  update = async (req, res, next) => {
    try {
      const course = await this.courseService.updateCourse(
        req.params.id,
        req.body
      );
      return res.status(200).json({
        mensaje: 'Curso actualizado correctamente',
        data: course,
      });
    } catch (err) {
      return next(err);
    }
  };

  remove = async (req, res, next) => {
    try {
      const course = await this.courseService.deleteCourse(req.params.id);
      return res.status(200).json({
        mensaje: 'Curso eliminado correctamente',
        data: course,
      });
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = { CourseController };
