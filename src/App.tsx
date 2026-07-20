/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate, 
  Outlet, 
  useNavigate, 
  useLocation 
} from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Search, 
  Moon, 
  Sun, 
  User, 
  Calendar, 
  Activity, 
  ShieldCheck, 
  HelpCircle,
  X,
  Stethoscope,
  HeartHandshake,
  Database,
  Building,
  KeyRound,
  FileCheck2,
  Trash2,
  Lock,
  Heart
} from 'lucide-react';

import { DBStore } from './lib/dbStore';
import { DBUser, Doctor, Patient, Appointment, HospitalNotification, RecentActivity, UserRole } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';

// Component Imports
import Toast, { ToastItem } from './components/Toast';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import PatientsView from './components/PatientsView';
import DoctorsView from './components/DoctorsView';
import TreatmentsView from './components/TreatmentsView';
import ReportsView from './components/ReportsView';
import Unauthorized from './components/Unauthorized';

// Main App Component wrapping everything in Contexts
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

// AppContent handles core state, global elements, and routing
function AppContent() {
  const { dbUser: currentUser, loading: authChecking, signOut: authSignOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Layout & Theme State
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);

  // Core Database State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<HospitalNotification[]>([]);
  const [activities, setActivities] = useState<RecentActivity[]>([]);

  // Cross-navigation selection states
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');

  // UI elements
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');

  // Toast helper
  const addToast = (type: ToastItem['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync / Reload HMS mock stores
  const refreshData = () => {
    setDoctors(DBStore.getDoctors());
    setPatients(DBStore.getPatients());
    setAppointments(DBStore.getAppointments());
    setNotifications(DBStore.getNotifications());
    setActivities(DBStore.getRecentActivities());
  };

  // Bootstrap Theme & HMS data sync
  useEffect(() => {
    refreshData();

    const isDarkSaved = localStorage.getItem('apexcare_dark_theme') === 'true';
    setDarkTheme(isDarkSaved);
    if (isDarkSaved) {
      document.documentElement.classList.add('dark');
    }
  }, [currentUser]);

  // Theme Toggler
  const toggleTheme = () => {
    const newTheme = !darkTheme;
    setDarkTheme(newTheme);
    localStorage.setItem('apexcare_dark_theme', String(newTheme));
    if (newTheme) {
      document.documentElement.classList.add('dark');
      addToast('info', 'Dark Mode Activated', 'Theme set to eye-comfort dark workspace.');
    } else {
      document.documentElement.classList.remove('dark');
      addToast('info', 'Light Mode Activated', 'Theme set to standard clinic workspace.');
    }
  };

  // Sign out handler
  const handleLogout = async () => {
    await authSignOut();
    addToast('warning', 'Session Closed', 'You have been logged out of secure servers.');
    navigate('/login');
  };

  // Notifications
  const handleMarkNotificationRead = (id: string) => {
    DBStore.markNotificationRead(id);
    refreshData();
  };

  const handleMarkAllNotificationsRead = () => {
    DBStore.markAllNotificationsRead();
    addToast('success', 'Clean Slate', 'All notifications marked as read.');
    refreshData();
    setShowNotificationsDropdown(false);
  };

  // DB Resets
  const handleClearDatabase = () => {
    if (window.confirm('CRITICAL WARN: Are you sure you want to reset the database? This restores original profiles.')) {
      localStorage.removeItem('hms_database_store');
      addToast('success', 'Database Restored', 'The HMS data store has been re-seeded.');
      refreshData();
    }
  };

  // Cross-linking handlers
  const handleSelectPatient = (id: string) => {
    setSelectedPatientId(id);
    navigate('/patients');
  };

  const handleSelectDoctor = (id: string) => {
    setSelectedDoctorId(id);
    navigate('/doctors');
  };

  // Custom tab-based redirection interface for nested elements inside sub-views
  const handleNavigateToTab = (tab: string) => {
    const isAdmin = currentUser?.role === 'Admin';
    if (tab === 'patients') navigate('/patients');
    else if (tab === 'doctors') navigate('/doctors');
    else if (tab === 'treatments') navigate(isAdmin ? '/admin/treatments' : '/dashboard');
    else if (tab === 'reports') navigate(isAdmin ? '/admin/reports' : '/dashboard');
    else if (tab === 'profile') navigate(isAdmin ? '/admin/profile' : '/dashboard');
    else navigate('/dashboard');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Search filter
  const searchResults = React.useMemo(() => {
    if (!globalSearchTerm) return { patients: [], doctors: [] };
    const term = globalSearchTerm.toLowerCase();
    return {
      patients: patients.filter(p => p.fullName.toLowerCase().includes(term) || p.id.toLowerCase().includes(term) || p.disease.toLowerCase().includes(term) || p.phone.includes(term)),
      doctors: doctors.filter(d => d.fullName.toLowerCase().includes(term) || d.specialization.toLowerCase().includes(term) || d.department.toLowerCase().includes(term))
    };
  }, [globalSearchTerm, patients, doctors]);

  const handleSearchResultClick = (type: 'patient' | 'doctor', id: string) => {
    setShowGlobalSearch(false);
    setGlobalSearchTerm('');
    if (type === 'patient') {
      handleSelectPatient(id);
    } else {
      handleSelectDoctor(id);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Initializing HIPAA Secure Core...</p>
      </div>
    );
  }

  return (
    <>
      {/* Toast Portal */}
      <Toast toasts={toasts} onClose={removeToast} />

      <Routes>
        {/* Public Login */}
        <Route path="/login" element={
          currentUser ? (
            <Navigate to={currentUser.role === 'Admin' ? '/admin/dashboard' : '/dashboard'} replace />
          ) : (
            <LoginScreen addToast={addToast} />
          )
        } />

        {/* Public Unauthorized */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected HIPAA Routes */}
        <Route element={<ProtectedRoute currentUser={currentUser} />}>
          
          <Route element={<WorkspaceLayout 
            currentUser={currentUser}
            darkTheme={darkTheme}
            toggleTheme={toggleTheme}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            handleLogout={handleLogout}
            showGlobalSearch={showGlobalSearch}
            setShowGlobalSearch={setShowGlobalSearch}
            globalSearchTerm={globalSearchTerm}
            setGlobalSearchTerm={setGlobalSearchTerm}
            searchResults={searchResults}
            handleSearchResultClick={handleSearchResultClick}
            unreadCount={unreadCount}
            notifications={notifications}
            handleMarkNotificationRead={handleMarkNotificationRead}
            handleMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            showNotificationsDropdown={showNotificationsDropdown}
            setShowNotificationsDropdown={setShowNotificationsDropdown}
          />}>
            
            {/* Standard User Routes */}
            <Route path="/dashboard" element={
              <DashboardView
                currentUser={currentUser}
                doctors={doctors}
                patients={patients}
                appointments={appointments}
                activities={activities}
                onNavigateToTab={handleNavigateToTab}
                onSelectPatient={handleSelectPatient}
                onSelectDoctor={handleSelectDoctor}
                addToast={addToast}
                refreshData={refreshData}
              />
            } />

            <Route path="/patients" element={
              <PatientsView
                currentUser={currentUser}
                doctors={doctors}
                patients={patients}
                selectedPatientId={selectedPatientId}
                onClearSelectedPatient={() => setSelectedPatientId('')}
                onSelectDoctor={handleSelectDoctor}
                addToast={addToast}
                refreshData={refreshData}
              />
            } />

            <Route path="/doctors" element={
              <DoctorsView
                currentUser={currentUser}
                doctors={doctors}
                patients={patients}
                selectedDoctorId={selectedDoctorId}
                onClearSelectedDoctor={() => setSelectedDoctorId('')}
                onSelectPatient={handleSelectPatient}
                addToast={addToast}
                refreshData={refreshData}
              />
            } />

            {/* Admin Exclusive Protected Routes */}
            <Route element={<AdminRouteGuard currentUser={currentUser} />}>
              <Route path="/admin/dashboard" element={
                <DashboardView
                  currentUser={currentUser}
                  doctors={doctors}
                  patients={patients}
                  appointments={appointments}
                  activities={activities}
                  onNavigateToTab={handleNavigateToTab}
                  onSelectPatient={handleSelectPatient}
                  onSelectDoctor={handleSelectDoctor}
                  addToast={addToast}
                  refreshData={refreshData}
                />
              } />

              <Route path="/patients/create" element={
                <PatientsView
                  currentUser={currentUser}
                  doctors={doctors}
                  patients={patients}
                  selectedPatientId={selectedPatientId}
                  onClearSelectedPatient={() => setSelectedPatientId('')}
                  onSelectDoctor={handleSelectDoctor}
                  addToast={addToast}
                  refreshData={refreshData}
                  autoOpenCreate={true}
                />
              } />

              <Route path="/doctors/create" element={
                <DoctorsView
                  currentUser={currentUser}
                  doctors={doctors}
                  patients={patients}
                  selectedDoctorId={selectedDoctorId}
                  onClearSelectedDoctor={() => setSelectedDoctorId('')}
                  onSelectPatient={handleSelectPatient}
                  addToast={addToast}
                  refreshData={refreshData}
                  autoOpenCreate={true}
                />
              } />

              <Route path="/admin/treatments" element={
                <TreatmentsView
                  currentUser={currentUser}
                  doctors={doctors}
                  patients={patients}
                  appointments={appointments}
                  addToast={addToast}
                  refreshData={refreshData}
                />
              } />

              <Route path="/admin/reports" element={
                <ReportsView
                  currentUser={currentUser}
                  doctors={doctors}
                  patients={patients}
                  addToast={addToast}
                />
              } />

              <Route path="/admin/profile" element={renderProfile(currentUser, patients, doctors, handleClearDatabase)} />
              
              <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>

          </Route>

        </Route>

        {/* Home Route Redirect */}
        <Route path="/" element={<HomeRouteRedirect currentUser={currentUser} />} />

        {/* Global Fallback Redirect */}
        <Route path="*" element={<HomeRouteRedirect currentUser={currentUser} />} />
      </Routes>
    </>
  );
}

// 1. Session check gate
interface ProtectedRouteProps {
  currentUser: DBUser | null;
}
function ProtectedRoute({ currentUser }: ProtectedRouteProps) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

// 2. Admin authorization gate
function AdminRouteGuard({ currentUser }: ProtectedRouteProps) {
  if (currentUser?.role !== 'Admin') {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Outlet />;
}

// 3. Root "/" Redirect gate
function HomeRouteRedirect({ currentUser }: ProtectedRouteProps) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role === 'Admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

// 4. Workspace Shell Layout containing Sidebar + Header + Main outlet
interface WorkspaceLayoutProps {
  currentUser: DBUser | null;
  darkTheme: boolean;
  toggleTheme: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  handleLogout: () => void;
  showGlobalSearch: boolean;
  setShowGlobalSearch: (show: boolean) => void;
  globalSearchTerm: string;
  setGlobalSearchTerm: (term: string) => void;
  searchResults: { patients: Patient[]; doctors: Doctor[] };
  handleSearchResultClick: (type: 'patient' | 'doctor', id: string) => void;
  unreadCount: number;
  notifications: HospitalNotification[];
  handleMarkNotificationRead: (id: string) => void;
  handleMarkAllNotificationsRead: () => void;
  showNotificationsDropdown: boolean;
  setShowNotificationsDropdown: (show: boolean) => void;
}

function WorkspaceLayout({
  currentUser,
  darkTheme,
  toggleTheme,
  sidebarOpen,
  setSidebarOpen,
  handleLogout,
  showGlobalSearch,
  setShowGlobalSearch,
  globalSearchTerm,
  setGlobalSearchTerm,
  searchResults,
  handleSearchResultClick,
  unreadCount,
  notifications,
  handleMarkNotificationRead,
  handleMarkAllNotificationsRead,
  showNotificationsDropdown,
  setShowNotificationsDropdown
}: WorkspaceLayoutProps) {
  return (
    <div className={`min-h-screen w-full flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200 ${darkTheme ? 'dark' : ''}`}>
      
      {/* Global Search Modal overlay */}
      <AnimatePresence>
        {showGlobalSearch && (
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 md:p-12">
            <div onClick={() => setShowGlobalSearch(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
            
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[70vh] z-10 text-xs"
            >
              <div className="p-4 border-b border-slate-150 dark:border-slate-800 flex items-center gap-3">
                <Search className="h-5 w-5 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={globalSearchTerm}
                  onChange={(e) => setGlobalSearchTerm(e.target.value)}
                  placeholder="Instant clinical search by patient name, ID, disease, doctor specialty..."
                  className="w-full bg-transparent border-none text-sm focus:outline-none dark:text-white"
                />
                <button
                  onClick={() => setShowGlobalSearch(false)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Results */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {globalSearchTerm ? (
                  <>
                    {searchResults.patients.length === 0 && searchResults.doctors.length === 0 ? (
                      <p className="text-center py-12 text-slate-400">No matching hospital records found.</p>
                    ) : (
                      <>
                        {/* Patients matches */}
                        {searchResults.patients.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Patient Records Match ({searchResults.patients.length})</h4>
                            <div className="divide-y divide-slate-100 dark:divide-slate-850 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
                              {searchResults.patients.map(p => (
                                <div 
                                  key={p.id}
                                  onClick={() => handleSearchResultClick('patient', p.id)}
                                  className="p-3 bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer flex justify-between items-center"
                                >
                                  <div>
                                    <p className="font-bold text-slate-800 dark:text-slate-200">{p.fullName}</p>
                                    <p className="text-[10px] text-slate-400 font-mono">{p.id} • Diagnosis: {p.disease}</p>
                                  </div>
                                  <span className="text-[10px] font-semibold text-blue-500 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full">
                                    {p.currentStatus}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Doctors matches */}
                        {searchResults.doctors.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Specialists Roster Match ({searchResults.doctors.length})</h4>
                            <div className="divide-y divide-slate-100 dark:divide-slate-850 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
                              {searchResults.doctors.map(d => (
                                <div 
                                  key={d.id}
                                  onClick={() => handleSearchResultClick('doctor', d.id)}
                                  className="p-3 bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer flex justify-between items-center"
                                >
                                  <div className="flex items-center gap-3">
                                    <img src={d.profilePhoto} alt={d.fullName} className="h-8 w-8 rounded-full object-cover" />
                                    <div>
                                      <p className="font-bold text-slate-800 dark:text-slate-200">{d.fullName}</p>
                                      <p className="text-[10px] text-slate-400">{d.specialization} • {d.department} Dept</p>
                                    </div>
                                  </div>
                                  <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full">
                                    {d.availability}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <p className="font-semibold text-sm">Global Instant Search Console</p>
                    <p className="text-[11px] mt-1">Begin typing to crawl patients, diseases, caregiver rosters, and phone contacts.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Side Navigation panel */}
      <Sidebar 
        currentUser={currentUser} 
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onSearchTrigger={() => setShowGlobalSearch(true)}
      />

      {/* Main workspace container */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-0 pt-16 lg:pt-0">
        
        {/* Top bar Header */}
        <header className="h-16 border-b border-slate-200/50 dark:border-slate-800/40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20 no-print">
          
          {/* Left search quick bar (Desktop-only) */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setShowGlobalSearch(true)}
              className="px-4 py-2 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/40 dark:border-slate-750 rounded-xl text-xs text-slate-400 font-semibold flex items-center gap-2 w-72 text-left transition-all cursor-pointer"
            >
              <Search className="h-4 w-4" />
              Search clinical index...
            </button>
          </div>

          {/* Right Header items */}
          <div className="flex items-center gap-4 ml-auto">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer"
              title="Toggle comfort theme"
            >
              {darkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications Dropdown Container */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                className="p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer relative"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-white font-extrabold text-[9px] flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown menu */}
              <AnimatePresence>
                {showNotificationsDropdown && (
                  <>
                    <div onClick={() => setShowNotificationsDropdown(false)} className="fixed inset-0 z-20" />
                    
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2.5 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 overflow-hidden text-xs"
                    >
                      <div className="p-4 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
                        <strong className="font-bold text-slate-800 dark:text-white">Active clinical Alerts</strong>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllNotificationsRead}
                            className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800/50 max-h-72 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map((not) => (
                            <div 
                              key={not.id} 
                              className={`p-3.5 flex flex-col gap-1 transition-colors relative ${not.read ? 'bg-white hover:bg-slate-50/50 dark:bg-slate-900 dark:hover:bg-slate-800/20' : 'bg-blue-50/20 dark:bg-blue-950/10'}`}
                            >
                              {!not.read && (
                                <button
                                  onClick={() => handleMarkNotificationRead(not.id)}
                                  className="absolute top-3.5 right-3.5 text-[9px] font-bold text-blue-500 hover:underline cursor-pointer"
                                >
                                  Mark Read
                                </button>
                              )}
                              <p className="font-bold text-slate-850 dark:text-slate-100 pr-12">{not.title}</p>
                              <p className="text-[11px] text-slate-500 leading-normal pr-4">{not.message}</p>
                              <span className="text-[9px] text-slate-400 mt-0.5">
                                {new Date(not.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(not.timestamp).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="p-8 text-center text-slate-400">No notifications logged.</div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* User details badge */}
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200/50 dark:border-slate-800/50">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {currentUser?.fullName || 'User'}
                </p>
                <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">
                  {currentUser?.role || 'User'} Account
                </span>
              </div>
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-500 text-white font-bold text-xs flex items-center justify-center">
                {currentUser?.fullName ? currentUser.fullName.split(' ').map(n => n[0]).join('') : 'U'}
              </div>
            </div>

          </div>
        </header>

        {/* Workspace Routes Outlet */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto pb-16">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Render Profile subview
function renderProfile(currentUser: DBUser | null, patients: Patient[], doctors: Doctor[], handleClearDatabase: () => void) {
  const isAdmin = currentUser?.role === 'Admin';
  return (
    <div className="space-y-8 animate-fade-in no-print">
      
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-950 text-white shadow-xl">
        <h2 className="text-xl font-bold">Secure Clinician Profile</h2>
        <p className="text-xs text-blue-200 mt-1">Manage system configurations, check database health, and view active credentials</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card left: Session info */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/40 space-y-4">
          <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
            <KeyRound className="h-4.5 w-4.5 text-blue-500" /> Active Session Credentials
          </h3>
          
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded-xl space-y-0.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase block">Authorized Operator</span>
              <strong className="text-slate-800 dark:text-white">{currentUser?.fullName}</strong>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded-xl space-y-0.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase block">Registered Email</span>
              <strong className="text-slate-800 dark:text-white">{currentUser?.email}</strong>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded-xl space-y-0.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase block">Access Cleared Role</span>
              <strong className="text-slate-800 dark:text-white flex items-center gap-1.5 mt-0.5">
                <span className={`h-2 w-2 rounded-full ${isAdmin ? 'bg-red-500' : 'bg-teal-500'}`} />
                {currentUser?.role} Mode
              </strong>
            </div>
          </div>
        </div>

        {/* Card center: Hospital specs */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/40 space-y-4">
          <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
            <Building className="h-4.5 w-4.5 text-teal-500" /> Clinic Specifications
          </h3>
          
          <div className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-350">
            <p><strong>Clinical Hub:</strong> ApexCare National Operations Console</p>
            <p><strong>Jurisdiction:</strong> East-1 Hub Wards 1 to 5</p>
            <p><strong>Regulatory Seal:</strong> HIPAA Secure / HL7 Compliant</p>
            <p><strong>Database Nodes:</strong> Supabase Cloud auth and profiles tables connected.</p>
            <p className="text-[10px] text-slate-400 italic">This console actively manages {patients.length} patients and {doctors.length} on-duty medical professionals.</p>
          </div>
        </div>

        {/* Card right: Database controls */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/40 space-y-4">
          <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-indigo-500" /> Systems Management
          </h3>
          <p className="text-xs text-slate-400">Administrative tools to reset and diagnostic-purge system state databases.</p>
          
          <div className="pt-2">
            <button
              onClick={handleClearDatabase}
              className="w-full py-2.5 px-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100 hover:text-rose-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Reset HMS Database Node
            </button>
          </div>
        </div>

      </div>

      {/* HIPAA statement footer */}
      <div className="p-6 bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/50 rounded-2xl flex flex-col md:flex-row md:items-center gap-4 justify-between">
        <div className="flex gap-3 items-start md:items-center">
          <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 rounded-xl">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-white">HIPAA PHI Regulatory Statement</p>
            <p className="text-[10px] text-slate-400 leading-normal max-w-2xl">
              This workstation accesses Protected Health Information (PHI) subject to federal clinical privacy standards. All diagnostic edits, caregiver assignments, and medical history updates are logged and audited in real-time under HIPAA guidelines. Unauthorized access or sharing is strictly prohibited.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold">
          <Heart className="h-3 w-3 text-rose-500" />
          <span>ApexCare Operations</span>
        </div>
      </div>
    </div>
  );
}
