import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { AlertCircle } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center py-12">
          <AlertCircle className="w-12 h-12 text-primaryEmerald mx-auto mb-3" />
          <h2 className="text-2xl font-extrabold text-textMain">Page Not Found</h2>
          <p className="text-textSecondary text-sm mt-2 mb-6">
            The page or route you are looking for does not exist.
          </p>
          <Link to="/">
            <Button variant="primary">Return to Homepage</Button>
          </Link>
        </Card>
      </main>
      <Footer />
    </div>
  );
};
