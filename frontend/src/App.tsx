import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Dashboard from "./pages/panel/Dashboard";
import Users from "./pages/panel/users/Users";
import Roles from "./pages/panel/roles/Roles";

import PrivateRoute from "./routes/PrivateRoute";
import PermissionRoute from "./routes/PermissionRoute";

import NotFound from "./pages/errors/NotFound";
import Forbidden from "./pages/errors/Forbidden";
import Unauthorized from "./pages/errors/Unauthorized";

import Products from "./pages/panel/products/Products";
import Clients from "./pages/panel/clients/Clients";
import Quotes from "./pages/panel/quotes/Quotes";
import Settings from "./pages/panel/settings/Settings";
import AuthRealtime from "./realtime/AuthRealtime";
import Reports from "./pages/panel/reports/Reports";

import { Toaster } from "sonner";

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthRealtime />

        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/401" element={<Unauthorized />} />
          <Route path="/403" element={<Forbidden />} />

          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/users"
            element={
              <PrivateRoute>
                <PermissionRoute permission="view_user">
                  <Users />
                </PermissionRoute>
              </PrivateRoute>
            }
          />

          <Route
            path="/products"
            element={
              <PrivateRoute>
                <PermissionRoute permission="view_item">
                  <Products />
                </PermissionRoute>
              </PrivateRoute>
            }
          />

          <Route
            path="/clients"
            element={
              <PrivateRoute>
                <PermissionRoute permission="view_client">
                  <Clients />
                </PermissionRoute>
              </PrivateRoute>
            }
          />

          <Route
            path="/roles"
            element={
              <PrivateRoute>
                <PermissionRoute permission="view_role">
                  <Roles />
                </PermissionRoute>
              </PrivateRoute>
            }
          />

          <Route
            path="/quotes"
            element={
              <PrivateRoute>
                <PermissionRoute permission="view_quote">
                  <Quotes />
                </PermissionRoute>
              </PrivateRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <PrivateRoute>
                <Reports />
              </PrivateRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <PermissionRoute permission="view_config">
                  <Settings />
                </PermissionRoute>
              </PrivateRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>

      <Toaster richColors position="top-right" />
    </>
  );
}

export default App;