/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  Activity, 
  FileBarChart, 
  Search, 
  User, 
  LogOut, 
  Menu, 
  X, 
  HeartHandshake
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DBUser } from '../types';

interface SidebarProps {
  currentUser: DBUser | null;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onSearchTrigger: () => void;
}

export default function Sidebar({ 
  currentUser, 
  onLogout, 
  isOpen, 
  setIsOpen,
  onSearchTrigger
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = currentUser?.role === 'Admin';

  // Derive active ID from current route pathname
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'dashboard';
    if (path.includes('patients')) return 'patients';
    if (path.includes('doctors')) return 'doctors';
    if (path.includes('treatments')) return 'treatments';
    if (path.includes('reports')) return 'reports';
    if (path.includes('profile')) return 'profile';
    return 'dashboard';
  };

  const activeTab = getActiveTab();

  // Filter menu items by role access
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: isAdmin ? '/admin/dashboard' : '/dashboard' },
    { id: 'patients', label: 'Patients', icon: Users, path: '/patients' },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope, path: '/doctors' },
    ...(isAdmin ? [
      { id: 'treatments', label: 'Treatments', icon: Activity, path: '/admin/treatments' },
      { id: 'reports', label: 'Reports', icon: FileBarChart, path: '/admin/reports' },
    ] : [])
  ];

  const handleTabClick = (path: string) => {
    navigate(path);
    setIsOpen(false); // Close mobile drawer
  };

  return (
    <>
      {/* Mobile Header Toggle */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 fixed top-0 left-0 right-0 z-30 no-print">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-600 text-white">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg text-slate-900 dark:text-white">ApexCare</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Backdrop for mobile drawer */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-30 no-print"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 lg:z-20 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 no-print
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:pt-0 pt-16 lg:static lg:h-screen
      `}>
        {/* Brand Header */}
        <div className="hidden lg:flex items-center gap-2.5 px-6 py-5 border-b border-slate-100 dark:border-slate-850">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-500 text-white shadow-md shadow-blue-500/10">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-0.5">
              Apex<span className="text-blue-600 dark:text-blue-400 font-medium">Care</span>
            </h2>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Clinical Suite</p>
          </div>
        </div>

        {/* User Account Capsule */}
        <div className="px-4 py-4 border-b border-slate-50 dark:border-slate-800">
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/30 dark:border-slate-800/20">
            <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm">
              {currentUser?.fullName ? currentUser.fullName.split(' ').map(n => n[0]).join('') : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                {currentUser?.fullName || 'User'}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`inline-block w-2 h-2 rounded-full ${currentUser?.role === 'Admin' ? 'bg-red-500' : 'bg-teal-500'}`} />
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {currentUser?.role || 'User'} Mode
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Clinical Console</p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.path)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold border-l-4 border-blue-600'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600'}`} />
                {item.label}
              </button>
            );
          })}

          <div className="pt-4 border-t border-slate-50 dark:border-slate-800/60 mt-4 space-y-1.5">
            <p className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Platform Utilities</p>
            
            {/* Search Trigger */}
            <button
              onClick={() => {
                onSearchTrigger();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer"
            >
              <Search className="h-4.5 w-4.5 text-slate-400" />
              Global Search
            </button>

            {/* Profile Trigger - Admin Only as per restriction to only dashboard/patients/doctors for normal users */}
            {isAdmin && (
              <button
                onClick={() => handleTabClick('/admin/profile')}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold border-l-4 border-blue-600'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
              >
                <User className="h-4.5 w-4.5 text-slate-400" />
                System Profile
              </button>
            )}
          </div>
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-850">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/10 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            Logout Session
          </button>
        </div>
      </aside>
    </>
  );
}
