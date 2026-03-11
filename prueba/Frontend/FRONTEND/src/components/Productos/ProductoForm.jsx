import { useEffect } from 'react';
import {
  Modal, Form, Input, InputNumber,
  Select, Switch, Typography, Row, Col,
} from 'antd';

const { TextArea } = Input;
const { Text } = Typography;
const { Option } = Select;

/**
 * Formulario de Producto para Crear y Editar.
 * Validaciones:
 *  - Nombre: obligatorio
 *  - Precio: obligatorio y > 0
 *  - Categoría: obligatoria
 */
const ProductoForm = ({
  open,
  onCancel,
  onSubmit,
  initialValues = null,
  loading = false,
  categorias = [],
}) => {
  const [form] = Form.useForm();
  const isEditing = !!initialValues;

  useEffect(() => {
    if (open) {
      if (initialValues) {
        form.setFieldsValue({
          ...initialValues,
          idCategoria: initialValues.idCategoria ?? initialValues.categoria?.idCategoria,
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, initialValues, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await onSubmit(values);
      form.resetFields();
    } catch {
      // Ant Design muestra los errores inline
    }
  };

  return (
    <Modal
      title={
        <Text strong style={{ fontSize: 16 }}>
          {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
        </Text>
      }
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText={isEditing ? 'Guardar cambios' : 'Crear producto'}
      cancelText="Cancelar"
      confirmLoading={loading}
      destroyOnClose
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ activo: true, stock: 0 }}
        style={{ marginTop: 16 }}
      >
        <Row gutter={16}>
          <Col span={16}>
            <Form.Item
              name="nombre"
              label="Nombre del producto"
              rules={[
                { required: true, message: 'El nombre es obligatorio' },
                { max: 200, message: 'El nombre no puede exceder 200 caracteres' },
              ]}
            >
              <Input placeholder="Ej: Laptop Dell XPS 15..." />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="sku"
              label="SKU"
              rules={[{ max: 50, message: 'El SKU no puede exceder 50 caracteres' }]}
            >
              <Input placeholder="Ej: LAP-001" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="idCategoria"
          label="Categoría"
          rules={[{ required: true, message: 'La categoría es obligatoria' }]}
        >
          <Select
            placeholder="Selecciona una categoría"
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              option.children.toLowerCase().includes(input.toLowerCase())
            }
          >
            {categorias.map((cat) => (
              <Option key={cat.idCategoria} value={cat.idCategoria}>
                {cat.nombre}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="precio"
              label="Precio"
              rules={[
                { required: true, message: 'El precio es obligatorio' },
                {
                  type: 'number',
                  min: 0.01,
                  message: 'El precio debe ser mayor a 0',
                },
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0.01}
                precision={2}
                prefix="$"
                placeholder="0.00"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="stock"
              label="Stock"
              rules={[
                {
                  type: 'number',
                  min: 0,
                  message: 'El stock no puede ser negativo',
                },
              ]}
            >
              <InputNumber style={{ width: '100%' }} min={0} placeholder="0" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="descripcion"
          label="Descripción"
          rules={[{ max: 1000, message: 'La descripción no puede exceder 1000 caracteres' }]}
        >
          <TextArea
            rows={3}
            placeholder="Descripción del producto (opcional)"
            showCount
            maxLength={1000}
          />
        </Form.Item>

        <Form.Item name="activo" label="Estado" valuePropName="checked">
          <Switch checkedChildren="Activo" unCheckedChildren="Inactivo" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ProductoForm;
