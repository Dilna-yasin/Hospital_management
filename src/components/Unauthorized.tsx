/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md text-center space-y-6">
        {/* Warning Badge */}
        <div className="inline-flex p-4 rounded-3xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-150 dark:border-red-900/30 shadow-lg shadow-red-500/5 animate-bounce">
          <ShieldAlert className="h-10 w-10 animate-pulse" />
        </div>

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <Lock className="h-5 w-5 text-red-500" /> Security Barrier Active
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-500">
            Access Denied / HIPAA Clearance Required
          </p>
        </div>

        {/* Message */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/40 space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Your current account credentials do not possess the required clinical clearance to edit practitioner rosters, register new patients, or enter system control rooms.
          </p>
          <div className="p-3 bg-red-50/50 dark:bg-red-950/10 rounded-xl text-[10px] text-red-600 dark:text-red-400 font-mono text-left leading-normal">
            ALERT: This unauthorized boundary breach attempt was logged and audited automatically on ApexCare secure servers.
          </div>
        </div>

        {/* Buttons */}
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold text-sm rounded-xl hover:from-blue-700 hover:to-teal-600 transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to User Dashboard
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 dark:text-slate-600 font-bold">
          <Heart className="h-3 w-3 text-rose-500" />
          <span>ApexCare HIPAA Sentinel</span>
        </div>
      </div>
    </div>
  );
}
