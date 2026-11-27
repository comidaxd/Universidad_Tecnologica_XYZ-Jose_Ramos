const { z } = require('zod');

const nonEmptyText = (campo, max = 120) =>
  z
    .string({ required_error: `El campo ${campo} es obligatorio` })
    .trim()
    .min(1, `El campo ${campo} no puede estar vacío`)
    .max(max, `El campo ${campo} supera los ${max} caracteres`);

const createStudentSchema = z.object({
  codigo: nonEmptyText('codigo', 50),
  nombres: nonEmptyText('nombres', 120),
  apellidos: nonEmptyText('apellidos', 120),
  correo: z
    .string({ required_error: 'El campo correo es obligatorio' })
    .trim()
    .email('El correo electrónico debe tener un formato válido')
    .max(180, 'El correo supera los 180 caracteres'),
  carrera: nonEmptyText('carrera', 150),
});

const updateStudentSchema = createStudentSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });

const listStudentsQuerySchema = z.object({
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
  createStudentSchema,
  updateStudentSchema,
  listStudentsQuerySchema,
};
