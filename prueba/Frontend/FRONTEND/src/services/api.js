import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

//  Request Interceptor 
apiClient.interceptors.request.use(
  (config) => {
    // Attach auth token if exists
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

//  Response Interceptor 
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Error inesperado en el servidor';

    const normalizedError = {
      message,
      status: error.response?.status,
      data: error.response?.data,
    };

    return Promise.reject(normalizedError);
  }
);

//  Categorías API 
export const categoriasApi = {
  /**
   * GET /api/categorias
   * Retorna lista completa de categorías (para selects y listado)
   */
  getAll: () => apiClient.get('/api/categorias'),

  /**
   * GET /api/categorias/:id
   */
  getById: (id) => apiClient.get(`/api/categorias/${id}`),

  /**
   * POST /api/categorias
   * Body: { nombre, descripcion, activo }
   */
  create: (data) => apiClient.post('/api/categorias', data),

  /**
   * PUT /api/categorias/:id
   * Body: { nombre, descripcion, activo }
   */
  update: (id, data) => apiClient.put(`/api/categorias/${id}`, data),

  /**
   * DELETE /api/categorias/:id
   */
  remove: (id) => apiClient.delete(`/api/categorias/${id}`),
};

//  Productos API 
export const productosApi = {
  /**
   * GET /api/productos
   * Query params soportados:
   *   - page       {number}  Página actual (default: 1)
   *   - pageSize   {number}  Registros por página (default: 10)
   *   - search     {string}  Búsqueda por nombre (contains)
   *   - idCategoria {number} Filtro por categoría
   *   - precioMin  {number}  Precio mínimo
   *   - precioMax  {number}  Precio máximo
   *   - activo     {boolean} Filtro por estado activo/inactivo
   *   - sortBy     {string}  Campo de ordenamiento (nombre|precio|fechaCreacion)
   *   - sortDir    {string}  Dirección (asc|desc)
   *
   * Respuesta esperada: { items, total, page, pageSize }
   */
  getAll: (params = {}) => {
    // Limpiar params undefined/null/empty para no contaminar la query string
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ''
      )
    );
    return apiClient.get('/api/productos', { params: cleanParams });
  },

  /**
   * GET /api/productos/:id
   */
  getById: (id) => apiClient.get(`/api/productos/${id}`),

  /**
   * POST /api/productos
   * Body: { nombre, descripcion, sku, precio, stock, idCategoria, activo }
   */
  create: (data) => apiClient.post('/api/productos', data),

  /**
   * PUT /api/productos/:id
   */
  update: (id, data) => apiClient.put(`/api/productos/${id}`, data),

  /**
   * DELETE /api/productos/:id
   */
  remove: (id) => apiClient.delete(`/api/productos/${id}`),

  /**
   * POST /api/productosMasivo
   * Body: FormData con campo 'file' (xlsx o csv)
   */
  uploadMasivo: (file) => {
    const formData = new FormData();
    formData.append('archivo', file);
    return apiClient.post('/api/productosMasivo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default apiClient;
