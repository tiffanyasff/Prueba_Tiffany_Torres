import { Form, Input, Select, InputNumber, Button, Row, Col, Space } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';

const { Option } = Select;

/**
 * Barra de filtros para el listado de productos.
 * Todos los filtros se envían al backend, no se filtra en el frontend.
 */
const ProductoFilters = ({ onFilter, onReset, categorias = [], loading = false }) => {
  const [form] = Form.useForm();

  const handleFilter = async () => {
    const values = await form.validateFields();
    onFilter({
      search: values.search || undefined,
      idCategoria: values.idCategoria || undefined,
      precioMin: values.precioMin || undefined,
      precioMax: values.precioMax || undefined,
      activo: values.activo !== undefined ? values.activo : undefined,
    });
  };

  const handleReset = () => {
    form.resetFields();
    onReset();
  };

  return (
    <Form form={form} layout="inline" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
      <Row gutter={[12, 12]} style={{ width: '100%' }}>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="search" style={{ margin: 0 }}>
            <Input
              placeholder="Buscar por nombre..."
              prefix={<SearchOutlined />}
              allowClear
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} md={5}>
          <Form.Item name="idCategoria" style={{ margin: 0 }}>
            <Select placeholder="Categoría" allowClear style={{ width: '100%' }}>
              {categorias.map((cat) => (
                <Option key={cat.idCategoria} value={cat.idCategoria}>
                  {cat.nombre}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Form.Item name="precioMin" style={{ margin: 0 }}>
            <InputNumber
              placeholder="Precio min"
              min={0}
              style={{ width: '100%' }}
              prefix="$"
            />
          </Form.Item>
        </Col>

        <Col xs={12} sm={6} md={3}>
          <Form.Item name="precioMax" style={{ margin: 0 }}>
            <InputNumber
              placeholder="Precio max"
              min={0}
              style={{ width: '100%' }}
              prefix="$"
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} md={3}>
          <Form.Item name="activo" style={{ margin: 0 }}>
            <Select placeholder="Estado" allowClear style={{ width: '100%' }}>
              <Option value={true}>Activo</Option>
              <Option value={false}>Inactivo</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} md={4}>
          <Space>
            <Button
              type="primary"
              icon={<SearchOutlined />}
              onClick={handleFilter}
              loading={loading}
            >
              Filtrar
            </Button>
            <Button icon={<ClearOutlined />} onClick={handleReset}>
              Limpiar
            </Button>
          </Space>
        </Col>
      </Row>
    </Form>
  );
};

export default ProductoFilters;
