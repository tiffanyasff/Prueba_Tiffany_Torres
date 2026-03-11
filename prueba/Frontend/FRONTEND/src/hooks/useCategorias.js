import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { categoriasApi } from '../services/api';

/**
 * Hook para manejar el estado y operaciones de Categorías.
 * Centraliza loading, error, y operaciones CRUD.
 */
export const useCategorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCategorias = useCallback(async () => {
    setLoading(true);
    try {
      const data = await categoriasApi.getAll();
      setCategorias(data);
    } catch (error) {
      message.error(error.message || 'Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategoria = useCallback(async (values) => {
    const data = await categoriasApi.create(values);
    message.success('Categoría creada exitosamente');
    await fetchCategorias();
    return data;
  }, [fetchCategorias]);

  const updateCategoria = useCallback(async (id, values) => {
    const data = await categoriasApi.update(id, values);
    message.success('Categoría actualizada exitosamente');
    await fetchCategorias();
    return data;
  }, [fetchCategorias]);

  const deleteCategoria = useCallback(async (id) => {
    await categoriasApi.remove(id);
    message.success('Categoría eliminada exitosamente');
    await fetchCategorias();
  }, [fetchCategorias]);

  useEffect(() => {
    fetchCategorias();
  }, [fetchCategorias]);

  return {
    categorias,
    loading,
    fetchCategorias,
    createCategoria,
    updateCategoria,
    deleteCategoria,
  };
};
