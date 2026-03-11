/**
 * @swagger
 * tags:
 *   name: Categorías
 *   description: Endpoints para administrar categorías
 */

/**
 * @swagger
 * /api/categorias:
 *   get:
 *     summary: Listar todas las categorías
 *     tags: [Categorías]
 *     responses:
 *       200:
 *         description: Lista de categorías
 */

/**
 * @swagger
 * /api/categorias/{id}:
 *   get:
 *     summary: Obtener una categoría por ID
 *     tags: [Categorías]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Categoría encontrada
 *       404:
 *         description: Categoría no encontrada
 */

/**
 * @swagger
 * /api/categorias:
 *   post:
 *     summary: Crear una categoría
 *     tags: [Categorías]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre]
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Electrónica
 *               descripcion:
 *                 type: string
 *                 example: Dispositivos electrónicos
 *     responses:
 *       201:
 *         description: Categoría creada
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: Nombre duplicado
 */

/**
 * @swagger
 * /api/categorias/{id}:
 *   put:
 *     summary: Actualizar una categoría
 *     tags: [Categorías]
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
 *             required: [nombre]
 *             properties:
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               activo:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Categoría actualizada
 *       404:
 *         description: Categoría no encontrada
 */

/**
 * @swagger
 * /api/categorias/{id}:
 *   delete:
 *     summary: Eliminar una categoría (soft delete)
 *     tags: [Categorías]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Categoría desactivada
 *       404:
 *         description: Categoría no encontrada
 */

const { validationResult, body, param } = require('express-validator');
const service = require('./categorias.service');

const validarCategoria = [
  body('nombre')
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres'),
  body('descripcion')
    .optional()
    .isLength({ max: 255 }).withMessage('La descripción no puede superar 255 caracteres'),
];

async function getAll(req, res, next) {
  try {
    const categorias = await service.getAll();
    res.json(categorias);
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const categoria = await service.getById(parseInt(req.params.id));
    res.json(categoria);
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
    const categoria = await service.create(req.body);
    res.status(201).json(categoria);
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
    const categoria = await service.update(parseInt(req.params.id), req.body);
    res.json(categoria);
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const categoria = await service.remove(parseInt(req.params.id));
    res.json(categoria);
  } catch (error) {
    next(error);
  }
}

module.exports = { getAll, getById, create, update, remove, validarCategoria };