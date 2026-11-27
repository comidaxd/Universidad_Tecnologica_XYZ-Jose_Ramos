function validateRequest(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const detalles = result.error.issues.map((issue) => ({
        campo: issue.path.join('.') || source,
        mensaje: issue.message,
      }));
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        detalles,
      });
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = { validateRequest };
