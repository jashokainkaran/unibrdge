import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  EyeIcon, 
  EyeSlashIcon, 
  AcademicCapIcon,
  SparklesIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { testSupabaseConnection, testAuth } from '../utils/connectionTest';
import toast from 'react-hot-toast';

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student',
    full_name: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [connectionTesting, setConnectionTesting] = useState(false);
  const { login, signUp, demoLogin, clearAllCacheAndReload, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotification();

  // Automatically navigate when user logs in
  useEffect(() => {
    console.log('Login component - user state changed:', user);
    if (user) {
      console.log('User logged in, navigating to dashboard:', user.role);
      navigate(`/${user.role}`, { replace: true });
    }
  }, [user, navigate]);

  // Reset form when component mounts to prevent browser autofill
  useEffect(() => {
    setFormData({
      email: '',
      password: '',
      role: 'student',
      full_name: ''
    });
  }, []);

  const testConnection = async () => {
    setConnectionTesting(true);
    try {
      toast.loading('Testing connection...', { id: 'connection-test' });
      
      const connectionResult = await testSupabaseConnection();
      const authResult = await testAuth();
      
      toast.dismiss('connection-test');
      
      if (connectionResult.success && authResult.success) {
        toast.success(`Connection successful! DB: ${connectionResult.duration}ms, Auth: ${authResult.duration}ms`);
      } else {
        toast.error(`Connection issues detected. DB: ${connectionResult.error || 'OK'}, Auth: ${authResult.error || 'OK'}`);
      }
      
      console.log('Connection test results:', { connectionResult, authResult });
    } catch (error) {
      toast.dismiss('connection-test');
      toast.error('Connection test failed: ' + error.message);
      console.error('Connection test error:', error);
    } finally {
      setConnectionTesting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      showError('Please fill in all fields');
      return;
    }

    if (isSignUp && !formData.full_name) {
      showError('Please enter your full name');
      return;
    }

    if (isSignUp) {
      // Handle sign up
      const userData = {
        full_name: formData.full_name,
        role: formData.role,
        department: 'General',
        year: formData.role === 'student' ? '2024' : undefined,
        student_id: formData.role === 'student' ? `STU${Date.now()}` : undefined,
        employee_id: formData.role !== 'student' ? `EMP${Date.now()}` : undefined
      };

      const result = await signUp(formData.email, formData.password, userData);
      
      if (result.success) {
        if (result.requiresConfirmation) {
          showSuccess('Account created! Check your email to verify your account, or use demo login buttons below for immediate access.');
        } else {
          showSuccess('Account created successfully! You can now sign in.');
        }
        setIsSignUp(false); // Switch back to login mode
        // Clear form
        setFormData({
          email: '',
          password: '',
          role: 'student',
          full_name: ''
        });
      } else {
        showError(result.error || 'Sign up failed');
      }
    } else {
      // Handle login
      console.log('Attempting login with:', formData.email, formData.role);
      const result = await login(formData.email, formData.password, formData.role);
      
      console.log('Login result:', result);
      if (result.success) {
        showSuccess(`Welcome back, ${result.user.email}!`);
        // Navigation will be handled by useEffect when user state updates
      } else {
        showError(result.error || 'Login failed');
      }
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Demo credentials for quick login
  const demoCredentials = {
    student: { email: 'alex.johnson@university.edu', password: 'demo123' },
    lecturer: { email: 'sarah.martinez@university.edu', password: 'demo123' },
    admin: { email: 'michael.chen@university.edu', password: 'demo123' }
  };

  const handleDemoLogin = async (role) => {
    const result = await demoLogin(role);
    
    if (!result.success) {
      showError('Demo login failed: ' + result.error);
    }
    // Success message is already shown by the demoLogin function
    // Navigation will be handled by useEffect when user state updates
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left side - Illustration */}
          <div className="hidden lg:block">
            <div className="relative">
              {/* Main illustration container */}
              <div className="bg-white rounded-3xl p-8 shadow-2xl transform rotate-2">
                <div className="space-y-6">
                  {/* University building illustration */}
                  <div className="flex justify-center">
                    <div className="relative">
                      <div className="w-48 h-32 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl relative overflow-hidden">
                        {/* Building windows */}
                        <div className="absolute inset-4 grid grid-cols-4 gap-2">
                          {[...Array(12)].map((_, i) => (
                            <div key={i} className="bg-white bg-opacity-30 rounded-sm"></div>
                          ))}
                        </div>
                        {/* Building entrance */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-12 bg-white bg-opacity-40 rounded-t-lg"></div>
                      </div>
                      {/* Floating elements */}
                      <div className="absolute -top-4 -right-4 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-lg animate-bounce">
                        🎓
                      </div>
                      <div className="absolute -bottom-2 -left-4 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center animate-pulse">
                        📚
                      </div>
                    </div>
                  </div>
                  
                  {/* Connected users illustration */}
                  <div className="flex items-center justify-center space-x-4">
                    <div className="flex -space-x-2">
                      {['👨‍🎓', '👩‍🏫', '👨‍💼', '👩‍🎓'].map((emoji, i) => (
                        <div key={i} className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center border-2 border-white text-lg">
                          {emoji}
                        </div>
                      ))}
                    </div>
                    <div className="text-primary-600 font-medium">Connected Community</div>
                  </div>
                  
                  {/* Feature highlights */}
                  <div className="space-y-3 text-center">
                    <div className="flex items-center justify-center space-x-2 text-sm text-secondary-600">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span>Real-time messaging</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2 text-sm text-secondary-600">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span>Course management</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2 text-sm text-secondary-600">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <span>Academic support</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Background decorative elements */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-primary-200 rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute bottom-0 right-0 w-24 h-24 bg-secondary-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
            </div>
          </div>
          
          {/* Right side - Login form */}
          <div className="max-w-md w-full mx-auto space-y-8">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-primary-600 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                <span className="text-2xl font-bold text-white">UB</span>
              </div>
              <h2 className="text-3xl font-bold text-secondary-900">
                Welcome to UniBridge
              </h2>
              <p className="mt-2 text-sm text-secondary-600">
                Your university communication platform
              </p>
            </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-secondary-900 mb-2">
              {isSignUp ? 'Create Account' : 'Welcome back'}
            </h2>
            <p className="text-secondary-600">
              {isSignUp ? 'Sign up for your UniBridge account' : 'Please sign in to your account'}
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit} autoComplete="off">
            {/* Sign Up / Sign In Toggle */}
            <div className="flex justify-center mb-6">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    // Clear form when switching modes
                    setFormData({
                      email: '',
                      password: '',
                      role: 'student',
                      full_name: ''
                    });
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    !isSignUp
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    // Clear form when switching modes
                    setFormData({
                      email: '',
                      password: '',
                      role: 'student',
                      full_name: ''
                    });
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    isSignUp
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {/* Full Name (Sign Up Only) */}
            {isSignUp && (
              <div>
                <label htmlFor="full_name" className="block text-sm font-medium text-secondary-700 mb-2">
                  Full Name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>
            )}

            {/* Role Selection */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-secondary-700 mb-2">
                {isSignUp ? 'Sign up as' : 'Login as'}
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="student">Student</option>
                <option value="lecturer">Lecturer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-2">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="off"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter your email"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="off"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 pr-10 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-secondary-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-secondary-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {isSignUp ? 'Creating account...' : 'Signing in...'}
                </div>
              ) : (
                isSignUp ? 'Create Account' : 'Sign in'
              )}
            </button>
          </form>

          {/* Demo Login Section */}
          <div className="mt-8 pt-6 border-t border-secondary-200">
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800 font-medium mb-1">
                🚀 Quick Demo Access
              </p>
              <p className="text-xs text-blue-600 mb-2">
                Skip email verification! Use demo accounts for immediate access to all features.
              </p>
              <div className="text-xs text-blue-600 mb-2">
                Browser Cache Issues? Click "Clear Cache & Reload" below.
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={testConnection}
                  disabled={connectionTesting}
                  className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
                >
                  {connectionTesting ? 'Testing...' : 'Test Connection'}
                </button>
                <button
                  onClick={clearAllCacheAndReload}
                  className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                >
                  Clear Cache & Reload
                </button>
              </div>
            </div>
            <p className="text-sm text-secondary-600 text-center mb-2">
              Demo Login (No Email Verification Required):
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleDemoLogin('student')}
                className="btn-secondary text-xs py-2 px-3"
              >
                Student
              </button>
              <button
                onClick={() => handleDemoLogin('lecturer')}
                className="btn-secondary text-xs py-2 px-3"
              >
                Lecturer
              </button>
              <button
                onClick={() => handleDemoLogin('admin')}
                className="btn-secondary text-xs py-2 px-3"
              >
                Admin
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-secondary-500">
            © 2024 UniBridge. University Communication Platform.
          </p>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
