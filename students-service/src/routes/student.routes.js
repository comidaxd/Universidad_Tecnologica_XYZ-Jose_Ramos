const express = require('express');
const { validateRequest } = require('../middlewares/validate.middleware');
const {
  createStudentSchema,
  updateStudentSchema,
  listStudentsQuerySchema,
} = require('../validators/student.validator');

function createStudentRoutes(studentController) {
  const router = express.Router();

  router.post('/', validateRequest(createStudentSchema), studentController.create);
  router.get(
    '/',
    validateRequest(listStudentsQuerySchema, 'query'),
    studentController.list
  );
  router.get('/:id', studentController.getById);
  router.put('/:id', validateRequest(updateStudentSchema), studentController.update);
  router.delete('/:id', studentController.remove);

  return router;
}

module.exports = { createStudentRoutes };
