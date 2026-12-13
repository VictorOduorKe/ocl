import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWorkspacePath } from '../utils/roleUtils';

export default function AuthSuccessPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const dest = getWorkspacePath(user);
    navigate(dest, { replace: true });
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-8 h-8 border-4 border-navy-900 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}
