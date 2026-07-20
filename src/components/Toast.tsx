/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

interface ToastProps {
  toasts: ToastItem[];
  onClose: (id: string) => void;
}

export default function Toast({ toasts, onClose }: ToastProps) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none no-print">
      <AnimatePresence>
        {toasts.map((toast) => {
          let bgColor = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100';
          let icon = <Info className="h-5 w-5 text-blue-500" />;

          if (toast.type === 'success') {
            bgColor = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-slate-800 dark:text-emerald-100';
            icon = <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
          } else if (toast.type === 'error') {
            bgColor = 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-slate-800 dark:text-rose-100';
            icon = <XCircle className="h-5 w-5 text-rose-500" />;
          } else if (toast.type === 'warning') {
            bgColor = 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60 text-slate-800 dark:text-amber-100';
            icon = <AlertTriangle className="h-5 w-5 text-amber-500" />;
          }

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className={`pointer-events-auto flex gap-3 p-4 rounded-xl border shadow-lg ${bgColor}`}
            >
              <div className="flex-shrink-0 mt-0.5">{icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold tracking-tight">{toast.title}</p>
                <p className="text-xs mt-0.5 text-slate-500 dark:text-slate-400 leading-relaxed">{toast.message}</p>
              </div>
              <button
                onClick={() => onClose(toast.id)}
                className="flex-shrink-0 h-5 w-5 rounded-lg flex items-center justify-center hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
