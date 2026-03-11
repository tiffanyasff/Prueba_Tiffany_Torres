const express = require('express');
require('dotenv').config();
const cors = require('cors');

const errorHandler = require('./middlewares/errorHandler');
const categoriasController = require('./categorias/categorias.controller');
const productosController  = require('./productos/productos.controller');
const swaggerUi   = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { upload, cargarMasivo } = require('./productos/productos.masivo');


const app = express();
app.use(express.json());
app.use(cors());


app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Servidor funcionando' });
});

// Rutas de categorías
app.get('/api/categorias',      categoriasController.getAll);
app.get('/api/categorias/:id',  categoriasController.getById);
app.post('/api/categorias',     categoriasController.validarCategoria, categoriasController.create);
app.put('/api/categorias/:id',  categoriasController.validarCategoria, categoriasController.update);
app.delete('/api/categorias/:id', categoriasController.remove);

// Productos
app.get('/api/productos',         productosController.getAll);
app.get('/api/productos/:id',     productosController.getById);
app.post('/api/productos',        productosController.validarProducto, productosController.create);
app.put('/api/productos/:id',     productosController.validarProducto, productosController.update);
app.delete('/api/productos/:id',  productosController.remove);
app.post('/api/productosMasivo', upload.single('archivo'), cargarMasivo);




app.use(errorHandler);

module.exports = app;