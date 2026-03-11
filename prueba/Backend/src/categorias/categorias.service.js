const repo = require('./categorias.repository');

async function getAll() {
  return repo.findAll();
}

async function getById(id) {
  const categoria = await repo.findById(id);
  if (!categoria) {
    const error = new Error('Categoría no encontrada');
    error.statusCode = 404;
    throw error;
  }
  return categoria;
}

async function create(data) {
  const existe = await repo.findByNombre(data.nombre);
  if (existe) {
    const error = new Error('Ya existe una categoría con ese nombre');
    error.statusCode = 409;
    throw error;
  }
  return repo.create(data);
}

async function update(id, data) {
  await getById(id);

  const duplicado = await repo.findByNombre(data.nombre);
  if (duplicado && duplicado.idCategoria !== id) {   // ← aquí el cambio
    const error = new Error('Ya existe una categoría con ese nombre');
    error.statusCode = 409;
    throw error;
  }

  return repo.update(id, data);
}

async function remove(id) {
  await getById(id);
  return repo.remove(id);
}

module.exports = { getAll, getById, create, update, remove };