import { useEffect, useState } from 'react';
import {
  Table, Button, Space, Tag, Popconfirm,
  Typography, Tooltip, Badge, Upload, message,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  UploadOutlined, ReloadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useProductos } from '../../hooks/useProductos';
import { useCategorias } from '../../hooks/useCategorias';
import ProductoForm from '../../components/Productos/ProductoForm';
import ProductoFilters from '../../components/Productos/ProductoFilters';

const { Title, Text } = Typography;


const ProductList = () => {
  const {
    productos,
    loading,
    pagination,
    total,
    fetchProductos,
    handleTableChange,
    applyFilters,
    resetFilters,
    createProducto,
    updateProducto,
    deleteProducto,
    uploadMasivo,
  } = useProductos();

  const { categorias } = useCategorias();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchProductos();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  //  Handlers 
  const handleCreate = () => {
    setEditingProducto(null);
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingProducto(record);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteProducto(id);
    } catch (error) {
      message.error(error.message || 'Error al eliminar el producto');
    }
  };

  const handleSubmit = async (values) => {
    setSubmitLoading(true);
    try {
      if (editingProducto) {
        await updateProducto(editingProducto.idProducto, values);
      } else {
        await createProducto(values);
      }
      setModalOpen(false);
    } catch (error) {
      message.error(error.message || 'Error al guardar el producto');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpload = async (file) => {  
    try {
      await uploadMasivo(file);
    } catch (error) {
      message.error(error.message || 'Error en la carga masiva');
    }
    return false;
  };

  //  Columnas de la tabla 
  // Las columnas con `sorter: true` delegan el ordenamiento al backend.
  // Ant Design notifica el cambio vía `onChange` de la tabla → handleTableChange.
  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'nombre',
      key: 'nombre',
      sorter: true,
      ellipsis: true,
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          {record.sku && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              SKU: {record.sku}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Categoría',
      dataIndex: ['categoria', 'nombre'],
      key: 'categoria',
      render: (_, record) => (
        <Tag color="blue">
          {typeof record.categoria === 'object'
            ? record.categoria?.nombre
            : record.categoria || '—'}
        </Tag>
      ),
    },
    {
      title: 'Precio',
      dataIndex: 'precio',
      key: 'precio',
      sorter: true,
      align: 'right',
      render: (precio) =>
        precio != null
          ? `$${Number(precio).toLocaleString('es-CO', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`
          : '—',
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      align: 'center',
      render: (stock) => {
        const color = stock === 0 ? 'error' : stock < 10 ? 'warning' : 'success';
        return <Badge status={color} text={stock ?? 0} />;
      },
    },
    {
      title: 'Estado',
      dataIndex: 'activo',
      key: 'activo',
      align: 'center',
      render: (activo) =>
        activo ? (
          <Tag color="success">Activo</Tag>
        ) : (
          <Tag color="default">Inactivo</Tag>
        ),
    },
    {
      title: 'Fecha Creación',
      dataIndex: 'fechaCreacion',
      key: 'fechaCreacion',
      sorter: true,
      render: (fecha) =>
        fecha ? dayjs(fecha).format('DD/MM/YYYY HH:mm') : '—',
    },
    {
      title: 'Fecha Modificación',
      dataIndex: 'fechaModificacion',
      key: 'fechaModificacion',
      render: (fecha) =>
        fecha ? dayjs(fecha).format('DD/MM/YYYY HH:mm') : '—',
    },
    {
      title: 'Acciones',
      key: 'acciones',
      align: 'center',
      fixed: 'right',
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
              title="¿Eliminar producto?"
              description={`¿Estás seguro de eliminar "${record.nombre}"?`}
              onConfirm={() => handleDelete(record.idProducto)}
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
      {/*  Header  */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Catálogo de Productos
        </Title>

        <Space wrap>
          <Upload
            accept=".xlsx,.csv"
            showUploadList={false}
            beforeUpload={handleUpload}
          >
            <Button icon={<UploadOutlined />}>Carga masiva</Button>
          </Upload>

          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchProductos()}
            loading={loading}
          >
            Actualizar
          </Button>

          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Nuevo producto
          </Button>
        </Space>
      </div>

      {/*  Filtros  */}
      <ProductoFilters
        onFilter={applyFilters}
        onReset={resetFilters}
        categorias={categorias}
        loading={loading}
      />

      {/*  Tabla  */}
   
      <Table
        columns={columns}
        dataSource={productos}
        rowKey="idProducto"
        loading={loading}
        scroll={{ x: 1200 }}
        onChange={handleTableChange}
        pagination={{
          current: pagination.page,
          pageSize: pagination.pageSize,
          total: total,                   
          showSizeChanger: true,
          showTotal: (tot, range) =>
            `${range[0]}-${range[1]} de ${tot} productos`,
          pageSizeOptions: ['10', '20', '50', '100'],
        }}
      />

      <ProductoForm
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialValues={editingProducto}
        loading={submitLoading}
        categorias={categorias}
      />
    </div>
  );
};

export default ProductList;
