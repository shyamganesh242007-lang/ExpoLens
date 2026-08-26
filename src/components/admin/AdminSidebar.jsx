import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  Trophy,
  Users,
  FileText,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';
import logoImg from '../../assets/vite.svg';
import toast from 'react-hot-toast';

const navItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Organizers', path: '/admin/organizers', icon: Building2 },
  { name: 'Events', path: '/admin/events', icon: Trophy },
  { name: 'Participants', path: '/admin/participants', icon: Users },
  { name: 'Submissions', path: '/admin/submissions', icon: FileText }
];

export const AdminSidebar = ({ isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out from Super Admin');
      navigate('/');
    } catch (err) {
      toast.error('Failed to log out');
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-300 ${
          isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
            <div className="flex items-center space-x-3 overflow-hidden">
              <img
                src={logoImg}
                alt="ExpoLens Logo"
                className="w-9 h-9 rounded-xl object-cover shrink-0 shadow-sm"
              />
              {!isCollapsed && (
                <div className="flex flex-col">
                  <span className="text-base font-extrabold text-slate-900 tracking-tight leading-none">
                    ExpoLens <span className="text-[#84CC16]">AI</span>
                  </span>
                  <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase mt-0.5">
                    Super Admin
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:flex w-7 h-7 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 items-center justify-center border border-slate-200 transition-colors"
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Items */}
          <div className="px-3 py-4 space-y-1.5 overflow-y-auto">
            <div className="px-3 pb-1">
              {!isCollapsed ? (
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Platform
                </span>
              ) : (
                <div className="h-3" />
              )}
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-extrabold shadow-sm border border-blue-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                    } ${isCollapsed ? 'justify-center px-2' : ''}`
                  }
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {!isCollapsed && <span>{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer with Logout Button */}
        <div className="p-3 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-transparent transition-all duration-200 ${
              isCollapsed ? 'justify-center px-2' : ''
            }`}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0 text-rose-500" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
