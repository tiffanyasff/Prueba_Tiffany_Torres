const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Catálogo de Productos API',
      version: '1.0.0',
      description: 'API REST para administrar categorías y productos',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor local',
      },
    ],
  },
  apis: ['./src/**/*.controller.js', './src/productos/productos.masivo.js'],
};

module.exports = swaggerJsdoc(options);