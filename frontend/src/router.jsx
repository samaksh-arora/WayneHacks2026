import { createBrowserRouter, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Preferences from "./pages/auth/Preferences";
import ProtectedRoute from "./components/shared/ProtectedRoute";

import CustomerLayout from "./layouts/CustomerLayout";
import CustomerDashboard from "./pages/customer/Dashboard";
import SchedulePickup from "./pages/customer/SchedulePickup";
import OrderStatus from "./pages/customer/OrderStatus";
import OrderHistory from "./pages/customer/OrderHistory";
import CustomerReviews from "./pages/customer/Reviews";
import ReviewDriver from "./pages/customer/ReviewDriver";

import DriverLayout from "./layouts/DriverLayout";
import DriverDashboard from "./pages/driver/Dashboard";
import OrderQueue from "./pages/driver/OrderQueue";
import DriverOrderDetail from "./pages/driver/OrderDetail";
import DriverReviews from "./pages/driver/Reviews";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import AdminUsers from "./pages/admin/Users";

import PartnerLayout from "./layouts/PartnerLayout";
import PartnerToday from "./pages/partner/Today";
import PartnerBoard from "./pages/partner/Board";
import PartnerMachines from "./pages/partner/Machines";

export const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/preferences", element: <Preferences /> },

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
          { path: "orders", element: <Navigate to="/customer/history" replace /> },
          { path: "reviews", element: <CustomerReviews /> },
          { path: "review/:orderId", element: <ReviewDriver /> },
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
          { path: "reviews", element: <DriverReviews /> },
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
          { path: "users", element: <AdminUsers /> },
        ],
      },
    ],
  },

  // Laundromat partner dashboard: PROTOTYPE. There is no "partner" role in the
  // database yet (adding one is a schema change), so for now it reuses the admin
  // role's read access. It writes nothing to the database.
  {
    path: "/partner",
    element: <ProtectedRoute allowedRoles={["admin"]} />,
    children: [
      {
        element: <PartnerLayout />,
        children: [
          { index: true, element: <PartnerToday /> },
          { path: "board", element: <PartnerBoard /> },
          { path: "machines", element: <PartnerMachines /> },
        ],
      },
    ],
  },

  { path: "*", element: <Login /> },
]);
