import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Account from './pages/Myaccount'
import Login from './pages/Login'
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./route/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/profile" element={<Account />} />
          </Route>

          {/* Public Route: Login */}
          <Route
            path="/login"
            element={
              <LoginWrapper />
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

function LoginWrapper() {
  const { user } = useAuth(); 
  if (user) {
    return <Navigate to="/" replace />;
  }
  return <Login />;
}

export default App;
