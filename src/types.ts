/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'User';

export interface DBUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}

export interface Doctor {
  id: string;
  fullName: string;
  profilePhoto: string;
  qualification: string;
  specialization: string;
  department: string;
  yearsOfExperience: number;
  email: string;
  phone: string;
  patientsTreated: number;
  patientsCurrentlyAssigned: number;
  totalRecoveries: number;
  recoveryRate: number; // Percentage, e.g., 94
  availability: 'Available' | 'Busy' | 'On Leave';
}

export interface Patient {
  id: string;
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  age: number;
  dob: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  disease: string;
  diseaseDescription: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  dateDiagnosed: string;
  treatmentStarted: string;
  currentStatus: 'Under Treatment' | 'Recovered' | 'Critical' | 'Discharged';
  assignedDoctorId: string;
  medicines: string;
  surgery: string;
  therapy: string;
  followUpDate: string;
  recoveredBy?: string; // Doctor's name who handled the recovery
  recoveryDate?: string;
  treatmentDuration?: number; // In days
  notes: string;
}

export interface PatientHistoryRecord {
  id: string;
  patientId: string;
  type: 'Diagnosis' | 'Treatment Started' | 'Medicine Updated' | 'Follow-up' | 'Recovered' | 'Status Changed' | 'Discharged' | 'Critical Alert';
  title: string;
  description: string;
  date: string;
  time: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  type: string; // e.g. "General Checkup", "Cardiology Review", "Therapy Session", "Surgical Prep"
}

export interface HospitalNotification {
  id: string;
  type: 'patient_added' | 'patient_updated' | 'treatment_completed' | 'patient_recovered' | 'doctor_added';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface RecentActivity {
  id: string;
  user: string;
  role: UserRole;
  action: string;
  target: string;
  timestamp: string;
  type: 'create' | 'update' | 'delete' | 'auth';
}
