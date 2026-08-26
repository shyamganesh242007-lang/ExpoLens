import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, LayoutDashboard, PlusCircle, Trophy } from 'lucide-react';
import logo from '../../assets/vite.svg';

export const Navbar = ({ competitionTitle, slug }) => {
  const { user, isOrganizer, isParticipant, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-slate-200/80 sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <img
                src={logo}
                alt="ExpoLens Logo"
                className="w-10 h-10 object-cover rounded-xl group-hover:scale-105 transition-transform"
              />
              <span className="text-xl font-bold tracking-tight text-slate-900">
                ExpoLens <span className="text-[#84CC16] font-extrabold">AI</span>
              </span>
            </Link>

            {/* Competition Context Pill */}
            {slug && competitionTitle && (
              <div className="hidden sm:flex items-center space-x-2 pl-4 border-l border-slate-200 text-sm">
                <Trophy className="w-4 h-4 text-blue-600" />
                <span className="text-slate-500 font-medium">Event:</span>
                <span className="text-slate-800 font-semibold bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  {competitionTitle}
                </span>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            {isOrganizer && (
              <>
                <Link
                  to="/organizer/dashboard"
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-blue-600" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/organizer/competitions/new"
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white transition-all shadow-md shadow-blue-500/20"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Event</span>
                </Link>
              </>
            )}

            {isParticipant && slug && (
              <>
                <Link
                  to={`/join/${slug}/workspace`}
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-blue-600" />
                  <span>Workspace</span>
                </Link>
              </>
            )}

            {user ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-xs text-slate-500 font-medium">
                    {isOrganizer ? 'Organizer' : 'Participant'}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 truncate max-w-[140px]">
                    {user.full_name || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors border border-transparent hover:border-red-200"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/organizer/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold border border-blue-600/40 text-blue-600 hover:bg-blue-50 transition-colors shadow-sm"
                >
                  Organizer Portal
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
