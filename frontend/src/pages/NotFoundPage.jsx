import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';

export const NotFoundPage = () => {
  return (
    <PublicLayout>
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16 space-y-4">
        <span className="px-3.5 py-1 rounded-full bg-[#E8E4F8] text-xs font-semibold text-[#14213D]">
          404
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#14213D]">
          This quiet corner doesn&apos;t exist
        </h1>
        <p className="text-sm text-[#14213D]/65 max-w-md">
          Let&apos;s bring you back to a familiar space.
        </p>
        <Link to="/" className="saath-btn-primary mt-2">
          <ArrowLeft className="w-4 h-4" /> Return Home
        </Link>
      </div>
    </PublicLayout>
  );
};
