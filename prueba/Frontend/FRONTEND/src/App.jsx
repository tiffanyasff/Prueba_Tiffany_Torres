import { useState } from 'react';
import { Layout, Menu, Typography, theme } from 'antd';
import {
  AppstoreOutlined,
  ShoppingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import CategoriaList from './pages/Categorias/CategoriaList';
import ProductList from './pages/Productos/ProductList';
import { Button } from "antd";


const { Header, Sider, Content } = Layout;
const { Title } = Typography;

const MENU_ITEMS = [
  {
    key: 'categorias',
    icon: <AppstoreOutlined />,
    label: 'Categorías',
  },
  {
    key: 'productos',
    icon: <ShoppingOutlined />,
    label: 'Productos',
  },
];

const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState('productos');
  const { token } = theme.useToken();

  const renderPage = () => {
    switch (currentPage) {
      case 'categorias':
        return <CategoriaList />;
      case 'productos':
      default:
        return <ProductList />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{ background: token.colorBgContainer, borderRight: `1px solid ${token.colorBorderSecondary}` }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            paddingLeft: collapsed ? 0 : 24,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <ShoppingOutlined style={{ fontSize: 22, color: token.colorPrimary }} />
          {!collapsed && (
            <Title level={5} style={{ margin: '0 0 0 10px', whiteSpace: 'nowrap' }}>
              Catálogo
            </Title>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[currentPage]}
          items={MENU_ITEMS}
          onClick={({ key }) => setCurrentPage(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            padding: '0 16px',
            background: token.colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          />
        </Header>

        <Content
          style={{
            background: token.colorBgLayout,
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          {renderPage()}
        </Content>
      </Layout>
    </Layout>
  );
};

export default App;
