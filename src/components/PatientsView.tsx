/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Trash2, 
  Edit, 
  Download, 
  Printer, 
  X, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  Droplet,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Lock,
  Stethoscope,
  Info,
  Clock,
  Clock9,
  FileSpreadsheet,
  Activity
} from 'lucide-react';
import { Patient, Doctor, DBUser, PatientHistoryRecord } from '../types';
import { DBStore } from '../lib/dbStore';

interface PatientsViewProps {
  currentUser: DBUser | null;
  doctors: Doctor[];
  patients: Patient[];
  selectedPatientId?: string;
  onClearSelectedPatient: () => void;
  onSelectDoctor: (doctorId: string) => void;
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
  refreshData: () => void;
  autoOpenCreate?: boolean;
}

export default function PatientsView({
  currentUser,
  doctors,
  patients,
  selectedPatientId,
  onClearSelectedPatient,
  onSelectDoctor,
  addToast,
  refreshData,
  autoOpenCreate
}: PatientsViewProps) {

  const isAdmin = currentUser?.role === 'Admin';

  // State managers
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Advanced Filter state
  const [filterDisease, setFilterDisease] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterAge, setFilterAge] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterDept, setFilterDept] = useState('');

  // Sorting & Pagination
  const [sortField, setSortField] = useState<keyof Patient>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Drawer / Modals
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletingPatientId, setDeletingPatientId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states (Combine for create/edit)
  const [formValues, setFormValues] = useState<Partial<Patient>>({
    fullName: '',
    gender: 'Male',
    age: 30,
    dob: '',
    phone: '',
    email: '',
    address: '',
    bloodGroup: 'O+',
    disease: '',
    diseaseDescription: '',
    severity: 'Medium',
    dateDiagnosed: new Date().toISOString().split('T')[0],
    treatmentStarted: new Date().toISOString().split('T')[0],
    currentStatus: 'Under Treatment',
    assignedDoctorId: doctors[0]?.id || '',
    medicines: '',
    surgery: '',
    therapy: '',
    followUpDate: '',
    notes: '',
  });

  // Unique list values for filter dropdowns
  const uniqueDiseases = useMemo(() => Array.from(new Set(patients.map(p => p.disease).filter(Boolean))), [patients]);
  const uniqueDepts = useMemo(() => Array.from(new Set(doctors.map(d => d.department).filter(Boolean))), [doctors]);

  // Handle outside selections (from other tabs like Dashboard click)
  React.useEffect(() => {
    if (selectedPatientId) {
      const found = patients.find(p => p.id === selectedPatientId);
      if (found) {
        setViewingPatient(found);
      }
      onClearSelectedPatient(); // Clear parent ref once handled
    }
  }, [selectedPatientId, patients]);

  // Handle automatic creation modal trigger on route match
  React.useEffect(() => {
    if (autoOpenCreate) {
      setShowAddModal(true);
    }
  }, [autoOpenCreate]);

  // Sorting logic
  const handleSort = (field: keyof Patient) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filter & Search Engine
  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      // Global text search match
      const docName = doctors.find(d => d.id === p.assignedDoctorId)?.fullName || '';
      const docSpecialty = doctors.find(d => d.id === p.assignedDoctorId)?.specialization || '';
      
      const searchStr = `${p.fullName} ${p.id} ${p.disease} ${docName} ${docSpecialty} ${p.phone}`.toLowerCase();
      const textMatch = searchStr.includes(searchTerm.toLowerCase());

      // Detailed filters
      const diseaseMatch = !filterDisease || p.disease === filterDisease;
      const doctorMatch = !filterDoctor || p.assignedDoctorId === filterDoctor;
      const statusMatch = !filterStatus || p.currentStatus === filterStatus;
      const genderMatch = !filterGender || p.gender === filterGender;
      
      let ageMatch = true;
      if (filterAge === 'pediatric') ageMatch = p.age < 18;
      else if (filterAge === 'adult') ageMatch = p.age >= 18 && p.age < 65;
      else if (filterAge === 'geriatric') ageMatch = p.age >= 65;

      let deptMatch = true;
      if (filterDept) {
        const assignedDoc = doctors.find(d => d.id === p.assignedDoctorId);
        deptMatch = assignedDoc?.department === filterDept;
      }

      return textMatch && diseaseMatch && doctorMatch && statusMatch && genderMatch && ageMatch && deptMatch;
    }).sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDirection === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      }
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      return 0;
    });
  }, [patients, doctors, searchTerm, filterDisease, filterDoctor, filterStatus, filterAge, filterGender, filterDept, sortField, sortDirection]);

  // Paginated patients list
  const paginatedPatients = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPatients.slice(start, start + itemsPerPage);
  }, [filteredPatients, currentPage]);

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage) || 1;

  // Handle CRUD submissions
  const handleOpenAddModal = () => {
    if (!isAdmin) {
      addToast('warning', 'Access Restricted', 'Your Clinician account has View-Only access to patient profiles.');
      return;
    }
    setFormValues({
      fullName: '',
      gender: 'Male',
      age: 30,
      dob: '',
      phone: '',
      email: '',
      address: '',
      bloodGroup: 'O+',
      disease: '',
      diseaseDescription: '',
      severity: 'Medium',
      dateDiagnosed: new Date().toISOString().split('T')[0],
      treatmentStarted: new Date().toISOString().split('T')[0],
      currentStatus: 'Under Treatment',
      assignedDoctorId: doctors[0]?.id || '',
      medicines: '',
      surgery: '',
      therapy: '',
      followUpDate: '',
      notes: '',
    });
    setEditingPatient(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (p: Patient, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) {
      addToast('warning', 'Access Restricted', 'Only Administrators can write or modify patient charts.');
      return;
    }
    setEditingPatient(p);
    setFormValues(p);
    setShowAddModal(true);
  };

  const handleSavePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValues.fullName || !formValues.disease || !formValues.assignedDoctorId) {
      addToast('error', 'Form Error', 'Please complete all required clinical indicators (*).');
      return;
    }

    try {
      if (editingPatient) {
        // Edit mode
        const updated: Patient = {
          ...editingPatient,
          ...formValues
        } as Patient;
        
        // Handle recovery details if current status transitioned to Recovered
        if (updated.currentStatus === 'Recovered' && editingPatient.currentStatus !== 'Recovered') {
          const doc = doctors.find(d => d.id === updated.assignedDoctorId);
          updated.recoveredBy = doc ? doc.fullName : 'Hospital Team';
          updated.recoveryDate = new Date().toISOString().split('T')[0];
          // Calculate realistic duration between dateDiagnosed and recoveryDate
          const diffTime = Math.abs(new Date(updated.recoveryDate).getTime() - new Date(updated.dateDiagnosed).getTime());
          updated.treatmentDuration = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 10;
        }

        await DBStore.updatePatient(updated);
        addToast('success', 'Chart Saved', `Patient record for ${updated.fullName} was updated successfully.`);
      } else {
        // Create mode
        await DBStore.createPatient(formValues as Omit<Patient, 'id'>);
        addToast('success', 'Admission Finalized', `New patient ${formValues.fullName} registered under clinical care.`);
      }
      setShowAddModal(false);
      setEditingPatient(null);
      refreshData();
    } catch (err: any) {
      addToast('error', 'Operation Failed', err.message);
    }
  };

  const handleDeletePatient = async () => {
    if (!deletingPatientId) return;
    try {
      await DBStore.deletePatient(deletingPatientId);
      addToast('success', 'Chart Archived', 'The patient record was deleted from active registry databases.');
      setDeletingPatientId(null);
      refreshData();
    } catch (err: any) {
      addToast('error', 'Archiving Failed', err.message);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Patient ID', 'Full Name', 'Gender', 'Age', 'Blood Group', 'Disease', 'Severity', 'Admission Status', 'Assigned Doctor'];
    const rows = filteredPatients.map(p => {
      const doc = doctors.find(d => d.id === p.assignedDoctorId);
      return [
        p.id,
        `"${p.fullName}"`,
        p.gender,
        p.age,
        p.bloodGroup,
        `"${p.disease}"`,
        p.severity,
        p.currentStatus,
        `"${doc ? doc.fullName : 'Unassigned'}"`
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `apexcare_patients_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Export Completed', `${filteredPatients.length} patient records exported to Excel CSV.`);
  };

  // Print clinical view
  const handlePrint = () => {
    window.print();
  };

  // History Event Icon Helper
  const getEventIcon = (type: PatientHistoryRecord['type']) => {
    let bg = 'bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400';
    if (type === 'Diagnosis') bg = 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400';
    if (type === 'Recovered') bg = 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400';
    if (type === 'Medicine Updated') bg = 'bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400';
    if (type === 'Discharged') bg = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    return bg;
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {/* Header operations */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            Clinical Patient Registry
            {!isAdmin && (
              <span className="flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                <Lock className="h-2.5 w-2.5" /> Read-Only
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-400">Search, filter, and track inpatient therapeutic progress loops</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Export and Print Triggers */}
          <button 
            onClick={handleExportCSV}
            className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export registry"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            CSV
          </button>
          <button 
            onClick={handlePrint}
            className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Print list"
          >
            <Printer className="h-4 w-4 text-slate-400" />
            Print
          </button>

          {/* Add Patient Trigger */}
          <button
            onClick={handleOpenAddModal}
            className={`px-4 py-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer transition-all ${
              !isAdmin ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Plus className="h-4 w-4" />
            Admit Patient
          </button>
        </div>
      </div>

      {/* Control bar (Search + Filter toggler) */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search by ID, Name, Diagnosed Disease, Specialist, or Phone..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')} 
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-2.5 bg-white dark:bg-slate-900 border rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
            showFilters 
              ? 'border-blue-500 text-blue-600 bg-blue-50/20 dark:bg-slate-800' 
              : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Clinical Filters
          {(filterDisease || filterDoctor || filterStatus || filterAge || filterGender || filterDept) && (
            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
          )}
        </button>
      </div>

      {/* Advanced Filter Collapsible Section */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-slate-50 dark:bg-slate-900/30 p-4 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 text-xs"
          >
            {/* Status */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Admission Status</label>
              <select
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="Under Treatment">Under Treatment</option>
                <option value="Recovered">Recovered</option>
                <option value="Critical">Critical</option>
                <option value="Discharged">Discharged</option>
              </select>
            </div>

            {/* Disease */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Diagnosed Disease</label>
              <select
                value={filterDisease}
                onChange={(e) => { setFilterDisease(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Diseases</option>
                {uniqueDiseases.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Doctor */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Specialist Caregiver</label>
              <select
                value={filterDoctor}
                onChange={(e) => { setFilterDoctor(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Specialists</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.fullName}</option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Hospital Department</label>
              <select
                value={filterDept}
                onChange={(e) => { setFilterDept(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Departments</option>
                {uniqueDepts.map(dp => (
                  <option key={dp} value={dp}>{dp}</option>
                ))}
              </select>
            </div>

            {/* Age cohort */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Age Cohort</label>
              <select
                value={filterAge}
                onChange={(e) => { setFilterAge(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Cohorts</option>
                <option value="pediatric">Pediatric (&lt;18)</option>
                <option value="adult">Adult (18-64)</option>
                <option value="geriatric">Geriatric (&gt;=65)</option>
              </select>
            </div>

            {/* Gender */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Gender Identity</label>
              <select
                value={filterGender}
                onChange={(e) => { setFilterGender(e.target.value); setCurrentPage(1); }}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            <div className="col-span-2 md:col-span-3 xl:col-span-6 flex justify-end">
              <button
                onClick={() => {
                  setFilterStatus('');
                  setFilterDisease('');
                  setFilterDoctor('');
                  setFilterDept('');
                  setFilterAge('');
                  setFilterGender('');
                }}
                className="text-blue-600 hover:text-blue-500 font-bold hover:underline py-1 cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Table Content */}
      <div className="glass-panel overflow-hidden border-slate-200/50 dark:border-slate-800/40 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                <th className="py-3.5 pl-4 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('id')}>
                  Patient ID {sortField === 'id' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('fullName')}>
                  Name {sortField === 'fullName' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('age')}>
                  Age/Sex {sortField === 'age' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('bloodGroup')}>
                  Blood {sortField === 'bloodGroup' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('disease')}>
                  Disease {sortField === 'disease' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('severity')}>
                  Severity {sortField === 'severity' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5 cursor-pointer select-none hover:text-slate-600" onClick={() => handleSort('currentStatus')}>
                  Clinical Status {sortField === 'currentStatus' && (sortDirection === 'asc' ? '▲' : '▼')}
                </th>
                <th className="py-3.5">Assigned Specialist</th>
                {isAdmin && <th className="py-3.5 pr-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
              {paginatedPatients.length > 0 ? (
                paginatedPatients.map((pat) => {
                  let statusBg = 'bg-slate-100 text-slate-500 dark:bg-slate-800';
                  if (pat.currentStatus === 'Recovered') statusBg = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/40';
                  if (pat.currentStatus === 'Under Treatment') statusBg = 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/40';
                  if (pat.currentStatus === 'Critical') statusBg = 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/40';
                  if (pat.currentStatus === 'Discharged') statusBg = 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200/40';

                  let severityColor = 'text-slate-400';
                  if (pat.severity === 'Critical') severityColor = 'text-rose-500 font-bold';
                  if (pat.severity === 'High') severityColor = 'text-amber-500 font-semibold';
                  if (pat.severity === 'Medium') severityColor = 'text-blue-500';

                  const assocDoc = doctors.find(d => d.id === pat.assignedDoctorId);

                  return (
                    <tr 
                      key={pat.id} 
                      onClick={() => setViewingPatient(pat)}
                      className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-xs transition-colors cursor-pointer"
                    >
                      <td className="py-4 pl-4 font-mono font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                        {pat.id}
                      </td>
                      <td className="py-4 font-bold text-slate-800 dark:text-slate-100 hover:underline">
                        {pat.fullName}
                      </td>
                      <td className="py-4 font-medium text-slate-500">
                        {pat.age} yrs • {pat.gender}
                      </td>
                      <td className="py-4">
                        <span className="inline-flex items-center gap-0.5 text-rose-500 font-bold bg-rose-50 dark:bg-rose-950/30 px-1.5 py-0.5 rounded text-[10px]">
                          <Droplet className="h-3 w-3 fill-rose-500 text-rose-500" />
                          {pat.bloodGroup}
                        </span>
                      </td>
                      <td className="py-4 font-medium text-slate-700 dark:text-slate-300">
                        {pat.disease}
                      </td>
                      <td className="py-4">
                        <span className={`text-[10px] uppercase font-bold tracking-wider ${severityColor}`}>
                          {pat.severity}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBg}`}>
                          {pat.currentStatus}
                        </span>
                      </td>
                      <td className="py-4">
                        {assocDoc ? (
                          <div className="flex items-center gap-2">
                            <img src={assocDoc.profilePhoto} alt={assocDoc.fullName} className="h-6 w-6 rounded-full object-cover border border-slate-200" referrerPolicy="no-referrer" />
                            <span 
                              onClick={(e) => { e.stopPropagation(); onSelectDoctor(assocDoc.id); }}
                              className="font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline cursor-pointer"
                            >
                              {assocDoc.fullName}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[10px]">Unassigned</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => handleOpenEditModal(pat, e)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 rounded-lg cursor-pointer"
                              title="Edit patient chart"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setDeletingPatientId(pat.id); }}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 rounded-lg cursor-pointer"
                              title="Archive record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={isAdmin ? 9 : 8} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <SlidersHorizontal className="h-8 w-8 text-slate-300" />
                      <p className="font-semibold text-sm">No matched patient records</p>
                      <p className="text-xs">Try clearing some filtering options or active search query.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Showing <strong className="text-slate-600 dark:text-slate-300">{filteredPatients.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</strong> to{' '}
            <strong className="text-slate-600 dark:text-slate-300">
              {Math.min(currentPage * itemsPerPage, filteredPatients.length)}
            </strong>{' '}
            of <strong className="text-slate-600 dark:text-slate-300">{filteredPatients.length}</strong> active cases
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs px-3 font-semibold text-slate-500">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW PATIENT TIMELINE DRAWER */}
      <AnimatePresence>
        {viewingPatient && (
          <div className="fixed inset-0 z-50 flex justify-end no-print">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingPatient(null)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-950 shadow-2xl h-full flex flex-col z-10"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between bg-slate-50 dark:bg-gradient-to-r dark:from-slate-900 dark:to-slate-950">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
                    {viewingPatient.fullName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{viewingPatient.fullName}</h3>
                    <p className="text-xs text-slate-400 font-mono">Case Registry ID: {viewingPatient.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setViewingPatient(null)}
                  className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Clinical Metadata Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-blue-50/20 dark:bg-slate-900/40 p-4 border border-blue-100/30 dark:border-slate-800/20 rounded-2xl">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5 inline-block">
                      {viewingPatient.currentStatus}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Severity</p>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5 inline-block">
                      {viewingPatient.severity}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Blood Group</p>
                    <span className="text-xs font-black text-rose-500 mt-0.5 inline-block">
                      {viewingPatient.bloodGroup}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Age / Sex</p>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5 inline-block">
                      {viewingPatient.age} Yrs • {viewingPatient.gender}
                    </span>
                  </div>
                </div>

                {/* Grid Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Personal Block */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 dark:border-slate-800 pb-1.5">Personal Identity</h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        <span>DOB: {viewingPatient.dob}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <Phone className="h-4 w-4 text-slate-400" />
                        <span>Phone: {viewingPatient.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <Mail className="h-4 w-4 text-slate-400" />
                        <span>Email: {viewingPatient.email}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                        <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                        <span>Address: {viewingPatient.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Medical Diagnosis Block */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 dark:border-slate-800 pb-1.5">Diagnosis Profile</h4>
                    <div className="space-y-1.5 text-xs">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{viewingPatient.disease}</p>
                      <p className="text-slate-500 leading-relaxed dark:text-slate-400 text-[11px]">{viewingPatient.diseaseDescription}</p>
                      <div className="pt-2 flex items-center gap-2 text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-blue-500" />
                        <span>Diagnosed: {viewingPatient.dateDiagnosed}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Treatment details */}
                <div className="glass-panel p-4 border-slate-200/50 dark:border-slate-800/40 space-y-3.5 bg-slate-50/50 dark:bg-slate-900/30">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-blue-500" />
                    Clinical Treatment Plan
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-slate-400 text-[10px] uppercase">Prescription Meds</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300 mt-1 leading-relaxed text-[11px]">{viewingPatient.medicines || 'None prescribed'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-400 text-[10px] uppercase">Surgical Care</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300 mt-1 leading-relaxed text-[11px]">{viewingPatient.surgery || 'No surgical intervention'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-400 text-[10px] uppercase">Therapy Rounds</p>
                      <p className="font-medium text-slate-700 dark:text-slate-300 mt-1 leading-relaxed text-[11px]">{viewingPatient.therapy || 'None scheduled'}</p>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t border-slate-200/30 dark:border-slate-800/20 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                    {viewingPatient.followUpDate && (
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-teal-500" />
                        <span>Next Follow-up: <strong>{viewingPatient.followUpDate}</strong></span>
                      </div>
                    )}
                    {viewingPatient.treatmentDuration && (
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Clock9 className="h-3.5 w-3.5 text-indigo-500" />
                        <span>Treatment Duration: <strong>{viewingPatient.treatmentDuration} Days</strong></span>
                      </div>
                    )}
                    {viewingPatient.recoveredBy && (
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Stethoscope className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Recovered By: <strong>{viewingPatient.recoveredBy}</strong></span>
                      </div>
                    )}
                  </div>
                </div>

                {/* CLINICAL TIMELINE (HISTORIES) */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 dark:border-slate-800 pb-1.5 flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-blue-500" />
                    Clinical History Timeline
                  </h4>
                  
                  <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 space-y-6">
                    {DBStore.getHistoryForPatient(viewingPatient.id).map((h) => {
                      const iconBg = getEventIcon(h.type);
                      return (
                        <div key={h.id} className="relative text-xs">
                          {/* Event bullet */}
                          <div className={`absolute -left-[31px] top-0.5 h-4 w-4 rounded-full border border-white dark:border-slate-950 flex items-center justify-center p-0.5 ${iconBg}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-800 dark:text-slate-100">{h.title}</span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {h.date} • {h.time}
                              </span>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                              {h.description}
                            </p>
                            <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full">
                              {h.type}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Notes Block */}
                {viewingPatient.notes && (
                  <div className="p-4 bg-amber-50/20 border border-amber-200/20 dark:border-amber-900/10 dark:bg-amber-950/10 rounded-xl text-xs space-y-1">
                    <p className="font-bold text-amber-700 dark:text-amber-400 uppercase text-[10px]">Clinical Rounds Notes</p>
                    <p className="text-slate-600 dark:text-slate-350 leading-relaxed italic">{viewingPatient.notes}</p>
                  </div>
                )}
              </div>

              {/* Drawer footer */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-850 flex justify-between bg-slate-50 dark:bg-slate-900/60">
                <button
                  onClick={() => setViewingPatient(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-100 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Close Chart
                </button>
                {isAdmin && (
                  <button
                    onClick={(e) => {
                      const p = viewingPatient;
                      setViewingPatient(null);
                      handleOpenEditModal(p, e);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10"
                  >
                    <Edit className="h-4 w-4" />
                    Modify Chart
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD/EDIT PATIENT MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            />
            
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200/50 dark:border-slate-800/60"
            >
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {editingPatient ? `Modify Patient Chart: ${editingPatient.fullName}` : 'Admit New Patient'}
                  </h3>
                  <p className="text-xs text-slate-400">Complete the registered clinical medical record fields</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-slate-150 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Form Content */}
              <form onSubmit={handleSavePatient} className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* 1. Personal Section */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-blue-50 dark:border-slate-800 pb-1">
                    Personal Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formValues.fullName || ''}
                        onChange={(e) => setFormValues({ ...formValues, fullName: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Gender *</label>
                      <select
                        value={formValues.gender || 'Male'}
                        onChange={(e) => setFormValues({ ...formValues, gender: e.target.value as any })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Age *</label>
                      <input
                        type="number"
                        required
                        min={0}
                        max={130}
                        value={formValues.age || 30}
                        onChange={(e) => setFormValues({ ...formValues, age: parseInt(e.target.value) || 30 })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Date of Birth</label>
                      <input
                        type="date"
                        value={formValues.dob || ''}
                        onChange={(e) => setFormValues({ ...formValues, dob: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Blood Group</label>
                      <select
                        value={formValues.bloodGroup || 'O+'}
                        onChange={(e) => setFormValues({ ...formValues, bloodGroup: e.target.value as any })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      >
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Phone *</label>
                      <input
                        type="tel"
                        required
                        value={formValues.phone || ''}
                        onChange={(e) => setFormValues({ ...formValues, phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-1">
                      <label className="font-semibold text-slate-500">Email</label>
                      <input
                        type="email"
                        value={formValues.email || ''}
                        onChange={(e) => setFormValues({ ...formValues, email: e.target.value })}
                        placeholder="john@example.com"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-slate-500">Residential Address</label>
                      <input
                        type="text"
                        value={formValues.address || ''}
                        onChange={(e) => setFormValues({ ...formValues, address: e.target.value })}
                        placeholder="123 Care Lane, Health Town"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Medical Section */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-blue-50 dark:border-slate-800 pb-1">
                    Medical Diagnosis Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Admitted Disease / Condition *</label>
                      <input
                        type="text"
                        required
                        value={formValues.disease || ''}
                        onChange={(e) => setFormValues({ ...formValues, disease: e.target.value })}
                        placeholder="e.g. Lobar Pneumonia"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Condition Severity *</label>
                      <select
                        value={formValues.severity || 'Medium'}
                        onChange={(e) => setFormValues({ ...formValues, severity: e.target.value as any })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Clinical Status *</label>
                      <select
                        value={formValues.currentStatus || 'Under Treatment'}
                        onChange={(e) => setFormValues({ ...formValues, currentStatus: e.target.value as any })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      >
                        <option value="Under Treatment">Under Treatment</option>
                        <option value="Recovered">Recovered</option>
                        <option value="Critical">Critical</option>
                        <option value="Discharged">Discharged</option>
                      </select>
                    </div>
                    <div className="space-y-1 md:col-span-3">
                      <label className="font-semibold text-slate-500">Disease / Clinical Condition Description</label>
                      <textarea
                        rows={2}
                        value={formValues.diseaseDescription || ''}
                        onChange={(e) => setFormValues({ ...formValues, diseaseDescription: e.target.value })}
                        placeholder="Clinical remarks on symptoms, complications, or assessments..."
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Diagnosis Date</label>
                      <input
                        type="date"
                        value={formValues.dateDiagnosed || ''}
                        onChange={(e) => setFormValues({ ...formValues, dateDiagnosed: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Treatment Started Date</label>
                      <input
                        type="date"
                        value={formValues.treatmentStarted || ''}
                        onChange={(e) => setFormValues({ ...formValues, treatmentStarted: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Assigned Care Specialist *</label>
                      <select
                        value={formValues.assignedDoctorId || ''}
                        required
                        onChange={(e) => setFormValues({ ...formValues, assignedDoctorId: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      >
                        <option value="">Select a Doctor</option>
                        {doctors.map(d => (
                          <option key={d.id} value={d.id}>{d.fullName} ({d.specialization})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Treatment plan */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-blue-50 dark:border-slate-800 pb-1">
                    Therapeutic & Treatment Plan
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Prescribed Medicines</label>
                      <input
                        type="text"
                        value={formValues.medicines || ''}
                        onChange={(e) => setFormValues({ ...formValues, medicines: e.target.value })}
                        placeholder="e.g. Paracetamol 500mg, Amoxicillin 1g"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Surgical Procedures</label>
                      <input
                        type="text"
                        value={formValues.surgery || ''}
                        onChange={(e) => setFormValues({ ...formValues, surgery: e.target.value })}
                        placeholder="e.g. Laparoscopic Appendectomy"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Clinical Physical Therapy</label>
                      <input
                        type="text"
                        value={formValues.therapy || ''}
                        onChange={(e) => setFormValues({ ...formValues, therapy: e.target.value })}
                        placeholder="e.g. Nebulizer rounds, Chest therapy"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-500">Next Follow-up Date</label>
                      <input
                        type="date"
                        value={formValues.followUpDate || ''}
                        onChange={(e) => setFormValues({ ...formValues, followUpDate: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-slate-500">Rounds Clinical Notes</label>
                      <textarea
                        rows={2}
                        value={formValues.notes || ''}
                        onChange={(e) => setFormValues({ ...formValues, notes: e.target.value })}
                        placeholder="Internal notes regarding dietary guidelines, monitoring frequency..."
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-lg focus:outline-none focus:border-blue-500 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl font-semibold hover:bg-slate-100 text-slate-600 dark:text-slate-400 cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    {editingPatient ? 'Save Changes' : 'Confirm Admission'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRM DELETE DIALOG */}
      <AnimatePresence>
        {deletingPatientId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
            <div onClick={() => setDeletingPatientId(null)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-150 dark:border-slate-800 text-center z-10"
            >
              <div className="h-12 w-12 rounded-full bg-rose-50 dark:bg-rose-950/30 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Delete Patient Record?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed dark:text-slate-450">
                You are about to delete this clinical record from active databases. This operation is irreversible and will purge corresponding medical history logs, schedules, and treatment reports.
              </p>
              
              <div className="mt-6 flex items-center justify-center gap-2 text-xs">
                <button
                  onClick={() => setDeletingPatientId(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-855 text-slate-600 dark:text-slate-400 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeletePatient}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md shadow-rose-500/10 cursor-pointer"
                >
                  Archive Permanently
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
