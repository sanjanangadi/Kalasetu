import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import NotFound from './pages/NotFound';
import Browse from './pages/Browse';
import Product from './pages/Product';
import Artisan from './pages/Artisan';
import Saved from './pages/Saved';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import RequireRole from './components/RequireRole';

export default function App() {
  const location = useLocation();
  return (
    <AuthProvider>
      <ToastProvider>
        <Navbar />
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/artisan/:id" element={<Artisan />} />
            <Route path="/saved" element={<RequireRole roles={['customer']}><Saved /></RequireRole>} />
            <Route path="/dashboard" element={<RequireRole roles={['artisan']}><Dashboard /></RequireRole>} />
            <Route path="/admin" element={<RequireRole roles={['admin']}><Admin /></RequireRole>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
        <Footer />
      </ToastProvider>
    </AuthProvider>
  );
}
