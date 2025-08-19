import React from 'react';

// Reusable illustration components for empty states and placeholders
export const EmptyStateIllustration = ({ type = 'default', size = 'medium', className = '' }) => {
  const sizeClasses = {
    small: 'w-32 h-24',
    medium: 'w-48 h-36',
    large: 'w-64 h-48'
  };

  const illustrations = {
    messages: (
      <div className={`${sizeClasses[size]} ${className} relative`}>
        <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl shadow-lg transform rotate-3">
          <div className="absolute inset-4 bg-white rounded-xl shadow-inner">
            <div className="flex flex-col h-full p-4">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <div className="flex-1 h-2 bg-blue-100 rounded"></div>
              </div>
              <div className="space-y-2 flex-1">
                <div className="h-2 bg-gray-200 rounded w-3/4"></div>
                <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                <div className="h-2 bg-blue-200 rounded w-2/3 ml-auto"></div>
                <div className="h-2 bg-gray-200 rounded w-3/5"></div>
              </div>
              <div className="flex items-center space-x-2 mt-3">
                <div className="flex-1 h-6 bg-gray-100 rounded-lg"></div>
                <div className="w-6 h-6 bg-blue-500 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
        {/* Floating elements */}
        <div className="absolute top-0 left-8 w-4 h-4 bg-green-400 rounded-full animate-bounce delay-100"></div>
        <div className="absolute top-8 right-8 w-3 h-3 bg-yellow-400 rounded-full animate-bounce delay-300"></div>
        <div className="absolute bottom-6 left-8 w-4 h-4 bg-pink-400 rounded-full animate-bounce delay-500"></div>
      </div>
    ),

    forum: (
      <div className={`${sizeClasses[size]} ${className} relative`}>
        <div className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl shadow-lg transform -rotate-2">
          <div className="absolute inset-4 bg-white rounded-xl shadow-inner">
            <div className="flex flex-col h-full p-3">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-5 h-5 bg-green-500 rounded-full"></div>
                <div className="flex-1 h-2 bg-green-100 rounded"></div>
              </div>
              <div className="space-y-1 flex-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                    <div className={`h-1.5 bg-gray-200 rounded ${i % 2 === 0 ? 'w-3/4' : 'w-1/2'}`}></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-pulse flex items-center justify-center text-xs">
          💭
        </div>
      </div>
    ),

    resources: (
      <div className={`${sizeClasses[size]} ${className} relative`}>
        <div className="w-full h-full bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl shadow-lg transform rotate-1">
          <div className="absolute inset-4 bg-white rounded-xl shadow-inner">
            <div className="flex flex-col h-full p-3">
              <div className="grid grid-cols-3 gap-2 flex-1">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-gray-200 rounded aspect-square flex items-center justify-center">
                    <div className="w-3 h-3 bg-orange-400 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-2 -left-2 w-5 h-5 bg-green-400 rounded-full animate-bounce flex items-center justify-center text-xs">
          📄
        </div>
      </div>
    ),

    calendar: (
      <div className={`${sizeClasses[size]} ${className} relative`}>
        <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl shadow-lg">
          <div className="absolute inset-4 bg-white rounded-xl shadow-inner">
            <div className="flex flex-col h-full p-3">
              <div className="h-3 bg-purple-200 rounded mb-2"></div>
              <div className="grid grid-cols-4 gap-1 flex-1">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className={`aspect-square rounded ${i === 5 || i === 9 ? 'bg-purple-400' : 'bg-gray-100'}`}></div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-yellow-400 rounded-full animate-pulse flex items-center justify-center text-xs">
          📅
        </div>
      </div>
    ),

    analytics: (
      <div className={`${sizeClasses[size]} ${className} relative`}>
        <div className="w-full h-full bg-gradient-to-br from-teal-400 to-blue-500 rounded-2xl shadow-lg transform -rotate-1">
          <div className="absolute inset-4 bg-white rounded-xl shadow-inner">
            <div className="flex flex-col h-full p-3">
              <div className="flex items-end space-x-1 flex-1">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className={`bg-teal-400 rounded-t w-4 ${['h-6', 'h-8', 'h-4', 'h-10', 'h-5', 'h-7'][i]}`}></div>
                ))}
              </div>
              <div className="h-2 bg-gray-200 rounded mt-2"></div>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-2 -right-2 w-5 h-5 bg-orange-400 rounded-full animate-bounce flex items-center justify-center text-xs">
          📊
        </div>
      </div>
    ),

    university: (
      <div className={`${sizeClasses[size]} ${className} relative`}>
        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl relative overflow-hidden shadow-lg">
          {/* Building windows */}
          <div className="absolute inset-4 grid grid-cols-4 gap-2">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-white bg-opacity-30 rounded-sm"></div>
            ))}
          </div>
          {/* Building entrance */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-8 bg-white bg-opacity-40 rounded-t-lg"></div>
        </div>
        {/* Floating elements */}
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center text-sm animate-bounce">
          🎓
        </div>
        <div className="absolute -bottom-2 -left-2 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center text-sm animate-pulse">
          📚
        </div>
      </div>
    )
  };

  return illustrations[type] || illustrations.default || illustrations.university;
};

// Background decoration component
export const BackgroundDecoration = ({ variant = 'dots' }) => {
  const decorations = {
    dots: (
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-2 h-2 bg-primary-500 rounded-full"></div>
        <div className="absolute top-20 right-20 w-3 h-3 bg-secondary-500 rounded-full"></div>
        <div className="absolute bottom-20 left-20 w-2 h-2 bg-primary-500 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-4 h-4 bg-secondary-500 rounded-full"></div>
      </div>
    ),
    
    circles: (
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 rounded-full transform translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary-500 rounded-full transform -translate-x-24 translate-y-24"></div>
      </div>
    ),

    waves: (
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,20 Q25,10 50,20 T100,20 L100,0 L0,0 Z" fill="currentColor" className="text-primary-500"/>
          <path d="M0,80 Q25,70 50,80 T100,80 L100,100 L0,100 Z" fill="currentColor" className="text-secondary-500"/>
        </svg>
      </div>
    )
  };

  return decorations[variant] || decorations.dots;
};

// Loading illustration component
export const LoadingIllustration = ({ size = 'medium' }) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32'
  };

  return (
    <div className={`${sizeClasses[size]} relative animate-spin`}>
      <div className="absolute inset-0 border-4 border-primary-200 rounded-full"></div>
      <div className="absolute inset-0 border-4 border-transparent border-t-primary-600 rounded-full animate-spin"></div>
      <div className="absolute inset-2 bg-primary-50 rounded-full flex items-center justify-center">
        <div className="w-3 h-3 bg-primary-600 rounded-full animate-pulse"></div>
      </div>
    </div>
  );
};

export default {
  EmptyStateIllustration,
  BackgroundDecoration,
  LoadingIllustration
};
