import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { selectIsAuth, selectIsLoading, selectUser } from '../redux/slices/authSlice';

const PrivateRouter = ({ children }) => {
  const isAuth = useSelector(selectIsAuth);
  const isLoading = useSelector(selectIsLoading);
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const location = useLocation();
  const [redirectDelay, setRedirectDelay] = useState(false);

  useEffect(() => {
    if (!isAuth && !isLoading) {
      // Добавляем небольшую задержку для лучшего UX
      setRedirectDelay(true);
      const timer = setTimeout(() => {
        navigate("/login", { 
          state: { from: location.pathname },
          replace: true 
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isAuth, isLoading, navigate, location.pathname]);

  // Показываем загрузку если идет процесс аутентификации
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="loading loading-spinner loading-lg text-primary mb-4"></div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Authenticating</h3>
          <p className="text-gray-500">Please wait while we verify your credentials...</p>
        </div>
      </div>
    );
  }

  // Показываем загрузку при редиректе
  if (!isAuth && redirectDelay) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-100">
        <div className="text-center">
          <div className="loading loading-spinner loading-lg text-warning mb-4"></div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Access Denied</h3>
          <p className="text-gray-500">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  // Если пользователь аутентифицирован, показываем контент
  if (isAuth && user) {
    return <>{children}</>;
  }

  // Fallback состояние
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="loading loading-spinner loading-lg text-primary"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    </div>
  );
};

export default PrivateRouter;