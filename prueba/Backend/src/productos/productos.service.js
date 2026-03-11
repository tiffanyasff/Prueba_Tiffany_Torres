const repo = require('./productos.repository');

async function getAll(filtros) {
  const page     = parseInt(filtros.page)     || 1;
  const pageSize = parseInt(filtros.pageSize) || 10;

  const params = {
    page,
    pageSize,
    search:      filtros.search      || undefined,
    idCategoria: filtros.idCategoria ? parseInt(filtros.idCategoria) : undefined,
    precioMin:   filtros.precioMin   ? parseFloat(filtros.precioMin) : undefined,
    precioMax:   filtros.precioMax   ? parseFloat(filtros.precioMax) : undefined,
    activo:      filtros.activo !== undefined ? filtros.activo === 'true' : undefined,
    sortBy:      filtros.sortBy      || 'nombre',
    sortDir:     filtros.sortDir     || 'asc',
  };

  const { items, total } = await repo.findAll(params);

  return { items, total, page, pageSize };
}

async function getById(id) {
  const producto = await repo.findById(id);
  if (!producto) {
    const error = new Error('Producto no encontrado');
    error.statusCode = 404;
    throw error;
  }
  return producto;
}

async function create(data) {
  return repo.create(data);
}

async function update(id, data) {
  await getById(id);
  return repo.update(id, data);
}

async function remove(id) {
  await getById(id);
  return repo.remove(id);
}

module.exports = { getAll, getById, create, update, remove };