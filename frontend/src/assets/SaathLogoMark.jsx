import React from 'react';

export const SaathLogoMark = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="12" fill="#14213D" />
    <circle cx="20" cy="20" r="11" fill="#E8E4F8" fillOpacity="0.18" />
    <path
      d="M12.5 22.5C14.5 17 19.5 14 25.5 14.5C24.5 20.5 20 25 14 25.5C13.3 24.6 12.8 23.6 12.5 22.5Z"
      fill="#A8DADC"
    />
    <path
      d="M16 26C19.5 22.5 24 20.5 28 20.5C26.8 25.2 22.8 28.5 17.8 28.5C17.1 27.7 16.5 26.9 16 26Z"
      fill="#CDE8D5"
    />
    <circle cx="15" cy="14" r="2.2" fill="#E8E4F8" />
  </svg>
);
