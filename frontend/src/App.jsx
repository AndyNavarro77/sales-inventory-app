import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/common/Toast'
import PrivateRoute from './components/common/PrivateRoute'
import Navbar from './components/common/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Sales from './pages/Sales'
import Categories from './pages/Categories'
import Analytics from './pages/Analytics'
import Profile from './pages/Profile'

function Layout({ children }) {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Rutas protegidas */}
            <Route path="/dashboard" element={
              <PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>
            } />
            <Route path="/products" element={
              <PrivateRoute><Layout><Products /></Layout></PrivateRoute>
            } />
            <Route path="/sales" element={
              <PrivateRoute><Layout><Sales /></Layout></PrivateRoute>
            } />
            <Route path="/categories" element={
              <PrivateRoute requireAdmin><Layout><Categories /></Layout></PrivateRoute>
            } />
            <Route path="/analytics" element={
              <PrivateRoute><Layout><Analytics /></Layout></PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute><Layout><Profile /></Layout></PrivateRoute>
            } />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App