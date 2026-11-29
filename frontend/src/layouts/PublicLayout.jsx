import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, HeartHandshake } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';

export const PublicLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Features', href: '/#features' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'SAATH AI', href: '/#ai-support' },
    { label: 'FAQ', href: '/#faq' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EF] text-[#14213D]">
      <header className="sticky top-0 z-40 border-b border-[#14213D]/8 bg-[#F8F5EF]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo showTagline />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#14213D]/75">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="hover:text-[#14213D] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/app/dashboard')}
                className="saath-btn-primary"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-[#14213D]/80 hover:text-[#14213D] transition-colors"
                >
                  Log In
                </Link>
                <Link to="/register" className="saath-btn-primary">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-[#14213D] hover:bg-white/70"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#14213D]/10 bg-white px-4 py-4 space-y-3 animate-fade-in">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-[#14213D]/80 hover:text-[#14213D]"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-[#14213D]/10 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  to="/app/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="saath-btn-primary w-full"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="saath-btn-secondary w-full"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="saath-btn-primary w-full"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#14213D] text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-2 space-y-4">
              <Logo light showTagline />
              <p className="text-sm text-white/70 max-w-md leading-relaxed">
                SAATH means &ldquo;together.&rdquo; We provide a calm, private, AI-supported space
                to track your emotions, reflect honestly, and build gentle daily wellbeing habits.
              </p>
              <div className="inline-flex items-start gap-2.5 rounded-2xl bg-white/8 border border-white/10 px-4 py-3 text-xs text-white/80 max-w-md">
                <HeartHandshake className="w-4 h-4 text-[#A8DADC] shrink-0 mt-0.5" />
                <span>
                  SAATH is a mental wellness companion, not a substitute for licensed therapy or
                  emergency medical care. If you are in crisis, call 988 (US/CA) or 14416 (India).
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#A8DADC] uppercase tracking-wider mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="/#ai-support" className="hover:text-white transition-colors">SAATH AI</a></li>
                <li><a href="/#faq" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#A8DADC] uppercase tracking-wider mb-3">
                Account
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Log In</Link></li>
                <li><Link to="/forgot-password" className="hover:text-white transition-colors">Reset Password</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
            <p>&copy; {new Date().getFullYear()} SAATH Wellbeing Platform. Built with care.</p>
            <p>Private by design &bull; Encrypted authentication &bull; Supportive guidance</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
