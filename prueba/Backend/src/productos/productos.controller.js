/**
 * @swagger
 * tags:
 *   name: Productos
 *   description: Endpoints para administrar productos
 */

/**
 * @swagger
 * /api/productos:
 *   get:
 *     summary: Listar productos con paginación y filtros
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Filtrar por nombre (contains)
 *       - in: query
 *         name: idCategoria
 *         schema:
 *           type: integer
 *       - in: query
 *         name: precioMin
 *         schema:
 *           type: number
 *       - in: query
 *         name: precioMax
 *         schema:
 *           type: number
 *       - in: query
 *         name: activo
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [nombre, precio, fechacreacion]
 *           default: nombre
 *       - in: query
 *         name: sortDir
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *     responses:
 *       200:
 *         description: Lista paginada de productos
 */

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     summary: Obtener un producto por ID
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto encontrado
 *       404:
 *         description: Producto no encontrado
 */

/**
 * @swagger
 * /api/productos:
 *   post:
 *     summary: Crear un producto
 *     tags: [Productos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, idCategoria, precio]
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Teclado Mecánico
 *               idCategoria:
 *                 type: integer
 *                 example: 1
 *               precio:
 *                 type: number
 *                 example: 150.00
 *               stock:
 *                 type: integer
 *                 example: 30
 *               sku:
 *                 type: string
 *                 example: TECH-001
 *               descripcion:
 *                 type: string
 *     responses:
 *       201:
 *         description: Producto creado
 *       400:
 *         description: Datos inválidos
 */

/**
 * @swagger
 * /api/productos/{id}:
 *   put:
 *     summary: Actualizar un producto
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, idCategoria, precio]
 *             properties:
 *               nombre:
 *                 type: string
 *               idCategoria:
 *                 type: integer
 *               precio:
 *                 type: number
 *               stock:
 *                 type: integer
 *               sku:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               activo:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Producto actualizado
 *       404:
 *         description: Producto no encontrado
 */

/**
 * @swagger
 * /api/productos/{id}:
 *   delete:
 *     summary: Eliminar un producto (soft delete)
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto desactivado
 *       404:
 *         description: Producto no encontrado
 */

const { validationResult, body } = require('express-validator');
const service = require('./productos.service');

const validarProducto = [
  body('nombre')
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 150 }).withMessage('El nombre no puede superar 150 caracteres'),
  body('idCategoria')
    .notEmpty().withMessage('La categoría es obligatoria')
    .isInt().withMessage('IdCategoria debe ser un número entero'),
  body('precio')
    .notEmpty().withMessage('El precio es obligatorio')
    .isFloat({ gt: 0 }).withMessage('El precio debe ser mayor a 0'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('El stock debe ser un número entero mayor o igual a 0'),
  body('sku')
    .optional()
    .isLength({ max: 50 }).withMessage('El SKU no puede superar 50 caracteres'),
];

async function getAll(req, res, next) {
  try {
    const resultado = await service.getAll(req.query);
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const producto = await service.getById(parseInt(req.params.id));
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const producto = await service.create(req.body);
    res.status(201).json(producto);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const producto = await service.update(parseInt(req.params.id), req.body);
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const producto = await service.remove(parseInt(req.params.id));
    res.json(producto);
  } catch (error) {
    next(error);
  }
}

module.exports = { getAll, getById, create, update, remove, validarProducto };