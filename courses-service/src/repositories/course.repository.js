const { Course } = require('../models/course.model');

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function buildIdentifierWhere(identifier) {
  return UUID_REGEX.test(identifier) ? { id: identifier } : { codigo: identifier };
}

class CourseRepository {
  async create(data) {
    const course = await Course.create(data);
    return course.toJSON();
  }

  async findAll({ limit, offset }) {
    const { rows, count } = await Course.findAndCountAll({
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
    const course = await Course.findOne({
      where: buildIdentifierWhere(identifier),
    });
    return course ? course.toJSON() : null;
  }

  async update(identifier, changes) {
    const course = await Course.findOne({
      where: buildIdentifierWhere(identifier),
    });
    if (!course) return null;

    await course.update(changes);
    return course.toJSON();
  }

  async delete(identifier) {
    const course = await Course.findOne({
      where: buildIdentifierWhere(identifier),
    });
    if (!course) return null;

    const deleted = course.toJSON();
    await course.destroy();
    return deleted;
  }
}

module.exports = { CourseRepository };
