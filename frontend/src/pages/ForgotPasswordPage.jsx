import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck, AlertCircle } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSentMessage('');

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authService.forgotPassword(email.trim());
      setSentMessage(data.message);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#14213D]/10 shadow-soft p-7 sm:p-9 space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="font-serif text-3xl font-semibold text-[#14213D]">Reset Password</h1>
            <p className="text-sm text-[#14213D]/65">
              Enter the email linked to your SAATH account and we&apos;ll help you recover access.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {sentMessage ? (
            <div className="rounded-2xl bg-[#CDE8D5]/45 border border-[#5FA777]/30 p-5 text-center space-y-3">
              <MailCheck className="w-8 h-8 text-[#5FA777] mx-auto" />
              <p className="text-sm text-[#14213D] leading-relaxed">{sentMessage}</p>
              <Link to="/login" className="saath-btn-primary w-full mt-2">
                Return to Log In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  className="saath-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="saath-btn-primary w-full py-3 rounded-xl"
              >
                {submitting ? 'Sending instructions...' : 'Send Reset Instructions'}
              </button>
            </form>
          )}

          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D]/70 hover:text-[#14213D]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Log In
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
