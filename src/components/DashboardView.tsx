/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Activity, 
  CheckCircle, 
  Heart, 
  Stethoscope, 
  ShieldAlert, 
  Clock, 
  Calendar,
  ChevronRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Doctor, Patient, Appointment, RecentActivity, DBUser } from '../types';
import { DBStore } from '../lib/dbStore';

interface DashboardViewProps {
  currentUser: DBUser | null;
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  activities: RecentActivity[];
  onNavigateToTab: (tab: string) => void;
  onSelectPatient: (patientId: string) => void;
  onSelectDoctor: (doctorId: string) => void;
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
  refreshData: () => void;
}

export default function DashboardView({
  currentUser,
  doctors,
  patients,
  appointments,
  activities,
  onNavigateToTab,
  onSelectPatient,
  onSelectDoctor,
  addToast,
  refreshData
}: DashboardViewProps) {

  // Fetch updated computed analytics
  const analytics = DBStore.getAnalytics();
  const isAdmin = currentUser?.role === 'Admin';

  // Stats Card data
  const statCards = [
    {
      title: "Total Patients",
      value: analytics.totalPatients,
      sub: "All registered records",
      icon: Users,
      color: "from-blue-500 to-blue-600",
      bgLight: "bg-blue-50 dark:bg-blue-950/20",
      textLight: "text-blue-600 dark:text-blue-400"
    },
    {
      title: "Active Patients",
      value: analytics.activePatients,
      sub: "Inpatient & ER loads",
      icon: ShieldAlert,
      color: "from-rose-500 to-rose-600",
      bgLight: "bg-rose-50 dark:bg-rose-950/20",
      textLight: "text-rose-600 dark:text-rose-400"
    },
    {
      title: "Recovered Patients",
      value: analytics.recoveredPatients,
      sub: `Overall recovery: ${analytics.overallRecoveryRate}%`,
      icon: CheckCircle,
      color: "from-emerald-500 to-emerald-600",
      bgLight: "bg-emerald-50 dark:bg-emerald-950/20",
      textLight: "text-emerald-600 dark:text-emerald-400"
    },
    {
      title: "Patients Under Treatment",
      value: patients.filter(p => p.currentStatus === 'Under Treatment').length,
      sub: "Active medication therapy",
      icon: Activity,
      color: "from-teal-500 to-teal-600",
      bgLight: "bg-teal-50 dark:bg-teal-950/20",
      textLight: "text-teal-600 dark:text-teal-400"
    },
    {
      title: "Total Doctors",
      value: analytics.totalDoctors,
      sub: "Licensed specialists",
      icon: Stethoscope,
      color: "from-sky-500 to-sky-600",
      bgLight: "bg-sky-50 dark:bg-sky-950/20",
      textLight: "text-sky-600 dark:text-sky-400"
    },
    {
      title: "Specialists Available",
      value: doctors.filter(d => d.availability === 'Available').length,
      sub: "On-duty consultations",
      icon: UserCheck,
      color: "from-indigo-500 to-indigo-600",
      bgLight: "bg-indigo-50 dark:bg-indigo-950/20",
      textLight: "text-indigo-600 dark:text-indigo-400"
    }
  ];

  // Colors for Pie Chart
  const COLORS = ['#2563eb', '#0d9488', '#0284c7', '#4f46e5', '#e11d48', '#b45309'];

  // Prepared chart data
  const recoveryTrendData = [
    { month: 'Feb', rate: 82, recoveries: 25 },
    { month: 'Mar', rate: 85, recoveries: 32 },
    { month: 'Apr', rate: 87, recoveries: 41 },
    { month: 'May', rate: 89, recoveries: 48 },
    { month: 'Jun', rate: 91, recoveries: 52 },
    { month: 'Jul', rate: analytics.overallRecoveryRate || 92, recoveries: analytics.recoveredPatients || 60 },
  ];

  const handleAppointmentAction = async (id: string, status: 'Completed' | 'Cancelled') => {
    try {
      await DBStore.updateAppointmentStatus(id, status);
      addToast('success', 'Appointment Updated', `Appointment marked as ${status}.`);
      refreshData();
    } catch (err: any) {
      addToast('error', 'Operation Failed', err.message);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-600/90 to-teal-500/90 text-white shadow-lg shadow-blue-500/10">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Clinic Dashboard</h1>
          <p className="text-blue-50 text-xs md:text-sm mt-1 max-w-xl">
            Welcome back to ApexCare. Here is the operational overview for today. You are logged in with <strong className="underline uppercase">{currentUser?.role}</strong> access.
          </p>
        </div>
        <div className="flex gap-2.5 flex-shrink-0">
          <button 
            onClick={() => onNavigateToTab('patients')}
            className="px-4 py-2 bg-white text-blue-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
          >
            Admit Patient
          </button>
          <button 
            onClick={() => onNavigateToTab('reports')}
            className="px-4 py-2 bg-blue-700/50 hover:bg-blue-700/70 border border-white/20 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Clinical Analytics
          </button>
        </div>
      </div>

      {/* Analytics Highlights Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-blue-50/40 dark:bg-slate-900/40 p-4 rounded-2xl border border-blue-100/30 dark:border-slate-800/30">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
          <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Clinical Recovery Rate</p>
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{analytics.overallRecoveryRate}%</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Highest since March 2026</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
          <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Most Active Disease</p>
          <p className="text-md font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">{analytics.mostCommonDisease}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Primary admission driver</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
          <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Lead Clinician</p>
          <p className="text-md font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">{analytics.mostExperiencedDoctor}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Most experienced doctor</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
          <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Avg. Treatment Loop</p>
          <p className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">{analytics.averageTreatmentDuration} Days</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Diagnose-to-recovery window</p>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-panel p-5 flex flex-col justify-between border-slate-200/40 dark:border-slate-800/40 hover:shadow-md hover:scale-[1.02] transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 leading-tight">
                  {card.title}
                </span>
                <div className={`p-2 rounded-xl ${card.bgLight} ${card.textLight}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-black tracking-tight text-slate-800 dark:text-white">
                  {card.value}
                </span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {card.sub}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recovery Trend Chart */}
        <div className="lg:col-span-2 glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Recovery Performance Trends</h3>
              <p className="text-[11px] text-slate-400">Clinical recovery percentages and resolved counts over time</p>
            </div>
            <TrendingUp className="h-5 w-5 text-blue-500" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={recoveryTrendData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={[70, 100]} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: 'none', 
                    borderRadius: '8px', 
                    color: '#fff',
                    fontSize: '12px' 
                  }} 
                />
                <Legend fontSize={11} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="rate" name="Recovery Rate (%)" stroke="#2563eb" strokeWidth={3} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="recoveries" name="Total Recovered (cases)" stroke="#0d9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Disease Pie Chart */}
        <div className="glass-panel p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Disease Category Breakdown</h3>
            <p className="text-[11px] text-slate-400">Patient case distribution by clinical diagnosis</p>
          </div>
          <div className="h-64 flex flex-col justify-between">
            <div className="h-44">
              {analytics.diseaseDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.diseaseDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {analytics.diseaseDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        border: 'none', 
                        borderRadius: '8px', 
                        color: '#fff',
                        fontSize: '12px' 
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No diagnostic data found</div>
              )}
            </div>
            
            {/* Visual Legends */}
            <div className="grid grid-cols-2 gap-1.5 pt-3 border-t border-slate-50 dark:border-slate-800/60 max-h-24 overflow-y-auto">
              {analytics.diseaseDistribution.slice(0, 6).map((item, idx) => (
                <div key={item.name} className="flex items-center gap-1.5 min-w-0">
                  <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Tables Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Today's Appointments */}
        <div className="xl:col-span-2 glass-panel p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-800/60 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Today's Scheduled Consultations</h3>
              <p className="text-[11px] text-slate-400">Manage patient follow-ups and specialist rounds</p>
            </div>
            <Calendar className="h-5 w-5 text-teal-500" />
          </div>

          <div className="flex-1 overflow-x-auto">
            {appointments.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    <th className="pb-3 pl-2">Patient</th>
                    <th className="pb-3">Consultant</th>
                    <th className="pb-3">Time</th>
                    <th className="pb-3">Department Type</th>
                    <th className="pb-3 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {appointments.slice(0, 4).map((apt) => (
                    <tr key={apt.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-xs">
                      <td className="py-3.5 pl-2 font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer" onClick={() => onSelectPatient(apt.patientId)}>
                        {apt.patientName}
                      </td>
                      <td className="py-3.5 font-medium text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 cursor-pointer" onClick={() => onSelectDoctor(apt.doctorId)}>
                        {apt.doctorName}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3 text-blue-500" />
                          <span>{apt.time}</span>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-[10px] font-semibold">
                          {apt.type}
                        </span>
                      </td>
                      <td className="py-3.5 pr-2 text-right">
                        {apt.status === 'Scheduled' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            {isAdmin ? (
                              <>
                                <button
                                  onClick={() => handleAppointmentAction(apt.id, 'Completed')}
                                  className="px-2 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 rounded-md text-[10px] font-bold cursor-pointer transition-colors"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleAppointmentAction(apt.id, 'Cancelled')}
                                  className="px-2 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-md text-[10px] font-bold cursor-pointer transition-colors"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] font-bold text-blue-500 dark:text-blue-400 uppercase tracking-wider bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 rounded-full">
                                Active
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            apt.status === 'Completed' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500' 
                              : 'bg-slate-100 dark:bg-slate-800/40 text-slate-400'
                          }`}>
                            {apt.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-8 text-slate-400 gap-1.5">
                <Calendar className="h-8 w-8 text-slate-300" />
                <p className="text-xs">No clinic consultations scheduled for today.</p>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => onNavigateToTab('treatments')}
            className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800/40 text-xs font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 flex items-center justify-center gap-1 group cursor-pointer"
          >
            Review All Treatment Records & Appointments
            <ChevronRight className="h-4 w-4 transform group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Recent Activity Timeline */}
        <div className="glass-panel p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-800/60 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">HMS Recent Log Audits</h3>
              <p className="text-[11px] text-slate-400">Security & action auditing stream</p>
            </div>
            <Clock className="h-5 w-5 text-blue-500" />
          </div>

          <div className="flex-1 space-y-4 max-h-[280px] overflow-y-auto pr-1">
            {activities.length > 0 ? (
              activities.slice(0, 5).map((act) => {
                let colorClass = 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
                if (act.type === 'create') colorClass = 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
                if (act.type === 'update') colorClass = 'bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400';
                if (act.type === 'delete') colorClass = 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400';
                if (act.type === 'auth') colorClass = 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400';

                return (
                  <div key={act.id} className="flex gap-3 text-xs leading-relaxed">
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-[10px] ${colorClass}`}>
                        {act.user.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="w-0.5 h-full bg-slate-100 dark:bg-slate-800/60 mt-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-600 dark:text-slate-300 font-medium">
                        <strong className="text-slate-800 dark:text-slate-100 font-semibold">{act.user}</strong> ({act.role}) {act.action}{' '}
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{act.target}</span>
                      </p>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 py-6">
                No audited logging actions recorded.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Patients Table */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-50 dark:border-slate-800/60">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Recently Admitted Clinical Records</h3>
            <p className="text-[11px] text-slate-400">Current bed loads and therapeutic follow-up diagnostic status</p>
          </div>
          <button 
            onClick={() => onNavigateToTab('patients')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Manage Records
          </button>
        </div>

        <div className="overflow-x-auto">
          {patients.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  <th className="pb-3 pl-2">Patient ID</th>
                  <th className="pb-3">Full Name</th>
                  <th className="pb-3">Gender / Age</th>
                  <th className="pb-3">Admitted Diagnosis</th>
                  <th className="pb-3">Severity</th>
                  <th className="pb-3">Admission Status</th>
                  <th className="pb-3 pr-2 text-right">Assigned Caregiver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {patients.slice(0, 5).map((pat) => {
                  // Status badge helper
                  let statusBg = 'bg-slate-100 text-slate-500 dark:bg-slate-800';
                  if (pat.currentStatus === 'Recovered') statusBg = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/40';
                  if (pat.currentStatus === 'Under Treatment') statusBg = 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/40';
                  if (pat.currentStatus === 'Critical') statusBg = 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/40';
                  if (pat.currentStatus === 'Discharged') statusBg = 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200/40';

                  // Severity color helper
                  let severityColor = 'text-slate-400';
                  if (pat.severity === 'Critical') severityColor = 'text-rose-500 font-bold';
                  if (pat.severity === 'High') severityColor = 'text-amber-500 font-semibold';
                  if (pat.severity === 'Medium') severityColor = 'text-blue-500';

                  const assocDoc = doctors.find(d => d.id === pat.assignedDoctorId);

                  return (
                    <tr key={pat.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-xs">
                      <td className="py-3.5 pl-2 font-mono font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                        {pat.id}
                      </td>
                      <td className="py-3.5">
                        <button
                          onClick={() => onSelectPatient(pat.id)}
                          className="font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline text-left cursor-pointer"
                        >
                          {pat.fullName}
                        </button>
                      </td>
                      <td className="py-3.5 font-medium text-slate-500 dark:text-slate-400">
                        {pat.gender} • {pat.age} Yrs
                      </td>
                      <td className="py-3.5 font-semibold text-slate-700 dark:text-slate-300">
                        {pat.disease}
                      </td>
                      <td className="py-3.5">
                        <span className={`text-[10px] uppercase tracking-wider ${severityColor}`}>
                          {pat.severity}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBg}`}>
                          {pat.currentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 pr-2 text-right">
                        {assocDoc ? (
                          <button
                            onClick={() => onSelectDoctor(assocDoc.id)}
                            className="font-medium text-slate-600 dark:text-slate-400 hover:text-teal-600 hover:underline cursor-pointer"
                          >
                            {assocDoc.fullName}
                          </button>
                        ) : (
                          <span className="text-slate-400 text-[10px]">Unassigned Specialist</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">No clinic patient admissions logged.</div>
          )}
        </div>
      </div>
    </div>
  );
}
