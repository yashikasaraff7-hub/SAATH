import React from 'react';

export const LoadingSpinner = ({ label = 'Loading your space...', fullScreen = false }) => {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-[#E8E4F8]" />
        <div className="absolute inset-0 rounded-full border-2 border-t-[#14213D] border-r-[#A8DADC] animate-spin" />
      </div>
      {label && <p className="text-sm font-medium text-[#14213D]/65">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center px-4">
        {inner}
      </div>
    );
  }
  return inner;
};
