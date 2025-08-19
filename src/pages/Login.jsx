import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  loginStart, 
  loginSuccess, 
  loginFailure, 
  telegramLoginSuccess,
  clearError,
  selectIsLoading,
  selectError 
} from '../redux/slices/authSlice';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const isLoading = useSelector(selectIsLoading);
  const reduxError = useSelector(selectError);

  // Redirect path после успешного логина
  const from = location.state?.from || '/';

  // Telegram widget'ni dinamik yuklash
  useEffect(() => {
    // Очистка ошибок при монтировании компонента
    dispatch(clearError());
    
    // Agar Telegram script allaqachon mavjud bo'lsa, qayta yuklamaymiz
    if (window.Telegram && window.Telegram.Login) {
      return;
    }

    // Avvalgi script'larni tozalash
    const existingScripts = document.querySelectorAll('script[src*="telegram-widget"]');
    existingScripts.forEach(script => script.remove());

    // Yangi Telegram script'ni yuklash
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', 'sign_up_with_telegram_bot');
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', 'write');
    
    // Telegram widget'ni to'g'ri joyga qo'yish
    const widgetContainer = document.getElementById('telegram-login-widget');
    if (widgetContainer) {
      widgetContainer.appendChild(script);
    } else {
      document.head.appendChild(script);
    }
    
    // Script yuklanganda callback
    script.onload = () => {
      console.log('Telegram widget loaded successfully');
    };

    script.onerror = () => {
      console.error('Failed to load Telegram widget');
      setErrors({ telegram: 'Failed to load Telegram widget' });
    };

    // Global callback function'ni o'rnatish
    window.onTelegramAuth = async (user) => {
      console.log('Telegram user data received:', user);
      await handleTelegramAuthSuccess(user);
    };

    // Cleanup function
    return () => {
      const scripts = document.querySelectorAll('script[src*="telegram-widget"]');
      scripts.forEach(script => script.remove());
      
      if (window.onTelegramAuth) {
        delete window.onTelegramAuth;
      }
    };
  }, [dispatch]);

  // Обработка изменений в форме
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Очистка ошибок при вводе
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Очистка Redux ошибок
    if (reduxError) {
      dispatch(clearError());
    }
  };

  // Обычная аутентификация (email/password)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Базовая валидация
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    }
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(loginStart());
    
    try {
      const response = await fetch('http://localhost:8000/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        dispatch(loginSuccess({
          user: data.user,
          token: data.token,
          loginMethod: 'email'
        }));
        
        // Redirect to intended page
        navigate(from, { replace: true });
      } else {
        dispatch(loginFailure(data.message || 'Login failed'));
      }
    } catch (error) {
      console.error('Login error:', error);
      dispatch(loginFailure('Network error. Please try again.'));
    }
  };

  // Telegram auth muvaffaqiyatli bo'lganda
  const handleTelegramAuthSuccess = async (telegramUser) => {
    dispatch(loginStart());
    
    try {
      console.log('Sending Telegram data to backend:', telegramUser);
      
      const response = await fetch('http://localhost:8000/api/v1/auth/telegram-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telegramData: telegramUser
        }),
      });

      const data = await response.json();
      console.log('Backend response:', data);

      if (response.ok) {
        // Используем специальный экшн для Telegram логина
        dispatch(telegramLoginSuccess({
          user: data.user,
          token: data.token
        }));
        
        // Redirect to intended page
        navigate(from, { replace: true });
      } else {
        dispatch(loginFailure(data.message || 'Telegram login failed'));
      }
    } catch (error) {
      console.error('Telegram login error:', error);
      dispatch(loginFailure('Network error during Telegram authentication.'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-2xl">M</span>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome to Marshub</h2>
          <p className="mt-2 text-gray-600">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Error Display */}
          {(reduxError || Object.keys(errors).length > 0) && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex">
                <div className="text-red-400">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    {reduxError || 'Please fix the following errors:'}
                  </h3>
                  {Object.keys(errors).length > 0 && (
                    <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                      {Object.values(errors).map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Regular Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className={`input input-bordered w-full ${errors.email ? 'input-error' : ''}`}
                placeholder="Enter your email"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`input input-bordered w-full pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="Enter your password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.5 6.5m3.378 3.378a3 3 0 004.243 4.243M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot password?
                </a>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full"
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>
          </div>

          {/* Telegram Login */}
          <div className="text-center">
            <div id="telegram-login-widget" className="flex justify-center">
              {/* Telegram widget будет вставлен сюда */}
            </div>
            {errors.telegram && (
              <p className="mt-2 text-sm text-red-600">{errors.telegram}</p>
            )}
          </div>

          {/* Sign up link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;