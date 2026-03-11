const app = require('./src/app');
const { getPool } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    await getPool();
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

bootstrap();