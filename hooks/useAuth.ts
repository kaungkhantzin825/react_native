import { RootState } from '@/store';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

export const useAuth = () => {
  const { isAuthenticated, user, token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!isAuthenticated && !token) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, token]);

  return { isAuthenticated, user, token };
};

export const useRequireAuth = () => {
  const { isAuthenticated, user, token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, token]);

  return { isAuthenticated, user, token };
};