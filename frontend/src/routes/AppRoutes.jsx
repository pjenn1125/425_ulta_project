
import { Route, Routes } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import AdminPage from "../pages/AdminPage.jsx";
import HomePage from "../pages/HomePage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";
import InventoryCreatePage from "../pages/inventory/InventoryCreatePage.jsx";
import InventoryPage from "../pages/inventory/InventoryPage.jsx";
import OrderDetailPage from "../pages/orders/OrderDetailPage.jsx";
import OrdersPage from "../pages/orders/OrdersPage.jsx";
import InventoryPage from "../pages/inventory/InventoryPage.jsx";
import AddInventoryPage from "../pages/inventory/AddInventoryPage.jsx";
import ProductsPage from "../pages/products/ProductsPage.jsx";
import UnauthorizedPage from "../pages/auth/UnauthorizedPage.jsx";
import AuthRoutes from "./AuthRoutes.jsx";
import PrivateRoute from "./PrivateRoute.jsx";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />

        {AuthRoutes}

        <Route path="unauthorized" element={<UnauthorizedPage />} />

        <Route element={<PrivateRoute />}>
          <Route path="products" element={<ProductsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:orderId" element={<OrderDetailPage />} />
          <Route path="inventory" element={<InventoryPage />} />

          <Route element={<PrivateRoute allowedRoles={[1]} />}>
            <Route path="admin" element={<AdminPage />} />
            <Route path="inventory/new" element={<AddInventoryPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
