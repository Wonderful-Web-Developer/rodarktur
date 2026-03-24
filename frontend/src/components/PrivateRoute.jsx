import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PrivateRoute = ({ children }) => {
  const { user, isInitialized, isLoading } = useSelector((state) => state.auth);
  if (!isInitialized || isLoading) {
    return <div className="text-center py-8">Загрузка...</div>;
  }
  return user ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;