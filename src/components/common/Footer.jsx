import React from 'react';
import { Sparkles, ShieldCheck, Cpu } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-bgDark border-t border-borderDark mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-primaryEmerald/20 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primaryEmerald" />
            </div>
            <span className="text-sm font-bold text-textMain">ExpoLens AI</span>
            <span className="text-xs text-textSecondary">— Multi-Event Competition & AI Evaluation Platform</span>
          </div>

          <div className="flex items-center space-x-6 text-xs text-textSecondary">
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-accentEmerald" />
              <span>Multi-Tenant RLS Security</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Cpu className="w-4 h-4 text-primaryEmerald" />
              <span>AI Analysis Ready</span>
            </div>
          </div>

          <div className="text-xs text-textSecondary">
            © {new Date().getFullYear()} ExpoLens AI. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
