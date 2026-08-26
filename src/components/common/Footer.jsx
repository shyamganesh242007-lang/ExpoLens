import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/vite.svg';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto text-slate-500">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Tagline */}
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 text-center sm:text-left">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <img
                src={logo}
                alt="ExpoLens Logo"
                className="w-7 h-7 object-cover rounded-lg group-hover:scale-105 transition-transform"
              />
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                ExpoLens <span className="text-[#84CC16]">AI</span>
              </span>
            </Link>
            <span className="hidden sm:inline text-slate-300">•</span>
            <p className="text-xs text-slate-500 font-medium">
              Multi-Event Competition Management & AI Evaluation Platform
            </p>
          </div>

          {/* Legal / Contact Links & Admin */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-slate-500 font-medium">
            <Link to="/privacy" className="hover:text-blue-600 transition-colors">
              Privacy Policy
            </Link>
            <span className="text-slate-300">•</span>
            <Link to="/terms" className="hover:text-blue-600 transition-colors">
              Terms of Service
            </Link>
            <span className="text-slate-300">•</span>
            <a
              href="https://shyamganesh242007-lang.github.io/shyam-studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 transition-colors"
            >
              Contact
            </a>
            <span className="text-slate-300">•</span>
            <Link to="/admin/login" className="hover:text-blue-600 text-slate-500 font-semibold transition-colors">
              Admin
            </Link>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span className="text-slate-400">© {new Date().getFullYear()} ExpoLens AI. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

