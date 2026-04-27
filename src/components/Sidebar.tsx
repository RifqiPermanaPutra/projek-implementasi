/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, Bell, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';

export function Sidebar() {
  const { profile } = useAuth();
  const location = useLocation();

  const links = [
    { to: '/', label: 'Overview', icon: Home },
    { to: '/explore', label: 'Explore Events', icon: Calendar },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  if (profile?.role === 'admin' || profile?.role === 'panitia') {
    links.splice(1, 0, { to: '/dashboard', label: 'Management', icon: LayoutDashboard });
  }

  const handleLogout = () => auth.signOut();

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-full">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-campus-blue rounded-xl flex items-center justify-center text-white font-bold text-xl">K</div>
          <h1 className="text-xl font-extrabold tracking-tighter text-campus-blue">KAMPUSHUB</h1>
        </div>
        
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all',
                  isActive 
                    ? 'text-campus-blue bg-blue-50 font-semibold' 
                    : 'text-gray-500 hover:text-campus-blue hover:bg-gray-50'
                )}
              >
                <Icon size={20} />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-8 border-t border-gray-50">
        {profile ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                <img 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${profile.name}`} 
                  alt={profile.name} 
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 truncate max-w-[120px]">{profile.name}</p>
                <p className="text-xs text-gray-500 capitalize">{profile.role}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs font-bold text-red-500 hover:text-red-600 transition-colors"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="text-sm font-bold text-campus-blue">Login to account</Link>
        )}
      </div>
    </aside>
  );
}
