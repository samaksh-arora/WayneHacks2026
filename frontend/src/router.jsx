import { createBrowserRouter } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ProtectedRoute from "./components/shared/ProtectedRoute";

import CustomerLayout from "./layouts/CustomerLayout";
import CustomerDashboard from "./pages/customer/Dashboard";
import SchedulePickup from "./pages/customer/SchedulePickup";
import OrderStatus from "./pages/customer/OrderStatus";
import OrderHistory from "./pages/customer/OrderHistory";

import DriverLayout from "./layouts/DriverLayout";
import DriverDashboard from "./pages/driver/Dashboard";
import OrderQueue from "./pages/driver/OrderQueue";
import DriverOrderDetail from "./pages/driver/OrderDetail";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import Revenue from "./pages/admin/Revenue";
import AdminUsers from "./pages/admin/Users";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },

  {
    path: "/customer",
    element: <ProtectedRoute allowedRoles={["customer"]} />,
    children: [
      {
        element: <CustomerLayout />,
        children: [
          { index: true, element: <CustomerDashboard /> },
          { path: "schedule", element: <SchedulePickup /> },
          { path: "order/:orderId", element: <OrderStatus /> },
          { path: "history", element: <OrderHistory /> },
        ],
      },
    ],
  },

  {
    path: "/driver",
    element: <ProtectedRoute allowedRoles={["driver"]} />,
    children: [
      {
        element: <DriverLayout />,
        children: [
          { index: true, element: <DriverDashboard /> },
          { path: "queue", element: <OrderQueue /> },
          { path: "order/:orderId", element: <DriverOrderDetail /> },
        ],
      },
    ],
  },

  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={["admin"]} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: "orders", element: <AdminOrders /> },
          { path: "revenue", element: <Revenue /> },
          { path: "users", element: <AdminUsers /> },
        ],
      },
    ],
  },

  { path: "*", element: <Login /> },
]);
