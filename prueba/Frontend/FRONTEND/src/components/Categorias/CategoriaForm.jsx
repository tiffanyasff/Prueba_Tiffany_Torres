import { useEffect } from 'react';
import { Modal, Form, Input, Switch, Typography } from 'antd';

const { TextArea } = Input;
const { Text } = Typography;


 // Formulario de Categoría reutilizable para Crear y Editar.
 
const CategoriaForm = ({
  open,
  onCancel,
  onSubmit,
  initialValues = null,
  loading = false,
  existingNames = [],
}) => {
  const [form] = Form.useForm();
  const isEditing = !!initialValues;

  useEffect(() => {
    if (open) {
      if (initialValues) {
        form.setFieldsValue(initialValues);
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
      // Ant Design ya muestra los errores inline en el formulario
    }
  };

  const validateNombreUnico = (_, value) => {
    if (!value) return Promise.resolve();

    const nombreNormalizado = value.trim().toLowerCase();
    const editingId = initialValues?.idCategoria;

    const isDuplicate = existingNames.some((cat) => {
      if (editingId && cat.idCategoria === editingId) return false;
      return cat.nombre.trim().toLowerCase() === nombreNormalizado;
    });

    if (isDuplicate) {
      return Promise.reject(new Error('Ya existe una categoría con este nombre'));
    }
    return Promise.resolve();
  };

  return (
    <Modal
      title={
        <Text strong style={{ fontSize: 16 }}>
          {isEditing ? 'Editar Categoría' : 'Nueva Categoría'}
        </Text>
      }
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText={isEditing ? 'Guardar cambios' : 'Crear categoría'}
      cancelText="Cancelar"
      confirmLoading={loading}
      destroyOnClose
      width={480}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ activo: true }}
        style={{ marginTop: 16 }}
      >
        <Form.Item
          name="nombre"
          label="Nombre"
          rules={[
            { required: true, message: 'El nombre es obligatorio' },
            { max: 100, message: 'El nombre no puede exceder 100 caracteres' },
            { validator: validateNombreUnico },
          ]}
        >
          <Input placeholder="Ej: Electrónica, Ropa, Alimentos..." />
        </Form.Item>

        <Form.Item
          name="descripcion"
          label="Descripción"
          rules={[{ max: 500, message: 'La descripción no puede exceder 500 caracteres' }]}
        >
          <TextArea
            rows={3}
            placeholder="Descripción opcional de la categoría"
            showCount
            maxLength={500}
          />
        </Form.Item>

        <Form.Item name="activo" label="Estado" valuePropName="checked">
          <Switch checkedChildren="Activo" unCheckedChildren="Inactivo" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CategoriaForm;
