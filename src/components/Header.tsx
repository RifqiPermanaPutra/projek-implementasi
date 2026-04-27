/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/Button';

export function Header() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-10 shrink-0">
      <form onSubmit={handleSearch} className="relative w-96">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
          <Search size={18} />
        </span>
        <input 
          type="text" 
          placeholder="Search events, categories, or keywords..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-campus-blue transition-all outline-none"
        />
      </form>

      <div className="flex items-center gap-4">
        {(profile?.role === 'admin' || profile?.role === 'panitia') && (
          <Link to="/create-event">
            <Button size="sm" className="flex items-center gap-2">
              <Plus size={16} />
              Create Event
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
