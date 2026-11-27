const { z } = require('zod');

const nonEmptyText = (campo, max = 150) =>
  z
    .string({ required_error: `El campo ${campo} es obligatorio` })
    .trim()
    .min(1, `El campo ${campo} no puede estar vacío`)
    .max(max, `El campo ${campo} supera los ${max} caracteres`);

const createCourseSchema = z.object({
  codigo: nonEmptyText('codigo', 50),
  nombre: nonEmptyText('nombre', 150),
  creditos: z
    .number({
      required_error: 'El campo creditos es obligatorio',
      invalid_type_error: 'El campo creditos debe ser un número entero',
    })
    .int('El campo creditos debe ser un número entero')
    .gt(0, 'El campo creditos debe ser mayor a 0'),
  docente: nonEmptyText('docente', 150),
});

const updateCourseSchema = createCourseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });

const listCoursesQuerySchema = z.object({
  page: z.coerce
    .number()
    .int('La página debe ser un número entero')
    .min(1, 'La página mínima es 1')
    .optional(),
  limit: z.coerce
    .number()
    .int('El límite debe ser un número entero')
    .min(1, 'El límite mínimo es 1')
    .max(100, 'El límite máximo es 100')
    .optional(),
});

module.exports = {
  createCourseSchema,
  updateCourseSchema,
  listCoursesQuerySchema,
};
