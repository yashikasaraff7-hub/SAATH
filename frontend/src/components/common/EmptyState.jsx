import React from 'react';

export const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="saath-card p-8 sm:p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#E8E4F8] text-[#14213D] flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-serif text-lg font-semibold text-[#14213D]">{title}</h3>
      {description && (
        <p className="text-sm text-[#14213D]/65 mt-1.5 leading-relaxed max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
