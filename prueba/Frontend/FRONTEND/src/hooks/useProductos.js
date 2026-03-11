import { useState, useCallback } from 'react';
import { message } from 'antd';
import { productosApi } from '../services/api';

const DEFAULT_PAGINATION = {
  page: 1,
  pageSize: 10,
};

const DEFAULT_FILTERS = {
  search: '',
  idCategoria: undefined,
  precioMin: undefined,
  precioMax: undefined,
  activo: undefined,
};

const DEFAULT_SORT = {
  sortBy: 'fechaCreacion',
  sortDir: 'desc',
};

/**
 * Hook para manejar el estado de Productos con paginación, filtros
 * y ordenamiento delegados al BACKEND.
 */
export const useProductos = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState(DEFAULT_SORT);

  /**
   * Carga productos desde el backend enviando los parámetros
   * de paginación, filtros y ordenamiento. mo trae todo y pagina en UI.
   */
  const fetchProductos = useCallback(async (overrides = {}) => {
    setLoading(true);

    const params = {
      ...pagination,
      ...filters,
      ...sort,
      ...overrides,
    };

    try {
      const response = await productosApi.getAll(params);
      setProductos(response.items || []);
      setTotal(response.total || 0);
      setPagination((prev) => ({
        ...prev,
        page: response.page ?? prev.page,
        pageSize: response.pageSize ?? prev.pageSize,
      }));
    } catch (error) {
      message.error(error.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [pagination, filters, sort]);

  /**
   * Maneja cambios de página y tamaño desde el componente Table de Ant Design.
   * Ant Design envía (page, pageSize) desde su onChange de Pagination.
   */
  const handleTableChange = useCallback((antPagination, _tableFilters, sorter) => {
    const newPagination = {
      page: antPagination.current,
      pageSize: antPagination.pageSize,
    };

    const newSort = sorter?.field
      ? {
          sortBy: sorter.field,
          sortDir: sorter.order === 'ascend' ? 'asc' : 'desc',
        }
      : sort;

    setPagination(newPagination);
    setSort(newSort);

    fetchProductos({ ...newPagination, ...newSort, ...filters });
  }, [filters, sort, fetchProductos]);

  /**
   * Aplica filtros desde el formulario de búsqueda.
   * Resetea la paginación a página 1 para que los resultados sean correctos.
   */
  const applyFilters = useCallback((newFilters) => {
    const resetPage = { ...DEFAULT_PAGINATION };
    setFilters(newFilters);
    setPagination(resetPage);
    fetchProductos({ ...resetPage, ...sort, ...newFilters });
  }, [sort, fetchProductos]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPagination(DEFAULT_PAGINATION);
    fetchProductos({ ...DEFAULT_PAGINATION, ...sort, ...DEFAULT_FILTERS });
  }, [sort, fetchProductos]);

  const createProducto = useCallback(async (values) => {
    const data = await productosApi.create(values);
    message.success('Producto creado exitosamente');
    fetchProductos();
    return data;
  }, [fetchProductos]);

  const updateProducto = useCallback(async (id, values) => {
    const data = await productosApi.update(id, values);
    message.success('Producto actualizado exitosamente');
    fetchProductos();
    return data;
  }, [fetchProductos]);

  const deleteProducto = useCallback(async (id) => {
    await productosApi.remove(id);
    message.success('Producto eliminado exitosamente');
    fetchProductos();
  }, [fetchProductos]);

  const uploadMasivo = useCallback(async (file) => {
    const data = await productosApi.uploadMasivo(file);
    message.success(`Carga masiva completada exitosamente`);
    fetchProductos();
    return data;
  }, [fetchProductos]);

  return {
    productos,
    loading,
    pagination,
    total,
    filters,
    sort,
    fetchProductos,
    handleTableChange,
    applyFilters,
    resetFilters,
    createProducto,
    updateProducto,
    deleteProducto,
    uploadMasivo,
  };
};
