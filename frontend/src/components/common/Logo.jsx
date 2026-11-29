import React from 'react';
import { Link } from 'react-router-dom';
import { SaathLogoMark } from '../../assets/SaathLogoMark';

export const Logo = ({ to = '/', light = false, showTagline = false }) => {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <SaathLogoMark className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-xl font-semibold tracking-tight ${
            light ? 'text-white' : 'text-[#14213D]'
          }`}
        >
          SAATH
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wider uppercase mt-0.5 ${
              light ? 'text-[#A8DADC]' : 'text-[#14213D]/55'
            }`}
          >
            Mental Wellness
          </span>
        )}
      </div>
    </Link>
  );
};
