/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Printer, 
  FileSpreadsheet, 
  Download, 
  Award, 
  Activity, 
  CheckCircle, 
  BarChart2, 
  Clock, 
  PieChart as PieIcon,
  TrendingUp,
  SlidersHorizontal,
  Sparkles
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { Doctor, Patient, DBUser } from '../types';
import { DBStore } from '../lib/dbStore';

interface ReportsViewProps {
  currentUser: DBUser | null;
  doctors: Doctor[];
  patients: Patient[];
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

type ReportType = 'recovered_patients' | 'patients_under_treatment' | 'patients_by_disease' | 'patients_by_doctor' | 'doctor_performance' | 'monthly_recoveries';

export default function ReportsView({
  currentUser,
  doctors,
  patients,
  addToast
}: ReportsViewProps) {

  const analytics = DBStore.getAnalytics();
  const [activeReport, setActiveReport] = useState<ReportType>('doctor_performance');

  // Reports Definitions
  const reportsList = [
    { id: 'doctor_performance', label: 'Doctor Performance Rankings', icon: Award, desc: 'Caseloads, recoveries, and rating index' },
    { id: 'patients_by_disease', label: 'Patients by Disease Category', icon: PieIcon, desc: 'Distribution of diagnostic concentrations' },
    { id: 'recovered_patients', label: 'Recovered Patients Census', icon: CheckCircle, desc: 'Archived cases, duration, and caregivers' },
    { id: 'patients_under_treatment', label: 'Active Inpatient Workloads', icon: Activity, desc: 'Severe active therapeutic loops' },
    { id: 'patients_by_doctor', label: 'Patients by Assigned Specialist', icon: BarChart2, desc: 'Specialist round registries' },
    { id: 'monthly_recoveries', label: 'Monthly Recoveries Trends', icon: TrendingUp, desc: 'Chronological therapeutic healing speeds' },
  ];

  // Colors
  const COLORS = ['#2563eb', '#0d9488', '#0284c7', '#4f46e5', '#e11d48', '#b45309', '#7c3aed', '#ec4899'];

  // Prepared data for monthly recoveries trend
  const monthlyRecoveriesData = [
    { month: 'Jan', recoveries: 18, avgDays: 14 },
    { month: 'Feb', recoveries: 25, avgDays: 12 },
    { month: 'Mar', recoveries: 32, avgDays: 11 },
    { month: 'Apr', recoveries: 41, avgDays: 10 },
    { month: 'May', recoveries: 48, avgDays: 9 },
    { month: 'Jun', recoveries: 52, avgDays: 8 },
    { month: 'Jul', recoveries: analytics.recoveredPatients || 60, avgDays: analytics.averageTreatmentDuration || 10 },
  ];

  // 1. Recovered Patients data and summary stats
  const recoveredPatientsData = useMemo(() => {
    return patients.filter(p => p.currentStatus === 'Recovered');
  }, [patients]);

  // 2. Active Patients data
  const activePatientsData = useMemo(() => {
    return patients.filter(p => p.currentStatus === 'Under Treatment' || p.currentStatus === 'Critical');
  }, [patients]);

  // 3. Patients by Disease count list
  const patientsByDiseaseData = useMemo(() => {
    const map: Record<string, number> = {};
    patients.forEach(p => {
      if (p.disease) map[p.disease] = (map[p.disease] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [patients]);

  // 4. Patients by Doctor count list
  const patientsByDoctorData = useMemo(() => {
    return doctors.map(d => {
      const count = patients.filter(p => p.assignedDoctorId === d.id).length;
      return {
        name: d.fullName.split(' ').slice(1).join(' '), // Last name mostly
        fullName: d.fullName,
        specialization: d.specialization,
        count
      };
    });
  }, [doctors, patients]);

  // Triggering excel export
  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: any[][] = [];
    let filename = `apexcare_report_${activeReport}`;

    if (activeReport === 'doctor_performance') {
      headers = ['Doctor ID', 'Full Name', 'Department', 'Caseload Treated', 'Currently Assigned', 'Total Recoveries', 'Recovery Index (%)'];
      rows = analytics.doctorRankings.map(d => [d.id, d.fullName, d.department, d.patientsTreated, d.patientsCurrentlyAssigned, d.totalRecoveries, d.recoveryRate]);
    } else if (activeReport === 'patients_by_disease') {
      headers = ['Disease Diagnosis', 'Concentration Count'];
      rows = patientsByDiseaseData.map(d => [d.name, d.value]);
    } else if (activeReport === 'recovered_patients') {
      headers = ['Patient ID', 'Full Name', 'Age', 'Blood', 'Condition Disease', 'Healing Duration (Days)', 'Assigned Caregiver'];
      rows = recoveredPatientsData.map(p => [p.id, p.fullName, p.age, p.bloodGroup, p.disease, p.treatmentDuration || 'N/A', doctors.find(d => d.id === p.assignedDoctorId)?.fullName || 'N/A']);
    } else if (activeReport === 'patients_under_treatment') {
      headers = ['Patient ID', 'Full Name', 'Gender', 'Age', 'Disease Condition', 'Severity', 'Medicines Protocol'];
      rows = activePatientsData.map(p => [p.id, p.fullName, p.gender, p.age, p.disease, p.severity, p.medicines || 'N/A']);
    } else if (activeReport === 'patients_by_doctor') {
      headers = ['Doctor Name', 'Specialization', 'Total Round Caseloads Assigned'];
      rows = patientsByDoctorData.map(d => [d.fullName, d.specialization, d.count]);
    } else {
      headers = ['Month Profile', 'Clinical Recoveries Certified', 'Avg Diagnostic Loop Duration (Days)'];
      rows = monthlyRecoveriesData.map(d => [d.month, d.recoveries, d.avgDays]);
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Excel Export Ready', `Compiled clinical report downloaded successfully.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-5 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            Clinical Operations Reporting Engine
          </h2>
          <p className="text-xs text-slate-400">Generate, review, and export regulatory hospital performance dashboards</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportCSV}
            className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Excel Export
          </button>
          <button 
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer transition-colors"
          >
            <Printer className="h-4 w-4" />
            Print Report (PDF)
          </button>
        </div>
      </div>

      {/* Grid: Left selector sidebar, Right report visualizer content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Reports Navigation Sidebar */}
        <div className="space-y-3.5 no-print">
          <p className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-500 tracking-wider">Clinical Catalogs</p>
          <div className="space-y-2">
            {reportsList.map((rep) => {
              const Icon = rep.icon;
              const isActive = activeReport === rep.id;
              return (
                <button
                  key={rep.id}
                  onClick={() => setActiveReport(rep.id as any)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex gap-3 cursor-pointer ${
                    isActive 
                      ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 font-bold shadow-xs' 
                      : 'bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800/40 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <div className={`p-2 rounded-xl flex-shrink-0 ${isActive ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{rep.label}</p>
                    <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{rep.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Report Content Display Block */}
        <div className="lg:col-span-2 glass-panel p-6 border-slate-200/50 dark:border-slate-800/40 shadow-lg space-y-6 bg-white flex flex-col justify-between">
          <div>
            
            {/* Header branding in print layout */}
            <div className="hidden print-only text-center border-b pb-4 mb-4">
              <h1 className="text-xl font-black text-slate-900">APEXCARE CLINICAL PLATFORM REPORT</h1>
              <p className="text-[10px] text-slate-400">Generated: {new Date().toLocaleString()} • HIPAA Audit Regulatory Seal</p>
            </div>

            {/* Title & Desc */}
            <div className="border-b border-slate-150 dark:border-slate-800/60 pb-4">
              <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider font-mono">
                Active Clinical Dossier
              </span>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white mt-1">
                {reportsList.find(r => r.id === activeReport)?.label}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {reportsList.find(r => r.id === activeReport)?.desc}. System metrics are dynamically updated by caregiver loops.
              </p>
            </div>

            {/* VISUAL CHART COMPILER */}
            <div className="py-6 border-b border-slate-100 dark:border-slate-800/65 no-print">
              <div className="h-64">
                
                {/* 1. Doctor Performance Bar Chart */}
                {activeReport === 'doctor_performance' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.doctorRankings} margin={{ left: -25, right: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="fullName" stroke="#94a3b8" fontSize={10} tickFormatter={(v) => v.split(' ').slice(1).join(' ')} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                      <Legend fontSize={10} />
                      <Bar dataKey="recoveryRate" name="Recovery Efficiency (%)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="patientsTreated" name="Clinical Caseload Treated" fill="#0d9488" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}

                {/* 2. Patients by Disease Pie Chart */}
                {activeReport === 'patients_by_disease' && (
                  <div className="h-full flex flex-col sm:flex-row items-center justify-around">
                    <div className="h-44 w-44">
                      {patientsByDiseaseData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={patientsByDiseaseData}
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {patientsByDiseaseData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-xs text-slate-400">No diagnostic concentration registered</div>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {patientsByDiseaseData.slice(0, 5).map((d, i) => (
                        <div key={d.name} className="flex items-center gap-2">
                          <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-xs text-slate-600 dark:text-slate-350">{d.name}: <strong>{d.value} cases</strong></span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Recovered Patients trend visualizer or summary list */}
                {activeReport === 'recovered_patients' && (
                  <div className="h-full flex items-center justify-around bg-emerald-50/20 dark:bg-emerald-950/10 rounded-2xl p-6 border border-emerald-100/20 text-center">
                    <div className="space-y-2">
                      <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
                      <h4 className="font-extrabold text-slate-800 dark:text-white">Recovered Patients census Summary</h4>
                      <p className="text-xs text-slate-500 max-w-sm">
                        A total of <strong>{analytics.recoveredPatients} patients</strong> have completed full treatment courses and were successfully discharged under clinical supervision, representing an overall <strong>{analytics.overallRecoveryRate}% recovery rate</strong>.
                      </p>
                      <div className="pt-2 text-xs font-semibold text-teal-600 dark:text-teal-400">
                        Average Recovery Time Frame: {analytics.averageTreatmentDuration} Days
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Active Inpatient Workload Summary */}
                {activeReport === 'patients_under_treatment' && (
                  <div className="h-full flex items-center justify-around bg-blue-50/20 dark:bg-blue-950/10 rounded-2xl p-6 border border-blue-100/20 text-center">
                    <div className="space-y-2">
                      <Activity className="h-10 w-10 text-blue-500 mx-auto" />
                      <h4 className="font-extrabold text-slate-800 dark:text-white">Active Bed Workloads Summary</h4>
                      <p className="text-xs text-slate-500 max-w-sm">
                        Currently, <strong>{analytics.activePatients} clinical cases</strong> are actively monitored on inpatient wards, with <strong>{patients.filter(p => p.currentStatus === 'Critical').length} patients</strong> categorized under high severity.
                      </p>
                      <div className="pt-2 text-xs font-semibold text-rose-500">
                        Immediate clinician round escalations required: {patients.filter(p => p.currentStatus === 'Critical').length} cases
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Patients by Doctor Bar Chart */}
                {activeReport === 'patients_by_doctor' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={patientsByDoctorData} margin={{ left: -25, right: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                      <Bar dataKey="count" name="Patients Assigned" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}

                {/* 6. Monthly Recoveries Line Chart */}
                {activeReport === 'monthly_recoveries' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyRecoveriesData} margin={{ left: -25, right: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                      <Legend fontSize={10} />
                      <Line type="monotone" dataKey="recoveries" name="Recoveries Certified" stroke="#0d9488" strokeWidth={3} />
                      <Line type="monotone" dataKey="avgDays" name="Avg Treatment Loop (Days)" stroke="#e11d48" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                )}

              </div>
            </div>

            {/* COMPILED TABULAR DETAILS */}
            <div className="pt-6">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Report Ledger Roster</h4>
              <div className="overflow-x-auto border border-slate-150 dark:border-slate-800 rounded-xl">
                
                {/* 1. Doctor Rankings Ledger */}
                {activeReport === 'doctor_performance' && (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                        <th className="py-3 pl-4">Doctor ID</th>
                        <th className="py-3">Name</th>
                        <th className="py-3">Department</th>
                        <th className="py-3 text-center">Assigned Care</th>
                        <th className="py-3 text-center">Total Treated</th>
                        <th className="py-3 text-center">Recoveries</th>
                        <th className="py-3 pr-4 text-right">Recovery Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {analytics.doctorRankings.map((d, idx) => (
                        <tr key={d.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                          <td className="py-3 pl-4 font-mono font-bold text-slate-400">{d.id}</td>
                          <td className="py-3 font-semibold text-slate-800 dark:text-slate-100">
                            <span className="inline-block text-slate-300 font-bold mr-1.5">{idx + 1}.</span>
                            {d.fullName}
                          </td>
                          <td className="py-3 text-slate-500 font-medium">{d.department}</td>
                          <td className="py-3 text-center font-bold text-slate-700 dark:text-slate-300">{d.patientsCurrentlyAssigned}</td>
                          <td className="py-3 text-center text-slate-500">{d.patientsTreated}</td>
                          <td className="py-3 text-center text-emerald-500 font-bold">{d.totalRecoveries}</td>
                          <td className="py-3 pr-4 text-right font-black text-blue-600 dark:text-blue-400">{d.recoveryRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 2. Disease breakdown Ledger */}
                {activeReport === 'patients_by_disease' && (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                        <th className="py-3 pl-4">Disease / Medical Diagnosis</th>
                        <th className="py-3 pr-4 text-right">Concentration Case Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {patientsByDiseaseData.map((d) => (
                        <tr key={d.name} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                          <td className="py-3 pl-4 font-semibold text-slate-800 dark:text-slate-200">{d.name}</td>
                          <td className="py-3 pr-4 text-right font-black text-slate-700 dark:text-slate-300">{d.value} Cases</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 3. Recovered Patients Ledger */}
                {activeReport === 'recovered_patients' && (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                        <th className="py-3 pl-4">ID</th>
                        <th className="py-3">Name</th>
                        <th className="py-3">Age/Sex</th>
                        <th className="py-3">Blood</th>
                        <th className="py-3">Resolved Condition</th>
                        <th className="py-3 text-center">Duration</th>
                        <th className="py-3 pr-4 text-right font-semibold">Discharge Supervisor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {recoveredPatientsData.length > 0 ? (
                        recoveredPatientsData.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                            <td className="py-3 pl-4 font-mono font-bold text-slate-400">{p.id}</td>
                            <td className="py-3 font-semibold text-slate-800 dark:text-slate-100">{p.fullName}</td>
                            <td className="py-3 text-slate-500 font-medium">{p.age} • {p.gender}</td>
                            <td className="py-3 font-bold text-rose-500">{p.bloodGroup}</td>
                            <td className="py-3 font-medium text-slate-600 dark:text-slate-400">{p.disease}</td>
                            <td className="py-3 text-center text-emerald-500 font-bold">{p.treatmentDuration || 'N/A'} Days</td>
                            <td className="py-3 pr-4 text-right text-slate-600 font-medium">{p.recoveredBy || 'Medical Staff'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-slate-400 italic">No recovered patients logged.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}

                {/* 4. Active Patients Ledger */}
                {activeReport === 'patients_under_treatment' && (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                        <th className="py-3 pl-4">ID</th>
                        <th className="py-3">Name</th>
                        <th className="py-3">Age/Sex</th>
                        <th className="py-3">Condition Disease</th>
                        <th className="py-3">Severity</th>
                        <th className="py-3 pr-4 text-right">Care Specialist</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {activePatientsData.map((p) => {
                        let sevColor = 'text-slate-400';
                        if (p.severity === 'Critical') sevColor = 'text-rose-500 font-bold';
                        if (p.severity === 'High') sevColor = 'text-amber-500 font-semibold';

                        return (
                          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                            <td className="py-3 pl-4 font-mono font-bold text-slate-400">{p.id}</td>
                            <td className="py-3 font-semibold text-slate-800 dark:text-slate-100">{p.fullName}</td>
                            <td className="py-3 text-slate-500 font-medium">{p.age} • {p.gender}</td>
                            <td className="py-3 font-medium text-slate-600 dark:text-slate-400">{p.disease}</td>
                            <td className="py-3">
                              <span className={`text-[10px] uppercase font-bold ${sevColor}`}>
                                {p.severity}
                              </span>
                            </td>
                            <td className="py-3 pr-4 text-right text-slate-600 font-medium">
                              {doctors.find(d => d.id === p.assignedDoctorId)?.fullName || 'Unassigned'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {/* 5. Patients by Doctor Ledger */}
                {activeReport === 'patients_by_doctor' && (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                        <th className="py-3 pl-4">Doctor Practitioner</th>
                        <th className="py-3">Expert Specialization</th>
                        <th className="py-3 pr-4 text-right">Clinical Round Workload</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {patientsByDoctorData.map((d) => (
                        <tr key={d.fullName} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                          <td className="py-3 pl-4 font-semibold text-slate-800 dark:text-slate-100">{d.fullName}</td>
                          <td className="py-3 text-slate-500 font-medium">{d.specialization}</td>
                          <td className="py-3 pr-4 text-right font-black text-slate-700 dark:text-slate-300">{d.count} Cases assigned</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 6. Monthly recoveries Ledger */}
                {activeReport === 'monthly_recoveries' && (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                        <th className="py-3 pl-4">Calendar Month</th>
                        <th className="py-3 text-center">Certified Clinical Recoveries</th>
                        <th className="py-3 pr-4 text-right">Avg Treatment Loop Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {monthlyRecoveriesData.map((d) => (
                        <tr key={d.month} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                          <td className="py-3 pl-4 font-bold text-slate-800 dark:text-slate-200">{d.month} 2026</td>
                          <td className="py-3 text-center font-bold text-emerald-500">{d.recoveries} cases</td>
                          <td className="py-3 pr-4 text-right text-slate-600 font-semibold">{d.avgDays} Days diagnose-to-discharge</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

              </div>
            </div>

          </div>

          {/* Report Footer audit stamp */}
          <div className="pt-6 border-t border-slate-150 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center sm:justify-between text-[10px] text-slate-400 gap-2 mt-6">
            <span>HIPAA Clinical Audit Stream Verification: <strong>0x889FCAED2390</strong></span>
            <span>ApexCare Medical Analytics • Confidential Patient Dossier</span>
          </div>
        </div>

      </div>
    </div>
  );
}
