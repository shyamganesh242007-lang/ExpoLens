import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { AlertCircle } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="max-w-md w-full text-center py-12 px-6 bg-white border border-slate-200/80 rounded-3xl shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-4 text-blue-600">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Page Not Found</h2>
          <p className="text-slate-500 text-sm mt-2 mb-6">
            The page or route you are looking for does not exist.
          </p>
          <Link to="/">
            <Button variant="primary">Return to Homepage</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};
