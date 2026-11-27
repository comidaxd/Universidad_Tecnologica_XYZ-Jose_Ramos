class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo JSON enviado no es válido' });
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Ya existe un curso registrado con ese código',
    });
  }

  if (err?.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Datos de entrada inválidos',
      detalles: (err.errors || []).map((e) => ({
        campo: e.path,
        mensaje: e.message,
      })),
    });
  }

  return res.status(500).json({
    error: 'Error interno del servidor en courses-service',
  });
}

module.exports = { AppError, errorHandler };
