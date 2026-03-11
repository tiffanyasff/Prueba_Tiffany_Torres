# Catálogo de Productos — Backend

API REST construida con **Node.js + Express + SQL Server** para administrar **categorías y productos**.

El proyecto se ejecuta completamente con **Docker**, por lo que **no es necesario instalar SQL Server ni Node.js localmente**.

---

# Tecnologías

- Node.js 18
- Express
- SQL Server
- mssql (driver oficial)
- express-validator
- multer + xlsx + csv-parser (carga masiva)
- swagger-ui-express + swagger-jsdoc (documentación)
- Docker
- Docker Compose

---

# Requisitos

Solo necesitas tener instalado:

- Docker
- Docker Compose

Descargar:

- https://www.docker.com/products/docker-desktop/

Verificar instalación:

```bash
docker --version
docker compose version
```

---

# Levantar el proyecto

Desde la carpeta BACKEND del proyecto ejecutar:

```bash
docker compose up --build
```

Esto levantará:

- contenedor **SQL Server**
- contenedor **backend Node.js**

---

# Servicios creados

| Servicio  | Puerto | Descripción              |
| --------- | ------ | ------------------------ |
| backend   | 3000   | API REST                 |
| sqlserver | 1433   | Base de datos SQL Server |

---

# Variables de entorno

El backend usa un archivo `.env`.

Ejemplo (`.env.example`):

```env
DB_SERVER=sqlserver
DB_DATABASE=CatalogoDB
DB_USER=sa
DB_PASSWORD=YourStrong!Passw0rd
DB_PORT=1433

PORT=3000
```

**Importante**

`DB_SERVER=sqlserver` porque ese es el **nombre del servicio dentro de Docker Compose**.

---

# Inicialización automática de la base de datos

El contenedor de SQL Server ejecuta automáticamente el script ubicado en:

```
/database/schema.sql
```

Este script:

- crea la base de datos `CatalogoDB`
- crea tablas
- crea índices
- crea constraints
- inserta datos iniciales (seed)

Tablas creadas:

```
Categorias
Productos
```

---

# Acceder a la API

Una vez iniciado Docker:

```
http://localhost:3000
```

Health check:

```
http://localhost:3000/api/health
```

Respuesta esperada:

```json
{
  "status": "ok",
  "message": "Servidor funcionando"
}
```

---

# Documentación de la API

Swagger disponible en:

```
http://localhost:3000/api-docs
```

---

# Endpoints disponibles

## Categorías

| Método | Endpoint            | Descripción                      |
| ------ | ------------------- | -------------------------------- |
| GET    | /api/categorias     | Listar todas las categorías      |
| GET    | /api/categorias/:id | Obtener categoría por ID         |
| POST   | /api/categorias     | Crear categoría                  |
| PUT    | /api/categorias/:id | Actualizar categoría             |
| DELETE | /api/categorias/:id | Eliminar categoría (soft delete) |

---

## Productos

| Método | Endpoint             | Descripción                     |
| ------ | -------------------- | ------------------------------- |
| GET    | /api/productos       | Listar productos con filtros    |
| GET    | /api/productos/:id   | Obtener producto                |
| POST   | /api/productos       | Crear producto                  |
| PUT    | /api/productos/:id   | Actualizar producto             |
| DELETE | /api/productos/:id   | Eliminar producto (soft delete) |
| POST   | /api/productosMasivo | Carga masiva CSV o XLSX         |

---

# Parámetros del listado de productos

Ejemplo:

```
GET /api/productos?page=1&pageSize=10&search=teclado&idCategoria=1&precioMin=50&precioMax=500&activo=true&sortBy=precio&sortDir=asc
```

| Parámetro   | Tipo    | Descripción               |
| ----------- | ------- | ------------------------- |
| page        | integer | Número de página          |
| pageSize    | integer | Registros por página      |
| search      | string  | Filtrar por nombre        |
| idCategoria | integer | Filtrar por categoría     |
| precioMin   | number  | Precio mínimo             |
| precioMax   | number  | Precio máximo             |
| activo      | boolean | Filtrar activos/inactivos |
| sortBy      | string  | Campo de orden            |
| sortDir     | string  | Dirección asc / desc      |

---

# Carga masiva de productos

Endpoint:

```
POST /api/productosMasivo
```

Acepta archivos **CSV o XLSX**.

Columnas:

| Columna     | Requerido | Descripción         |
| ----------- | --------- | ------------------- |
| nombre      | Sí        | Nombre del producto |
| idCategoria | Sí        | Categoría           |
| precio      | Sí        | Precio              |
| stock       | No        | Stock               |
| sku         | No        | SKU                 |
| descripcion | No        | Descripción         |

Ejemplo CSV:

```csv
nombre,idCategoria,precio,stock,sku,descripcion
Laptop Gaming,1,1200.00,10,TECH-010,Laptop de alto rendimiento
Silla Ergonómica,3,250.00,20,HOG-010,Silla para oficina
```

En Postman:

```
Body → form-data
Key: archivo
Type: File
```

---

# Estructura del proyecto

```
backend/
├── src/
│   ├── categorias/
│   │   ├── categorias.controller.js
│   │   ├── categorias.service.js
│   │   └── categorias.repository.js
│   ├── productos/
│   │   ├── productos.controller.js
│   │   ├── productos.service.js
│   │   ├── productos.repository.js
│   │   └── productos.masivo.js
│   ├── middlewares/
│   │   └── errorHandler.js
│   └── config/
│       ├── db.js
│       └── swagger.js
├── database/
│   └── schema.sql
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── package.json
├── server.js
└── README.md
```

---

# Decisiones técnicas

### Soft delete

Las entidades usan el campo `Activo` en lugar de eliminar registros físicamente. Esto evita romper relaciones y permite recuperación de datos.

---

### Sin ORM

Se utiliza `mssql` con queries parametrizadas en lugar de un ORM. Esto permite control total del SQL ejecutado y facilita el uso de **paginación nativa de SQL Server con `OFFSET / FETCH NEXT`**.

---

### Índices

Se crearon índices en:

```
Productos.Nombre
Productos.IdCategoria
Productos.Precio
```

Esto optimiza los filtros más utilizados.

---

### Pool de conexiones

La conexión a SQL Server se inicializa una sola vez al arrancar el servidor y se reutiliza en todas las peticiones mediante un **connection pool**.

Esto evita el costo de abrir conexiones nuevas en cada request.

---

# Apagar los contenedores

```bash
docker compose down
```

Si deseas borrar también los datos:

```bash
docker compose down -v
```
