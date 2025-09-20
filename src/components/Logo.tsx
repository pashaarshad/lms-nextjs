'use client';

import { BookOpen } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Logo({ className = '', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-lg',
    md: 'w-12 h-12 text-2xl',
    lg: 'w-16 h-16 text-3xl'
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className={`${sizeClasses[size]} bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center`}>
        <BookOpen className="text-white" size={size === 'sm' ? 20 : size === 'md' ? 32 : 40} />
      </div>
      <span className={`font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent ${
        size === 'sm' ? 'text-xl' : size === 'md' ? 'text-2xl' : 'text-3xl'
      }`}>
        LMS
      </span>
    </div>
  );
}