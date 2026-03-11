/**
 * @swagger
 * /api/productosMasivo:
 *   post:
 *     summary: Carga masiva de productos desde CSV o XLSX
 *     tags: [Productos]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               archivo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Resultado de la carga masiva
 *       400:
 *         description: Archivo inválido o vacío
 */

const multer  = require('multer');
const xlsx    = require('xlsx');
const csv     = require('csv-parser');
const stream  = require('stream');
const repo    = require('./productos.repository');

// Multer en memoria (no guarda el archivo en disco)
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const ext = file.originalname.split('.').pop().toLowerCase();
    if (['csv', 'xlsx', 'xls'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos CSV o XLSX'));
    }
  },
});

// Parsear XLSX y devolver array de objetos
function parsearXlsx(buffer) {
  const workbook = xlsx.read(buffer, { type: 'buffer' });
  const hoja     = workbook.Sheets[workbook.SheetNames[0]];
  return xlsx.utils.sheet_to_json(hoja);
}

// Parsear CSV y devolver array de objetos
function parsearCsv(buffer) {
  return new Promise((resolve, reject) => {
    const resultados = [];
    const readable   = stream.Readable.from(buffer.toString());
    readable
      .pipe(csv())
      .on('data', (row) => resultados.push(row))
      .on('end',  ()    => resolve(resultados))
      .on('error', (err) => reject(err));
  });
}

// Validar una fila del archivo
function validarFila(fila, index) {
  const errores = [];

  if (!fila.nombre && !fila.Nombre) {
    errores.push('nombre es obligatorio');
  }
  if (!fila.idCategoria && !fila.IdCategoria) {
    errores.push('idCategoria es obligatorio');
  }
  const precio = parseFloat(fila.precio || fila.Precio);
  if (!precio || precio <= 0) {
    errores.push('precio debe ser mayor a 0');
  }

  return errores;
}

// Normalizar fila (el archivo puede tener mayúsculas o minúsculas)
function normalizarFila(fila) {
  return {
    nombre:      fila.nombre      || fila.Nombre,
    idCategoria: parseInt(fila.idCategoria || fila.IdCategoria),
    descripcion: fila.descripcion || fila.Descripcion || null,
    sku:         fila.sku         || fila.Sku         || null,
    precio:      parseFloat(fila.precio || fila.Precio),
    stock:       parseInt(fila.stock || fila.Stock)   || 0,
  };
}

async function cargarMasivo(req, res, next) {
  try {
    console.log('req.file:', req.file);
    console.log('req.files:', req.files);
    console.log('req.body:', req.body);
    console.log('Content-Type:', req.headers['content-type']);
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo' });
    }

    const ext = req.file.originalname.split('.').pop().toLowerCase();
    let filas = [];

    if (ext === 'xlsx' || ext === 'xls') {
      filas = parsearXlsx(req.file.buffer);
    } else if (ext === 'csv') {
      filas = await parsearCsv(req.file.buffer);
    } else {
      return res.status(400).json({ error: 'Formato no soportado. Use CSV o XLSX' });
    }

    if (filas.length === 0) {
      return res.status(400).json({ error: 'El archivo está vacío' });
    }

    const exitosos = [];
    const fallidos  = [];

    for (let i = 0; i < filas.length; i++) {
      const fila   = filas[i];
      const errores = validarFila(fila, i);

      if (errores.length > 0) {
        fallidos.push({ fila: i + 2, datos: fila, errores });
        continue;
      }

      try {
        const producto = await repo.create(normalizarFila(fila));
        exitosos.push(producto);
      } catch (error) {
        fallidos.push({ fila: i + 2, datos: fila, errores: [error.message] });
      }
    }

    res.status(200).json({
      mensaje:   `Carga completada: ${exitosos.length} insertados, ${fallidos.length} con errores`,
      insertados: exitosos.length,
      errores:    fallidos.length,
      fallidos,
    });

  } catch (error) {
    next(error);
  }
}

module.exports = { upload, cargarMasivo };