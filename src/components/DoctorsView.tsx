/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  X, 
  Mail, 
  Phone, 
  Briefcase, 
  GraduationCap, 
  Award,
  Users, 
  Activity, 
  CheckCircle, 
  Calendar,
  Lock,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Doctor, Patient, DBUser } from '../types';
import { DBStore } from '../lib/dbStore';

interface DoctorsViewProps {
  currentUser: DBUser | null;
  doctors: Doctor[];
  patients: Patient[];
  selectedDoctorId?: string;
  onClearSelectedDoctor: () => void;
  onSelectPatient: (patientId: string) => void;
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
  refreshData: () => void;
  autoOpenCreate?: boolean;
}

export default function DoctorsView({
  currentUser,
  doctors,
  patients,
  selectedDoctorId,
  onClearSelectedDoctor,
  onSelectPatient,
  addToast,
  refreshData,
  autoOpenCreate
}: DoctorsViewProps) {

  const isAdmin = currentUser?.role === 'Admin';

  // UI state managers
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterAvailability, setFilterAvailability] = useState('');

  // Modals / Drawer
  const [viewingDoctor, setViewingDoctor] = useState<Doctor | null>(null);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [deletingDoctorId, setDeletingDoctorId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states (Add/Edit)
  const [formValues, setFormValues] = useState<Partial<Doctor>>({
    fullName: '',
    profilePhoto: '',
    qualification: '',
    specialization: '',
    department: 'Cardiology',
    yearsOfExperience: 5,
    email: '',
    phone: '',
    availability: 'Available'
  });

  // Handle outside routing/selections (e.g. from Dashboard clicking doctor)
  React.useEffect(() => {
    if (selectedDoctorId) {
      const found = doctors.find(d => d.id === selectedDoctorId);
      if (found) {
        setViewingDoctor(found);
      }
      onClearSelectedDoctor();
    }
  }, [selectedDoctorId, doctors]);

  // Handle automatic creation modal trigger on route match
  React.useEffect(() => {
    if (autoOpenCreate) {
      setShowAddModal(true);
    }
  }, [autoOpenCreate]);

  // Unique departments list
  const uniqueDepts = useMemo(() => Array.from(new Set(doctors.map(d => d.department))), [doctors]);

  // Search/Filter matching
  const filteredDoctors = useMemo(() => {
    return doctors.filter(d => {
      const searchStr = `${d.fullName} ${d.qualification} ${d.specialization} ${d.id}`.toLowerCase();
      const textMatch = searchStr.includes(searchTerm.toLowerCase());

      const deptMatch = !filterDept || d.department === filterDept;
      const availMatch = !filterAvailability || d.availability === filterAvailability;

      return textMatch && deptMatch && availMatch;
    });
  }, [doctors, searchTerm, filterDept, filterAvailability]);

  // Handle CRUD submissions
  const handleOpenAddModal = () => {
    if (!isAdmin) {
      addToast('warning', 'Access Restricted', 'Your Clinician account has View-Only access to doctor registers.');
      return;
    }
    setFormValues({
      fullName: '',
      profilePhoto: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300', // standard fallback
      qualification: '',
      specialization: '',
      department: 'Cardiology',
      yearsOfExperience: 8,
      email: '',
      phone: '',
      availability: 'Available'
    });
    setEditingDoctor(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (d: Doctor, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) {
      addToast('warning', 'Access Restricted', 'Only Administrators can write or modify doctor rosters.');
      return;
    }
    setEditingDoctor(d);
    setFormValues(d);
    setShowAddModal(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValues.fullName || !formValues.specialization || !formValues.qualification || !formValues.email) {
      addToast('error', 'Form Error', 'Please complete all required doctor details (*).');
      return;
    }

    try {
      if (editingDoctor) {
        await DBStore.updateDoctor({
          ...editingDoctor,
          ...formValues
        } as Doctor);
        addToast('success', 'Specialist Updated', `Roster record for ${formValues.fullName} saved.`);
      } else {
        await DBStore.createDoctor(formValues as Omit<Doctor, 'id' | 'patientsTreated' | 'patientsCurrentlyAssigned' | 'totalRecoveries' | 'recoveryRate'>);
        addToast('success', 'Specialist Registered', `${formValues.fullName} added to medical registry.`);
      }
      setShowAddModal(false);
      setEditingDoctor(null);
      refreshData();
    } catch (err: any) {
      addToast('error', 'Operation Failed', err.message);
    }
  };

  const handleDeleteDoctor = async () => {
    if (!deletingDoctorId) return;
    try {
      await DBStore.deleteDoctor(deletingDoctorId);
      addToast('success', 'Roster Archived', 'Doctor has been removed from active system schedules.');
      setDeletingDoctorId(null);
      refreshData();
    } catch (err: any) {
      addToast('error', 'Archiving Failed', err.message);
    }
  };

  // Extract active/recovered patients for a doctor
  const doctorPatients = useMemo(() => {
    if (!viewingDoctor) return { active: [], past: [] };
    const docP = patients.filter(p => p.assignedDoctorId === viewingDoctor.id);
    return {
      active: docP.filter(p => p.currentStatus === 'Under Treatment' || p.currentStatus === 'Critical'),
      past: docP.filter(p => p.currentStatus === 'Recovered' || p.currentStatus === 'Discharged')
    };
  }, [patients, viewingDoctor]);

  return (
    <div className="space-y-6 animate-fade-in no-print">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            Specialist Caregivers Registry
            {!isAdmin && (
              <span className="flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                <Lock className="h-2.5 w-2.5" /> Read-Only
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-400">Track professional clinical schedules, expertise, and patient healing metrics</p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Doctor
          </button>
        )}
      </div>

      {/* Searching & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search doctors by Name, Specialty, Qualification..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all"
          />
        </div>

        {/* Dept filter */}
        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs dark:text-white focus:outline-none focus:border-blue-500"
        >
          <option value="">All Departments</option>
          {uniqueDepts.map(dp => (
            <option key={dp} value={dp}>{dp}</option>
          ))}
        </select>

        {/* Availability filter */}
        <select
          value={filterAvailability}
          onChange={(e) => setFilterAvailability(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs dark:text-white focus:outline-none focus:border-blue-500"
        >
          <option value="">All Availabilities</option>
          <option value="Available">Available</option>
          <option value="Busy">Busy</option>
          <option value="On Leave">On Leave</option>
        </select>
      </div>

      {/* Grid displaying Doctor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doc) => {
            let statusColor = 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30';
            if (doc.availability === 'Busy') statusColor = 'bg-blue-50 text-blue-600 dark:bg-blue-950/30';
            if (doc.availability === 'On Leave') statusColor = 'bg-slate-100 text-slate-500 dark:bg-slate-800';

            return (
              <motion.div
                key={doc.id}
                layoutId={`doc-card-${doc.id}`}
                onClick={() => setViewingDoctor(doc)}
                className="glass-panel p-5 border-slate-200/40 dark:border-slate-800/40 hover:shadow-lg hover:scale-[1.01] hover:border-blue-300/40 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header Profile block */}
                  <div className="flex gap-4 items-start border-b border-slate-100 dark:border-slate-800/60 pb-4">
                    <img 
                      src={doc.profilePhoto} 
                      alt={doc.fullName} 
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-blue-500/20 dark:border-blue-500/40"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                          {doc.department}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColor}`}>
                          {doc.availability}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm text-slate-850 dark:text-white mt-1 group-hover:text-blue-600 transition-colors">
                        {doc.fullName}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5 font-medium">
                        {doc.qualification}
                      </p>
                      <p className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold mt-0.5">
                        {doc.specialization}
                      </p>
                    </div>
                  </div>

                  {/* Highlights statistics row */}
                  <div className="grid grid-cols-3 gap-2.5 py-4 text-center">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Assigned</span>
                      <strong className="text-sm font-black text-slate-800 dark:text-white">{doc.patientsCurrentlyAssigned}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Recoveries</span>
                      <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">{doc.totalRecoveries}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Rate</span>
                      <strong className="text-sm font-black text-blue-600 dark:text-blue-400">{doc.recoveryRate}%</strong>
                    </div>
                  </div>
                </div>

                {/* Footer details & Action button for Admin */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex justify-between items-center text-xs">
                  <div className="flex gap-2 text-slate-400">
                    <span className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono">
                      {doc.yearsOfExperience} yrs exp
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    {isAdmin && (
                      <>
                        <button
                          onClick={(e) => handleOpenEditModal(doc, e)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 rounded-lg cursor-pointer"
                          title="Modify info"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeletingDoctorId(doc.id)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 rounded-lg cursor-pointer"
                          title="Retire doctor"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transform group-hover:translate-x-0.5 transition-all ml-1" />
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400">
            <div className="flex flex-col items-center justify-center gap-1.5">
              <Sparkles className="h-8 w-8 text-slate-300" />
              <p className="font-semibold text-sm">No matched specialist found</p>
              <p className="text-xs">Try adjust Department filter parameters.</p>
            </div>
          </div>
        )}
      </div>

      {/* DETAILED DOCTOR PROFILE DRAWER */}
      <AnimatePresence>
        {viewingDoctor && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div onClick={() => setViewingDoctor(null)} className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs" />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-950 shadow-2xl h-full flex flex-col z-10"
            >
              {/* Drawer Header with Banner */}
              <div className="relative p-6 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between bg-slate-50 dark:bg-gradient-to-r dark:from-slate-900 dark:to-slate-950">
                <div className="flex items-center gap-4">
                  <img src={viewingDoctor.profilePhoto} alt={viewingDoctor.fullName} className="h-14 w-14 rounded-2xl object-cover border-2 border-blue-500" referrerPolicy="no-referrer" />
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{viewingDoctor.fullName}</h3>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">{viewingDoctor.specialization} • {viewingDoctor.department} Dept</p>
                  </div>
                </div>
                <button
                  onClick={() => setViewingDoctor(null)}
                  className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
                
                {/* Stats Blocks */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40">
                  <div className="text-center p-2">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Total Cases</p>
                    <span className="text-xl font-black text-slate-800 dark:text-white mt-1 inline-block">{viewingDoctor.patientsTreated}</span>
                  </div>
                  <div className="text-center p-2 border-l border-slate-200/40 dark:border-slate-800/40">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Current Load</p>
                    <span className="text-xl font-black text-slate-800 dark:text-white mt-1 inline-block">{viewingDoctor.patientsCurrentlyAssigned}</span>
                  </div>
                  <div className="text-center p-2 border-l border-slate-200/40 dark:border-slate-800/40">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Recoveries</p>
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 inline-block">{viewingDoctor.totalRecoveries}</span>
                  </div>
                  <div className="text-center p-2 border-l border-slate-200/40 dark:border-slate-800/40">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Recovery Rate</p>
                    <span className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1 inline-block">{viewingDoctor.recoveryRate}%</span>
                  </div>
                </div>

                {/* Professional details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-slate-50 dark:border-slate-850">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <GraduationCap className="h-4 w-4 text-blue-500" /> Professional Credentials
                    </h4>
                    <div className="space-y-1.5 leading-relaxed text-slate-600 dark:text-slate-350">
                      <p><strong>Qualifications:</strong> {viewingDoctor.qualification}</p>
                      <p><strong>Specialty:</strong> {viewingDoctor.specialization}</p>
                      <p><strong>Years in Practice:</strong> {viewingDoctor.yearsOfExperience} Years Clinical Practice</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Award className="h-4 w-4 text-teal-500" /> Direct Contacts
                    </h4>
                    <div className="space-y-2 text-slate-600 dark:text-slate-350">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-slate-400" />
                        <span>{viewingDoctor.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-slate-400" />
                        <span>{viewingDoctor.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional experience timeline */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-indigo-500" /> Clinical Experience Milestones
                  </h4>
                  <div className="relative pl-5 border-l border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="relative">
                      <div className="absolute -left-[24.5px] top-0.5 h-3 w-3 rounded-full bg-blue-500" />
                      <p className="font-bold text-slate-800 dark:text-slate-200">Senior Consultant Practitioner</p>
                      <p className="text-[11px] text-slate-400">ApexCare Hospital (2022 - Present)</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Leads senior critical rounds, surgical reviews, and department clinical training protocols.</p>
                    </div>
                    <div className="relative">
                      <div className="absolute -left-[24.5px] top-0.5 h-3 w-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <p className="font-bold text-slate-800 dark:text-slate-200">Clinical Attending Specialist</p>
                      <p className="text-[11px] text-slate-400">St. Jude Medical Research Center (2018 - 2022)</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Handled diagnostic clinics, emergency medical referrals, and patient surgery rotations.</p>
                    </div>
                  </div>
                </div>

                {/* Active and Past Patients Lists */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-blue-500" /> Patients Under Active Care ({doctorPatients.active.length})
                  </h4>
                  
                  {doctorPatients.active.length > 0 ? (
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/40">
                      {doctorPatients.active.map(p => (
                        <div 
                          key={p.id}
                          onClick={() => { setViewingDoctor(null); onSelectPatient(p.id); }}
                          className="p-3 bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-slate-850 dark:text-slate-200">{p.fullName}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{p.id} • {p.disease}</p>
                          </div>
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            p.currentStatus === 'Critical' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {p.currentStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic text-[11px]">No active clinical patients currently assigned.</p>
                  )}
                </div>

                {/* Past Patients */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-emerald-500" /> Successfully Recovered Patients ({doctorPatients.past.length})
                  </h4>
                  
                  {doctorPatients.past.length > 0 ? (
                    <div className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/40 max-h-[160px] overflow-y-auto">
                      {doctorPatients.past.map(p => (
                        <div 
                          key={p.id}
                          onClick={() => { setViewingDoctor(null); onSelectPatient(p.id); }}
                          className="p-3 bg-slate-50/20 dark:bg-slate-900/5 hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-slate-850 dark:text-slate-200">{p.fullName}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{p.id} • {p.disease}</p>
                          </div>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase">
                            {p.currentStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic text-[11px]">No recovered patient registry recorded under this specialist.</p>
                  )}
                </div>

              </div>

              {/* Drawer footer */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-850 flex justify-between bg-slate-50 dark:bg-slate-900/60">
                <button
                  onClick={() => setViewingDoctor(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-100 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Close Profile
                </button>
                {isAdmin && (
                  <button
                    onClick={(e) => {
                      const d = viewingDoctor;
                      setViewingDoctor(null);
                      handleOpenEditModal(d, e);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10"
                  >
                    <Edit className="h-4 w-4" />
                    Edit Profile
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD/EDIT DOCTOR MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setShowAddModal(false)} className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs" />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col border border-slate-200/50 dark:border-slate-800/60 overflow-hidden"
            >
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {editingDoctor ? `Edit Specialist: ${editingDoctor.fullName}` : 'Add Specialist'}
                  </h3>
                  <p className="text-xs text-slate-400">Register professional caregiver indicators on the clinical roster</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form content */}
              <form onSubmit={handleSaveDoctor} className="p-6 space-y-5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formValues.fullName || ''}
                      onChange={(e) => setFormValues({ ...formValues, fullName: e.target.value })}
                      placeholder="Dr. Eleanor Carter"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Qualifications *</label>
                    <input
                      type="text"
                      required
                      value={formValues.qualification || ''}
                      onChange={(e) => setFormValues({ ...formValues, qualification: e.target.value })}
                      placeholder="MD, Ph.D. (Cardiology)"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Specialization *</label>
                    <input
                      type="text"
                      required
                      value={formValues.specialization || ''}
                      onChange={(e) => setFormValues({ ...formValues, specialization: e.target.value })}
                      placeholder="Interventional Cardiologist"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Hospital Department *</label>
                    <select
                      value={formValues.department || 'Cardiology'}
                      onChange={(e) => setFormValues({ ...formValues, department: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    >
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Oncology">Oncology</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Clinical Practice Experience (Yrs)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={60}
                      value={formValues.yearsOfExperience || 5}
                      onChange={(e) => setFormValues({ ...formValues, yearsOfExperience: parseInt(e.target.value) || 5 })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Clinical Availability Status</label>
                    <select
                      value={formValues.availability || 'Available'}
                      onChange={(e) => setFormValues({ ...formValues, availability: e.target.value as any })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    >
                      <option value="Available">Available</option>
                      <option value="Busy">Busy</option>
                      <option value="On Leave">On Leave</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Professional Email *</label>
                    <input
                      type="email"
                      required
                      value={formValues.email || ''}
                      onChange={(e) => setFormValues({ ...formValues, email: e.target.value })}
                      placeholder="e.g. j.doe@hospital.com"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">Contact Phone *</label>
                    <input
                      type="text"
                      required
                      value={formValues.phone || ''}
                      onChange={(e) => setFormValues({ ...formValues, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-semibold text-slate-500">Profile Photo URL</label>
                    <input
                      type="text"
                      value={formValues.profilePhoto || ''}
                      onChange={(e) => setFormValues({ ...formValues, profilePhoto: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl font-semibold text-slate-500 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    Save Specialist
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RETIRE CONFIRMATION DIALOG */}
      <AnimatePresence>
        {deletingDoctorId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setDeletingDoctorId(null)} className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs" />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-150 dark:border-slate-800 text-center z-10"
            >
              <div className="h-12 w-12 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Retire Specialist?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                You are removing this specialist from the active hospital caregiver roster. Patients under their care will need reassignment to on-duty physicians.
              </p>
              
              <div className="mt-5 flex items-center justify-center gap-2 text-xs">
                <button
                  onClick={() => setDeletingDoctorId(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteDoctor}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Confirm Retirement
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
