'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, setAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (!user) {
        try {
          const { data } = await api.post('/auth/refresh');
          // we don't return user from refresh, but let's assume we can fetch profile or we decode from token
          // actually the refresh token endpoint only returns accessToken in my backend implementation...
          // let's fetch health or something. Actually, I didn't return user from /refresh. Let's fix backend to return user in /refresh if we can, or we can add a /auth/me endpoint.
          // For now, if refresh succeeds, it means they are authed.
          // Wait, we need user details. Let's redirect to login if no user and refresh fails.
          
          // Actually, let's just decode the JWT to get user details!
          const base64Url = data.accessToken.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          const decoded = JSON.parse(jsonPayload);
          setAuth({ id: decoded.id, email: decoded.email, name: decoded.name || 'Student' }, data.accessToken);
        } catch (err) {
          router.push('/login');
          return;
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [user, router, setAuth]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return <>{children}</>;
}
