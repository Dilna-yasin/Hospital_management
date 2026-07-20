/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  CheckCircle, 
  X, 
  Activity, 
  Stethoscope, 
  User, 
  FileText, 
  Sparkles,
  Lock,
  Pill,
  ShieldAlert
} from 'lucide-react';
import { Appointment, Patient, Doctor, DBUser } from '../types';
import { DBStore } from '../lib/dbStore';

interface TreatmentsViewProps {
  currentUser: DBUser | null;
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
  refreshData: () => void;
}

export default function TreatmentsView({
  currentUser,
  doctors,
  patients,
  appointments,
  addToast,
  refreshData
}: TreatmentsViewProps) {

  const isAdmin = currentUser?.role === 'Admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Scheduled' | 'Completed' | 'Cancelled'>('All');
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // New Appointment Form fields
  const [formPatientId, setFormPatientId] = useState('');
  const [formDoctorId, setFormDoctorId] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formTime, setFormTime] = useState('09:00 AM');
  const [formType, setFormType] = useState('General Checkup');

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => {
      const searchStr = `${a.patientName} ${a.doctorName} ${a.type} ${a.id}`.toLowerCase();
      const textMatch = searchStr.includes(searchTerm.toLowerCase());
      const statusMatch = activeFilter === 'All' || a.status === activeFilter;
      return textMatch && statusMatch;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [appointments, searchTerm, activeFilter]);

  const handleUpdateStatus = async (id: string, status: 'Completed' | 'Cancelled') => {
    try {
      await DBStore.updateAppointmentStatus(id, status);
      addToast('success', 'Consultation Concluded', `Appointment has been marked as ${status}.`);
      refreshData();
    } catch (err: any) {
      addToast('error', 'Update Failed', err.message);
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPatientId || !formDoctorId || !formDate || !formTime || !formType) {
      addToast('error', 'Form Incomplete', 'Please fill in all scheduling descriptors.');
      return;
    }

    const patient = patients.find(p => p.id === formPatientId);
    const doctor = doctors.find(d => d.id === formDoctorId);

    if (!patient || !doctor) {
      addToast('error', 'Critical Error', 'Invalid patient or doctor clinical link.');
      return;
    }

    try {
      await DBStore.createAppointment({
        patientId: formPatientId,
        patientName: patient.fullName,
        doctorId: formDoctorId,
        doctorName: doctor.fullName,
        date: formDate,
        time: formTime,
        status: 'Scheduled',
        type: formType
      });

      addToast('success', 'Consultation Scheduled', `Consultation for ${patient.fullName} logged under ${doctor.fullName}.`);
      setShowScheduleModal(false);
      // Reset
      setFormPatientId('');
      setFormDoctorId('');
      refreshData();
    } catch (err: any) {
      addToast('error', 'Scheduling Failed', err.message);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in no-print">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            Treatments & Consultations Engine
            {!isAdmin && (
              <span className="flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                <Lock className="h-2.5 w-2.5" /> Read-Only
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-400">Schedule expert consulting rounds, surgical preparation milestones, and therapeutic prescriptions</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowScheduleModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer transition-all"
          >
            <Plus className="h-4 w-4" />
            Schedule Consultation
          </button>
        )}
      </div>

      {/* Main Grid: Left is Appointments Schedule List, Right is Active Prescriptions Board */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Appointments Panel */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">Rounds & Consultation Slots</h3>
            
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-[11px] font-semibold">
              {(['All', 'Scheduled', 'Completed', 'Cancelled'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                    activeFilter === filter 
                      ? 'bg-white dark:bg-slate-750 text-blue-600 dark:text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-750 dark:hover:text-slate-350'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Search slot bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search schedule by Patient Name, Consultant Doctor, or Type..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all"
            />
          </div>

          {/* Table list */}
          <div className="glass-panel overflow-hidden border-slate-200/40 dark:border-slate-800/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-250/20 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    <th className="py-3.5 pl-4">Consultation Slot</th>
                    <th className="py-3.5">Patient Name</th>
                    <th className="py-3.5">Lead Consultant</th>
                    <th className="py-3.5">Time Interval</th>
                    <th className="py-3.5">Classification</th>
                    <th className="py-3.5">Status</th>
                    {isAdmin && <th className="py-3.5 pr-4 text-right">Rounds Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredAppointments.length > 0 ? (
                    filteredAppointments.map((apt) => (
                      <tr key={apt.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-xs">
                        <td className="py-4 pl-4 font-mono font-bold text-slate-400">{apt.id}</td>
                        <td className="py-4 font-semibold text-slate-800 dark:text-slate-200">{apt.patientName}</td>
                        <td className="py-4 font-medium text-slate-600 dark:text-slate-300">{apt.doctorName}</td>
                        <td className="py-4 font-medium text-slate-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-blue-500" />
                            <span>{apt.date} • {apt.time}</span>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded text-[10px] font-bold">
                            {apt.type}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            apt.status === 'Scheduled' 
                              ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 border border-blue-200/40' 
                              : apt.status === 'Completed' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-200/40' 
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200/40'
                          }`}>
                            {apt.status}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="py-4 pr-4 text-right">
                            {apt.status === 'Scheduled' ? (
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => handleUpdateStatus(apt.id, 'Completed')}
                                  className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded text-[10px] font-bold cursor-pointer"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(apt.id, 'Cancelled')}
                                  className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded text-[10px] font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[10px] italic">Slot Concluded</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={isAdmin ? 7 : 6} className="py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <Calendar className="h-8 w-8 text-slate-300" />
                          <p className="font-semibold">No matched consultations scheduled</p>
                          <p className="text-[11px]">Choose another clinical filter or active search term.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Prescription Board Side panel */}
        <div className="space-y-4">
          <div className="glass-panel p-5 bg-gradient-to-br from-blue-900 to-indigo-950 text-white border-none shadow-xl">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Pill className="h-4 w-4 text-teal-400" /> Active Prescriptions Board
            </h3>
            <p className="text-[11px] text-blue-200 mt-1 leading-relaxed">
              Real-time directory of ongoing pharmaceutical instructions and therapeutic rounds across current hospital admissions.
            </p>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {patients.filter(p => p.currentStatus === 'Under Treatment' || p.currentStatus === 'Critical').map((p) => (
              <div 
                key={p.id}
                className="glass-panel p-4 border-slate-200/50 dark:border-slate-800/40 space-y-3 hover:shadow-md transition-all"
              >
                {/* Patient header info */}
                <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white text-xs">{p.fullName}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">{p.id} • {p.disease}</span>
                  </div>
                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                    p.currentStatus === 'Critical' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {p.currentStatus}
                  </span>
                </div>

                {/* Directives details */}
                <div className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-350">
                  {p.medicines && (
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Medicines Protocol</p>
                      <p className="font-medium text-slate-700 dark:text-slate-250 bg-slate-50 dark:bg-slate-800/30 p-2 rounded-lg text-[11px]">
                        {p.medicines}
                      </p>
                    </div>
                  )}

                  {p.surgery && (
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Surgical Rounds</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {p.surgery}
                      </p>
                    </div>
                  )}

                  {p.therapy && (
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Physiotherapy Rounds</p>
                      <p className="font-medium text-slate-600 dark:text-slate-400">
                        {p.therapy}
                      </p>
                    </div>
                  )}

                  {p.followUpDate && (
                    <div className="pt-1.5 border-t border-slate-50 dark:border-slate-800/40 flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">Clinical Review Target</span>
                      <strong className="text-blue-600 dark:text-blue-400 font-bold">{p.followUpDate}</strong>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* SCHEDULE CONSULTATION MODAL */}
      <AnimatePresence>
        {showScheduleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setShowScheduleModal(false)} className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs" />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200/50 dark:border-slate-800/60"
            >
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">Schedule Clinical Consultation</h3>
                  <p className="text-xs text-slate-400">Establish scheduling loops for patient therapeutic rounds</p>
                </div>
                <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4 text-xs">
                
                {/* Patient Link */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500">Select Patient *</label>
                  <select
                    value={formPatientId}
                    required
                    onChange={(e) => setFormPatientId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                  >
                    <option value="">Choose patient...</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.fullName} ({p.id})</option>
                    ))}
                  </select>
                </div>

                {/* Doctor Link */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500">Assign Consultant Specialist *</label>
                  <select
                    value={formDoctorId}
                    required
                    onChange={(e) => setFormDoctorId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                  >
                    <option value="">Choose doctor...</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>{d.fullName} ({d.specialization})</option>
                    ))}
                  </select>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Round Date *</label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Round Time *</label>
                    <input
                      type="text"
                      required
                      value={formTime}
                      onChange={(e) => setFormTime(e.target.value)}
                      placeholder="e.g. 10:15 AM"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>
                </div>

                {/* Consultation Type */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500">Consultation Classification *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                  >
                    <option value="General Checkup">General Checkup</option>
                    <option value="Cardiology Review">Cardiology Review</option>
                    <option value="Neurology Protocol">Neurology Protocol</option>
                    <option value="Pediatric Checkup">Pediatric Checkup</option>
                    <option value="Surgical Prep Review">Surgical Prep Review</option>
                    <option value="Physical Rehabilitation">Physical Rehabilitation</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowScheduleModal(false)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    Schedule Round
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
