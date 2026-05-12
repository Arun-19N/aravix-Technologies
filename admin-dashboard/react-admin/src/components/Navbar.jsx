/**
 * Navbar — Minimal top bar with search and profile
 */
import { Menu, Search, Bell } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Navbar({ onMenuToggle, title }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/82 backdrop-blur-xl border-b border-surface-200/70 shrink-0">
      <div className="flex items-center justify-between h-full px-4 sm:px-5 lg:px-6 max-w-[1440px] mx-auto w-full">
        {/* Left */}
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onMenuToggle}
            className="lg:hidden p-2 -ml-2 rounded-xl text-surface-500 hover:text-surface-800 hover:bg-surface-100 transition-colors focus-ring"
            aria-label="Menu">
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden sm:flex items-center gap-2.5 pr-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-sm">
              <span className="text-xs font-bold text-white">A</span>
            </div>
            <p className="text-sm font-semibold text-surface-900">Aaravix</p>
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-surface-900 truncate">{title}</h2>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-50 border border-surface-200 text-surface-400 min-w-[220px] lg:min-w-[300px]">
            <Search className="w-4 h-4 shrink-0" />
            <input type="text" placeholder="Search dashboard..."
              className="bg-transparent text-sm text-surface-700 placeholder-surface-400 w-full focus:outline-none" />
          </div>

          {/* Mobile search */}
          <button className="sm:hidden p-2 rounded-xl text-surface-500 hover:text-surface-800 hover:bg-surface-100 transition-colors focus-ring">
            <Search className="w-5 h-5" />
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl text-surface-500 hover:text-surface-800 hover:bg-surface-100 transition-colors focus-ring">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-surface-200 hidden sm:block" />

          {/* Profile */}
          <div className="flex items-center gap-2.5 pl-1 pr-0.5">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-xs font-bold text-white shadow-sm">
              {user?.username?.charAt(0) || 'A'}
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-surface-800 leading-none">{user?.username || 'Admin'}</p>
              <p className="text-[10px] text-surface-400 mt-0.5">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
