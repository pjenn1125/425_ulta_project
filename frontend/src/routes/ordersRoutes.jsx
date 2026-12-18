import { Route } from "react-router-dom";
import OrderDetailPage from "../pages/orders/OrderDetailPage.jsx";
import OrdersPage from "../pages/orders/OrdersPage.jsx";
import PrivateRoute from "./PrivateRoute.jsx";

export const ordersRoute = (
  <Route element={<PrivateRoute allowedRoles={[1, 2, 3]} />}>
    <Route path="orders">
      <Route index element={<OrdersPage />} />
      <Route path=":orderId" element={<OrderDetailPage />} />
    </Route>
  </Route>
);
