import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminRoute = ({ children, allowedRoles = ['admin', 'manager'] }) => {
  const { user, isInitialized, isLoading } = useSelector((state) => state.auth);
  if (!isInitialized || isLoading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

export default AdminRoute;