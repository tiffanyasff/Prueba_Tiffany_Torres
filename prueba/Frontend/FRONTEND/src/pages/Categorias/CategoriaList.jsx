import { useState } from 'react';
import {
  Table, Button, Space, Tag, Popconfirm,
  Typography, Tooltip, message,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useCategorias } from '../../hooks/useCategorias';
import CategoriaForm from '../../components/Categorias/CategoriaForm';

const { Title } = Typography;

/**
 * Página del Módulo de Categorías con CRUD.
 * El listado de categorías no tiene paginación ya que
 * normalmente son pocos registros.
 */
const CategoriaList = () => {
  const {
    categorias,
    loading,
    createCategoria,
    updateCategoria,
    deleteCategoria,
  } = useCategorias();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleCreate = () => {
    setEditingCategoria(null);
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingCategoria(record);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategoria(id);
    } catch (error) {
      message.error(error.message || 'Error al eliminar la categoría');
    }
  };

  const handleSubmit = async (values) => {
    setSubmitLoading(true);
    try {
      if (editingCategoria) {
        await updateCategoria(editingCategoria.idCategoria, values);
      } else {
        await createCategoria(values);
      }
      setModalOpen(false);
    } catch (error) {
      message.error(error.message || 'Error al guardar la categoría');
    } finally {
      setSubmitLoading(false);
    }
  };

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'nombre',
      key: 'nombre',
      sorter: (a, b) => a.nombre.localeCompare(b.nombre),
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion',
      key: 'descripcion',
      ellipsis: true,
      render: (desc) => desc || <span style={{ color: '#bbb' }}>Sin descripción</span>,
    },
    {
      title: 'Estado',
      dataIndex: 'activo',
      key: 'activo',
      align: 'center',
      render: (activo) =>
        activo ? <Tag color="success">Activa</Tag> : <Tag color="default">Inactiva</Tag>,
    },
    {
      title: 'Fecha Creación',
      dataIndex: 'fechaCreacion',
      key: 'fechaCreacion',
      render: (fecha) => (fecha ? dayjs(fecha).format('DD/MM/YYYY HH:mm') : '—'),
    },
    {
      title: 'Fecha Modificación',
      dataIndex: 'fechaModificacion',
      key: 'fechaModificacion',
      render: (fecha) => (fecha ? dayjs(fecha).format('DD/MM/YYYY HH:mm') : '—'),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      align: 'center',
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="Editar">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Eliminar">
            <Popconfirm
              title="¿Eliminar categoría?"
              description={`¿Estás seguro de eliminar "${record.nombre}"? Los productos asociados quedarán sin categoría.`}
              onConfirm={() => handleDelete(record.idCategoria)}
              okText="Sí, eliminar"
              cancelText="Cancelar"
              okButtonProps={{ danger: true }}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Categorías
        </Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Nueva categoría
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={categorias}
        rowKey="idCategoria"
        loading={loading}
        pagination={{ pageSize: 20, showTotal: (t) => `${t} categorías` }}
      />

      <CategoriaForm
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialValues={editingCategoria}
        loading={submitLoading}
        existingNames={categorias}
      />
    </div>
  );
};

export default CategoriaList;
