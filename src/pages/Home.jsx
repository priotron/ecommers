import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  selectUser, 
  selectLoginMethod, 
  selectAuth,
  logout 
} from '../redux/slices/authSlice';
import { 
  FiUser, 
  FiMail, 
  FiPhone, 
  FiCalendar, 
  FiShield, 
  FiLogOut,
  FiSettings,
  FiEdit,
  FiClock
} from 'react-icons/fi';
import { 
  SiTelegram 
} from 'react-icons/si';

const Home = () => {
  const user = useSelector(selectUser);
  const loginMethod = useSelector(selectLoginMethod);
  const auth = useSelector(selectAuth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAuthMethodIcon = () => {
    switch (loginMethod) {
      case 'telegram':
        return <SiTelegram className="w-4 h-4 text-blue-500" />;
      case 'email':
        return <FiMail className="w-4 h-4 text-green-500" />;
      case 'phone':
        return <FiPhone className="w-4 h-4 text-purple-500" />;
      default:
        return <FiShield className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAuthMethodText = () => {
    switch (loginMethod) {
      case 'telegram':
        return 'Telegram';
      case 'email':
        return 'Email';
      case 'phone':
        return 'Phone';
      default:
        return 'Unknown';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading loading-spinner loading-lg"></div>
          <p className="mt-4">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">Marshub</h1>
            </div>
            
            <div className="flex items-center space-x-3">
              <button className="btn btn-ghost btn-sm">
                <FiSettings className="w-4 h-4" />
                Settings
              </button>
              <button 
                onClick={handleLogout}
                className="btn btn-error btn-sm text-white"
              >
                <FiLogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-24"></div>
              <div className="relative px-6 pb-6">
                <div className="flex flex-col items-center">
                  {/* Avatar */}
                  <div className="relative -mt-12 mb-4">
                    {user.photoUrl || user.avatarUrl ? (
                      <img
                        src={user.photoUrl || user.avatarUrl}
                        alt="Profile"
                        className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center">
                        <FiUser className="w-10 h-10 text-white" />
                      </div>
                    )}
                    <button className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-2 shadow-lg hover:bg-blue-600 transition-colors">
                      <FiEdit className="w-3 h-3" />
                    </button>
                  </div>

                  {/* User Info */}
                  <h2 className="text-2xl font-bold text-gray-900 text-center mb-1">
                    {user.displayName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User'}
                  </h2>
                  
                  {user.telegramUsername && (
                    <p className="text-gray-500 text-sm mb-3">@{user.telegramUsername}</p>
                  )}

                  {/* Auth Method Badge */}
                  <div className="flex items-center space-x-2 bg-gray-100 rounded-full px-3 py-1 mb-4">
                    {getAuthMethodIcon()}
                    <span className="text-sm font-medium text-gray-700">
                      Authenticated via {getAuthMethodText()}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      {user.isVerified ? 'Verified Account' : 'Unverified Account'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Details Cards */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* User Details */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FiUser className="w-5 h-5 mr-2 text-blue-500" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">First Name</label>
                  <p className="text-gray-900 font-medium">{user.firstName || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Name</label>
                  <p className="text-gray-900 font-medium">{user.lastName || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-900 font-medium">{user.email || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Phone</label>
                  <p className="text-gray-900 font-medium">{user.phone || 'Not provided'}</p>
                </div>
              </div>
            </div>

            {/* Account Details */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FiShield className="w-5 h-5 mr-2 text-green-500" />
                Account Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">User ID</label>
                  <p className="text-gray-900 font-mono text-sm">{user.id || user._id || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Authentication Method</label>
                  <div className="flex items-center space-x-2">
                    {getAuthMethodIcon()}
                    <span className="text-gray-900 font-medium">{getAuthMethodText()}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Account Status</label>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${user.isActive !== false ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-gray-900 font-medium">
                      {user.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Verification Status</label>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${user.isVerified ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                    <span className="text-gray-900 font-medium">
                      {user.isVerified ? 'Verified' : 'Pending Verification'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Telegram Specific Info */}
            {loginMethod === 'telegram' && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <SiTelegram className="w-5 h-5 mr-2 text-blue-500" />
                  Telegram Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Telegram ID</label>
                    <p className="text-gray-900 font-mono text-sm">{user.telegramId || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Username</label>
                    <p className="text-gray-900 font-medium">
                      {user.telegramUsername ? `@${user.telegramUsername}` : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Session Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FiClock className="w-5 h-5 mr-2 text-orange-500" />
                Session Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Login</label>
                  <p className="text-gray-900 font-medium">
                    {formatDate(auth.lastLoginAt || user.lastLoginAt)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Account Created</label>
                  <p className="text-gray-900 font-medium">
                    {formatDate(user.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Debug Info (только в development) */}
            {process.env.NODE_ENV === 'development' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-yellow-800 mb-4">Debug Information</h3>
                <div className="bg-yellow-100 rounded-lg p-4">
                  <pre className="text-xs text-yellow-800 overflow-auto">
                    {JSON.stringify({ user, auth }, null, 2)}
                  </pre>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;