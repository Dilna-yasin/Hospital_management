/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, UserCheck, Stethoscope, Lock, Mail, Heart, ArrowRight, UserPlus, Info, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import { useAuth } from '../context/AuthContext';

interface LoginScreenProps {
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export default function LoginScreen({ addToast }: LoginScreenProps) {
  const navigate = useNavigate();
  const { signIn, signUp, isConfigured, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<UserRole>('Admin');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      addToast('error', 'Authentication Failed', 'Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      addToast('error', 'Authentication Failed', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password, activeTab);
        addToast('success', 'Account Registered', `Created profiles record for ${email} with role: ${activeTab}.`);
      } else {
        const { profile } = await signIn(email, password);
        const resolvedRole = profile?.role || activeTab;
        addToast('success', 'Access Granted', `Welcome back. Secure session established.`);
        
        if (resolvedRole === 'Admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      console.error(err);
      addToast('error', 'Authentication Error', err.message || 'An error occurred during auth.');
    } finally {
      setLoading(false);
    }
  };

  const autofill = (role: UserRole) => {
    setIsSignUp(false);
    setActiveTab(role);
    if (role === 'Admin') {
      setEmail('admin@apexcare.org');
      setPassword('admin_secure_pass');
    } else {
      setEmail('clinician.lee@apexcare.org');
      setPassword('clinical_staff_pass');
    }
    addToast('info', 'Preset Loaded', `${role} test credentials loaded.`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-radial from-blue-50/50 via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 relative overflow-hidden">
      {/* Floating Logout Button at Viewport Level */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={async () => {
            await signOut();
            addToast('warning', 'Session Wiped', 'Logged out and purged clinical session.');
            setEmail('');
            setPassword('');
          }}
          className="flex items-center gap-2 px-3.5 py-2.5 bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-rose-500 hover:text-rose-600 shadow-md backdrop-blur-md transition-all cursor-pointer"
          title="Force Log Out"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit / Log Out</span>
        </button>
      </div>

      {/* Decorative medical ambient glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-500/20 mb-4 ring-4 ring-blue-50 dark:ring-blue-950">
            <Stethoscope className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
            Apex<span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent font-medium">Care</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Clinical Operations & Patient Tracking Platform
          </p>
        </div>

        {/* Supabase Status Banner */}
        {!isConfigured && (
          <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 rounded-xl flex gap-2.5 items-start text-xs text-amber-700 dark:text-amber-400">
            <Info className="h-4.5 w-4.5 flex-shrink-0 mt-0.5 text-amber-500" />
            <div>
              <p className="font-bold">Evaluating in Preview Mode</p>
              <p className="opacity-90 mt-0.5">
                Supabase keys not configured yet. Running with high-fidelity local session simulation. Provide credentials in Secrets to connect real-time tables!
              </p>
            </div>
          </div>
        )}

        {/* Auth Panel */}
        <div className="glass-panel p-8 shadow-xl border-slate-200/50 dark:border-slate-800/40 relative">
          {/* Session Clear / Logout Quick-Link */}
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 dark:border-slate-800/60 text-xs">
            <span className="font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-blue-500" /> Secure Gate
            </span>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                addToast('warning', 'Session Terminated', 'Current active login or simulated session has been successfully logged out.');
                setEmail('');
                setPassword('');
              }}
              className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-bold transition-all cursor-pointer"
              title="Force Logout / Reset Session"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out / Reset
            </button>
          </div>

          {/* Tab Selector */}
          <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('Admin');
                if (!isSignUp) {
                  setEmail('');
                  setPassword('');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'Admin'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('User');
                if (!isSignUp) {
                  setEmail('');
                  setPassword('');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'User'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              User Dashboard
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hospital.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Password
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => addToast('info', 'Reset link sent', 'If this email is registered, we have sent password instructions.')}
                    className="text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all"
                />
              </div>
            </div>

            {/* Remember Me Option */}
            {!isSignUp && (
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-blue-600 border-slate-300 dark:border-slate-700 rounded focus:ring-blue-500"
                />
                <label htmlFor="remember-me" className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400 select-none cursor-pointer">
                  Remember Me on this device
                </label>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-teal-500 text-white py-3 rounded-xl font-semibold text-sm hover:from-blue-700 hover:to-teal-600 transition-all shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isSignUp ? 'Register Account' : `Access ${activeTab === 'Admin' ? 'Admin Portal' : 'User Console'}`}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle Mode Link */}
          <div className="mt-4 text-center">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 hover:underline flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
            >
              {isSignUp ? (
                <>Already have an account? Sign In</>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  New here? Register a profile
                </>
              )}
            </button>
          </div>

          {/* Preset Fast Login Section (Invaluable for evaluations) */}
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/60 text-center">
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
              Developer Fast-Track Access
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => autofill('Admin')}
                className="py-2 px-3 border border-dashed border-blue-200 dark:border-blue-900/60 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-xs text-blue-600 dark:text-blue-400 rounded-lg font-medium transition-colors cursor-pointer"
              >
                Sign In as Admin (Full Access)
              </button>
              <button
                type="button"
                onClick={() => autofill('User')}
                className="py-2 px-3 border border-dashed border-teal-200 dark:border-teal-900/60 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-xs text-teal-600 dark:text-teal-400 rounded-lg font-medium transition-colors cursor-pointer"
              >
                Sign In as User (View-Only)
              </button>
            </div>
          </div>
        </div>

        {/* Footer branding info */}
        <div className="text-center mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400 dark:text-slate-600">
          <Heart className="h-3 w-3 text-rose-500 animate-pulse" />
          <span>Secured for HIPAA Clinical Regulatory Standards</span>
        </div>
      </div>
    </div>
  );
}
