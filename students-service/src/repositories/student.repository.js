const { Student } = require('../models/student.model');

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function buildIdentifierWhere(identifier) {
  return UUID_REGEX.test(identifier) ? { id: identifier } : { codigo: identifier };
}

class StudentRepository {
  async create(data) {
    const student = await Student.create(data);
    return student.toJSON();
  }

  async findAll({ limit, offset }) {
    const { rows, count } = await Student.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });
    return {
      rows: rows.map((row) => row.toJSON()),
      count,
    };
  }

  async findByIdOrCodigo(identifier) {
    const student = await Student.findOne({
      where: buildIdentifierWhere(identifier),
    });
    return student ? student.toJSON() : null;
  }

  async update(identifier, changes) {
    const student = await Student.findOne({
      where: buildIdentifierWhere(identifier),
    });
    if (!student) return null;

    await student.update(changes);
    return student.toJSON();
  }

  async delete(identifier) {
    const student = await Student.findOne({
      where: buildIdentifierWhere(identifier),
    });
    if (!student) return null;

    const deleted = student.toJSON();
    await student.destroy();
    return deleted;
  }
}

module.exports = { StudentRepository };
