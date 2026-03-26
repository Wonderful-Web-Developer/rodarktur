import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe, setInitialized } from './store/slices/authSlice';
import { fetchCart, mergeGuestCart, setGuestCart } from './store/slices/cartSlice';
import { fetchFavorites } from './store/slices/favoriteSlice';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Orders from './pages/Orders';
import AdminDashboard from './pages/Admin/Dashboard';
import AdminProducts from './pages/Admin/Products';
import AdminOrders from './pages/Admin/Orders';
import AdminCategories from './pages/Admin/Categories';
import AdminUsers from './pages/Admin/Users';
import AdminOrderDetail from './pages/Admin/OrderDetail';
import ProductForm from './pages/Admin/ProductForm';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import AdminUserDetail from './pages/Admin/UserDetail';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';



function AppContent() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      dispatch(fetchMe()).then((action) => {
        if (action.payload) {
          const guestItems = JSON.parse(localStorage.getItem('guestCart') || '[]');
          if (guestItems.length > 0) {
            dispatch(mergeGuestCart()).then(() => {
              dispatch(fetchFavorites());
            });
          } else {
            dispatch(fetchCart());
            dispatch(fetchFavorites());
          }
        }
      });
    } else {
      dispatch(setGuestCart());
      dispatch(setInitialized());
    }
  }, [dispatch]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/favorites" element={<PrivateRoute><Favorites /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
          <Route path="/admin/products/new" element={<AdminRoute><ProductForm /></AdminRoute>} />
          <Route path="/admin/products/:id" element={<AdminRoute><ProductForm /></AdminRoute>} />
          <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
          <Route path="/admin" element={<AdminRoute allowedRoles={['admin']}><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute allowedRoles={['admin']}><AdminUsers /></AdminRoute>} />
          <Route path="/admin/orders" element={<AdminRoute allowedRoles={['admin']}><AdminOrders /></AdminRoute>} />
          <Route path="/admin/orders/:id" element={<AdminRoute allowedRoles={['admin']}><AdminOrderDetail /></AdminRoute>} />
          <Route path="/admin/users/:id" element={<AdminRoute allowedRoles={['admin']}><AdminUserDetail /></AdminRoute>} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;