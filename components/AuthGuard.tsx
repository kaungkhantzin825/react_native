import { RootState } from '@/store';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { isAuthenticated, token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, token]);

  if (!isAuthenticated || !token) {
    return null;
  }

  return <>{children}</>;
};