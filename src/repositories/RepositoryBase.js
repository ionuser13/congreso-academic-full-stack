class RepositoryBase {
  constructor(model) {
    this.model = model;
  }

  async findAll() {
    return this.model.findAll();
  }

  async create(entity) {
    return this.model.create(entity);
  }

  async findOne(id) {
    return this.model.findOne({ where: { id } });
  }

  async update(entity, id) {
    return this.model.update(entity, { where: { id } });
  }

  async remove(id) {
    return this.model.destroy({ where: { id } });
  }
}

export default RepositoryBase;