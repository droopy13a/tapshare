import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Share2 } from 'lucide-react';
import { Button } from './Button';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="flex items-center justify-between p-4 mb-4">
      <div className="flex items-center gap-3">
        {!isHome && (
          <Button variant="ghost" size="sm" className="px-2" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-6 h-6" />
          </Button>
        )}
        <div className="flex items-center gap-2 text-primary">
          <Share2 className="w-7 h-7" />
          <h1 className="text-2xl font-bold tracking-tight text-white">TapShare</h1>
        </div>
      </div>
    </header>
  );
};
