# Catálogo de Productos — Frontend

Aplicación web construida con **React + Ant Design + Vite** para administrar categorías y productos.

## Requisitos

Node.js 18.x
npm 9.x

## Estructura de carpetas

```
src/
├── services/
│   └── api.js                  → Axios instance + todos los endpoints
├── hooks/
│   ├── useCategorias.js        → CRUD y estado de categorías
│   └── useProductos.js         → Paginación server-side, filtros y CRUD
├── components/
│   ├── Categorias/
│   │   └── CategoriaForm.jsx   → Modal crear/editar categoría
│   └── Productos/
│       ├── ProductoForm.jsx    → Modal crear/editar producto
│       └── ProductoFilters.jsx → Barra de filtros del listado
├── pages/
│   ├── Categorias/
│   │   └── CategoriaList.jsx   → Página CRUD de categorías
│   └── Productos/
│       └── ProductList.jsx     → Página principal con tabla paginada
├── App.jsx                     → Layout con Sider y navegación
└── main.jsx                    → Entry point con ConfigProvider
```

## Cómo correr el frontend

```bash
# Instalar dependencias
npm install

# Modo desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

La aplicación queda disponible en `http://localhost:5173`.

> El backend debe estar corriendo antes de iniciar el frontend.

## Funcionalidades

### Módulo de Categorías

- Listar todas las categorías
- Crear categoría con validación de nombre obligatorio y único
- Editar categoría
- Eliminar categoría con confirmación

### Módulo de Productos

- Listado con tabla Ant Design — paginación, filtros y ordenamiento delegados al backend
- Crear producto con validación de nombre obligatorio, precio > 0 y categoría obligatoria
- Editar producto
- Eliminar producto con confirmación
- Carga masiva desde archivo `.xlsx` o `.csv`

### Filtros disponibles en el listado de productos

| Filtro        | Tipo                          |
| ------------- | ----------------------------- |
| Nombre        | Búsqueda por texto (contains) |
| Categoría     | Selector                      |
| Precio mínimo | Numérico                      |
| Precio máximo | Numérico                      |
| Estado        | Activo / Inactivo             |

### Columnas de la tabla de productos

`Nombre` · `SKU` · `Categoría` · `Precio` · `Stock` · `Estado` · `Fecha Creación` · `Fecha Modificación` · `Acciones`

### Formato de respuesta esperado del backend

**Listado paginado:**

```json
{
  "success": true,
  "data": {
    "items": [...],
    "total": 150,
    "page": 1,
    "pageSize": 10
  }
}
```

**Operaciones simples:**

```json
{
  "success": true,
  "message": "Operación exitosa",
  "data": { ... }
}
```

**Error:**

```json
{
  "success": false,
  "message": "Descripción del error"
}
```

---

## Stack tecnológico

| Librería   | Versión | Uso                     |
| ---------- | ------- | ----------------------- |
| React      | 18      | Framework UI            |
| Ant Design | 5       | Componentes de interfaz |
| Axios      | 1.7     | Cliente HTTP            |
| Day.js     | 1.11    | Formato de fechas       |
| Vite       | 5       | Bundler y dev server    |

---

## Decisiones técnicas

**Paginación server-side estricta** — La tabla nunca carga todos los registros. Envía `page`, `pageSize`, `sortBy` y `sortDir` al backend en cada cambio. El `total` que muestra Ant Design viene del servidor, no del array local.

**Custom hooks por módulo** — `useCategorias` y `useProductos` centralizan todo el estado y las operaciones. Los componentes solo renderizan y llaman funciones del hook, sin lógica de negocio directa.

**Limpieza automática de query params** — `api.js` filtra los valores `undefined`, `null` y `''` antes de armar la URL, evitando parámetros sucios como `?activo=undefined`.

**Validación de nombre único en Categorías** — Se valida en frontend contra la lista cargada para feedback inmediato. El backend refuerza la unicidad con un `UNIQUE constraint` a nivel de base de datos.

**Estado local con hooks** — Se optó por `useState` dentro de custom hooks en lugar de Redux Toolkit, ya que la complejidad del estado no justifica una store global. Si el proyecto crece y se necesita compartir estado entre módulos no relacionados, la migración a Redux Toolkit es directa.
