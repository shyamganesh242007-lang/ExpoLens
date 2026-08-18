import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, LogOut, LayoutDashboard, PlusCircle, Trophy, User } from 'lucide-react';

export const Navbar = ({ competitionTitle, slug }) => {
  const { user, isOrganizer, isParticipant, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="bg-cardDark/80 backdrop-blur-md border-b border-borderDark sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primaryEmerald to-accentEmerald flex items-center justify-center shadow-lg shadow-primaryEmerald/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-bgDark stroke-[2.5]" />
              </div>
              <span className="text-xl font-bold tracking-tight text-textMain">
                ExpoLens <span className="text-primaryEmerald font-extrabold">AI</span>
              </span>
            </Link>

            {/* Competition Context Pill */}
            {slug && competitionTitle && (
              <div className="hidden sm:flex items-center space-x-2 pl-4 border-l border-borderDark text-sm">
                <Trophy className="w-4 h-4 text-accentEmerald" />
                <span className="text-textSecondary font-medium">Event:</span>
                <span className="text-textMain font-semibold bg-bgDark/60 px-2.5 py-0.5 rounded-full border border-borderDark">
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
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-textSecondary hover:text-textMain hover:bg-borderDark/40 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-primaryEmerald" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  to="/organizer/competitions/new"
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-primaryEmerald hover:bg-accentEmerald text-bgDark transition-colors shadow-md shadow-primaryEmerald/10"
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
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium text-textSecondary hover:text-textMain hover:bg-borderDark/40 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-accentEmerald" />
                  <span>Workspace</span>
                </Link>
              </>
            )}

            {user ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-borderDark">
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-xs text-textSecondary font-medium">
                    {isOrganizer ? 'Organizer' : 'Participant'}
                  </span>
                  <span className="text-sm font-semibold text-textMain truncate max-w-[140px]">
                    {user.full_name || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 rounded-lg text-textSecondary hover:text-red-400 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/organizer/auth"
                  className="px-4 py-2 rounded-lg text-sm font-semibold border border-primaryEmerald/40 text-primaryEmerald hover:bg-primaryEmerald/10 transition-colors"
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
