const express = require('express');
const { validateRequest } = require('../middlewares/validate.middleware');
const {
  createCourseSchema,
  updateCourseSchema,
  listCoursesQuerySchema,
} = require('../validators/course.validator');

function createCourseRoutes(courseController) {
  const router = express.Router();

  router.post('/', validateRequest(createCourseSchema), courseController.create);
  router.get(
    '/',
    validateRequest(listCoursesQuerySchema, 'query'),
    courseController.list
  );
  router.get('/:id', courseController.getById);
  router.put('/:id', validateRequest(updateCourseSchema), courseController.update);
  router.delete('/:id', courseController.remove);

  return router;
}

module.exports = { createCourseRoutes };
