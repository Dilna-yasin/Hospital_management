/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Doctor, Patient, PatientHistoryRecord, Appointment, HospitalNotification, RecentActivity, UserRole, DBUser } from '../types';

// Seed data for Doctors
const SEED_DOCTORS: Doctor[] = [
  {
    id: "DOC-2026-001",
    fullName: "Dr. Sarah Jenkins",
    profilePhoto: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300",
    qualification: "MD, FACC (Cardiology)",
    specialization: "Cardiologist",
    department: "Cardiology",
    yearsOfExperience: 14,
    email: "s.jenkins@hospital.com",
    phone: "+1 (555) 234-5678",
    patientsTreated: 1420,
    patientsCurrentlyAssigned: 4,
    totalRecoveries: 1380,
    recoveryRate: 97,
    availability: "Available"
  },
  {
    id: "DOC-2026-002",
    fullName: "Dr. James Carter",
    profilePhoto: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
    qualification: "MD, Ph.D. (Neurology)",
    specialization: "Neurologist",
    department: "Neurology",
    yearsOfExperience: 18,
    email: "j.carter@hospital.com",
    phone: "+1 (555) 345-6789",
    patientsTreated: 950,
    patientsCurrentlyAssigned: 3,
    totalRecoveries: 890,
    recoveryRate: 93,
    availability: "Busy"
  },
  {
    id: "DOC-2026-003",
    fullName: "Dr. Elena Rostova",
    profilePhoto: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=300",
    qualification: "MD, DCH (Pediatrics)",
    specialization: "Pediatrician",
    department: "Pediatrics",
    yearsOfExperience: 9,
    email: "e.rostova@hospital.com",
    phone: "+1 (555) 456-7890",
    patientsTreated: 2100,
    patientsCurrentlyAssigned: 5,
    totalRecoveries: 2050,
    recoveryRate: 98,
    availability: "Available"
  },
  {
    id: "DOC-2026-004",
    fullName: "Dr. Robert Chen",
    profilePhoto: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
    qualification: "MS, M.Ch. (Orthopedics)",
    specialization: "Orthopedic Surgeon",
    department: "Orthopedics",
    yearsOfExperience: 16,
    email: "r.chen@hospital.com",
    phone: "+1 (555) 567-8901",
    patientsTreated: 1150,
    patientsCurrentlyAssigned: 2,
    totalRecoveries: 1080,
    recoveryRate: 94,
    availability: "Available"
  },
  {
    id: "DOC-2026-005",
    fullName: "Dr. Marcus Vance",
    profilePhoto: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300",
    qualification: "MD, DM (Oncology)",
    specialization: "Oncologist",
    department: "Oncology",
    yearsOfExperience: 22,
    email: "m.vance@hospital.com",
    phone: "+1 (555) 678-9012",
    patientsTreated: 640,
    patientsCurrentlyAssigned: 3,
    totalRecoveries: 520,
    recoveryRate: 81,
    availability: "On Leave"
  }
];

// Seed data for Patients
const SEED_PATIENTS: Patient[] = [
  {
    id: "PAT-2026-001",
    fullName: "Eleanor Vance",
    gender: "Female",
    age: 68,
    dob: "1958-04-12",
    phone: "+1 (555) 890-1234",
    email: "eleanor.v@example.com",
    address: "742 Evergreen Terrace, Springfield",
    bloodGroup: "O+",
    disease: "Coronary Artery Disease",
    diseaseDescription: "Blockage in the coronary arteries resulting in angina pectoris. High cholesterol levels noted.",
    severity: "High",
    dateDiagnosed: "2026-03-10",
    treatmentStarted: "2026-03-12",
    currentStatus: "Under Treatment",
    assignedDoctorId: "DOC-2026-001",
    medicines: "Atorvastatin 40mg (Once daily), Metoprolol 50mg (Twice daily), Aspirin 81mg (Once daily)",
    surgery: "Angioplasty and stent placement scheduled for next month",
    therapy: "Cardiac rehabilitation twice a week",
    followUpDate: "2026-07-28",
    notes: "Patient is responding well to medication. Blood pressure is stabilizing. Needs to adhere strictly to low-sodium diet."
  },
  {
    id: "PAT-2026-002",
    fullName: "Liam Neeson",
    gender: "Male",
    age: 42,
    dob: "1984-08-22",
    phone: "+1 (555) 789-0123",
    email: "liam.n@example.com",
    address: "109 Baker Street, London",
    bloodGroup: "A+",
    disease: "Acute Appendicitis",
    diseaseDescription: "Sudden onset of severe lower-right abdominal pain with low-grade fever.",
    severity: "Critical",
    dateDiagnosed: "2026-07-15",
    treatmentStarted: "2026-07-15",
    currentStatus: "Recovered",
    assignedDoctorId: "DOC-2026-004",
    medicines: "Amoxicillin-clavulanate 875mg (Twice daily for 7 days), Acetaminophen 500mg (as needed for pain)",
    surgery: "Laparoscopic Appendectomy (Completed successfully on 2026-07-15)",
    therapy: "None",
    followUpDate: "2026-07-30",
    recoveredBy: "Dr. Robert Chen",
    recoveryDate: "2026-07-19",
    treatmentDuration: 4,
    notes: "Post-surgery recovery was extremely fast. Sutures are healing nicely. Patient cleared for light activity."
  },
  {
    id: "PAT-2026-003",
    fullName: "Sophia Martinez",
    gender: "Female",
    age: 7,
    dob: "2019-01-30",
    phone: "+1 (555) 678-5432",
    email: "parent.martinez@example.com",
    address: "455 Pine Street, Seattle",
    bloodGroup: "B-",
    disease: "Asthma Flare-up",
    diseaseDescription: "Moderate-severe exacerbation of persistent asthma triggered by seasonal pollen.",
    severity: "Medium",
    dateDiagnosed: "2026-07-10",
    treatmentStarted: "2026-07-10",
    currentStatus: "Discharged",
    assignedDoctorId: "DOC-2026-003",
    medicines: "Albuterol inhaler (2 puffs every 4 hours as needed), Fluticasone 110mcg (1 puff twice daily)",
    surgery: "None",
    therapy: "Nebulizer breathing therapy during hospital stay",
    followUpDate: "2026-08-05",
    notes: "Discharged after oxygen saturation returned to a stable 98%. Parents trained on inhaler spacer technique."
  },
  {
    id: "PAT-2026-004",
    fullName: "Alexander Wright",
    gender: "Male",
    age: 55,
    dob: "1971-11-05",
    phone: "+1 (555) 432-1098",
    email: "a.wright@example.com",
    address: "88 Maple Drive, Boston",
    bloodGroup: "AB+",
    disease: "Glioblastoma",
    diseaseDescription: "Grade IV malignant brain tumor located in the right frontal lobe.",
    severity: "Critical",
    dateDiagnosed: "2026-01-20",
    treatmentStarted: "2026-02-01",
    currentStatus: "Critical",
    assignedDoctorId: "DOC-2026-005",
    medicines: "Temozolomide 150mg/m2 (Chemotherapy), Dexamethasone 4mg (Twice daily), Keppra 500mg (Twice daily)",
    surgery: "Surgical resection of tumor (Approx. 85% removed on 2026-02-15)",
    therapy: "Radiation therapy (5 days/week) & physical occupational therapy",
    followUpDate: "2026-07-22",
    notes: "Patient is experiencing mild cognitive confusion. MRI scan is scheduled next week to assess tumor progression."
  },
  {
    id: "PAT-2026-005",
    fullName: "Emma Watson",
    gender: "Female",
    age: 33,
    dob: "1993-05-15",
    phone: "+1 (555) 901-2345",
    email: "emma.w@example.com",
    address: "123 Oxford Circus, London",
    bloodGroup: "O-",
    disease: "Migraine",
    diseaseDescription: "Chronic migraine with aura, experiencing severe throbbing headaches, nausea, and photophobia.",
    severity: "Low",
    dateDiagnosed: "2026-06-05",
    treatmentStarted: "2026-06-06",
    currentStatus: "Recovered",
    assignedDoctorId: "DOC-2026-002",
    medicines: "Sumatriptan 50mg (At onset of aura), Propranolol 40mg (Daily preventative)",
    surgery: "None",
    therapy: "Biofeedback and dietary trigger elimination",
    followUpDate: "2026-08-15",
    recoveredBy: "Dr. James Carter",
    recoveryDate: "2026-07-10",
    treatmentDuration: 34,
    notes: "Attack frequency reduced from 4 per week to less than 1 per month. Patient reports significant increase in quality of life."
  },
  {
    id: "PAT-2026-006",
    fullName: "Arthur Dent",
    gender: "Male",
    age: 40,
    dob: "1986-10-18",
    phone: "+1 (555) 543-2109",
    email: "adent@example.com",
    address: "Country Cottage, Cottington",
    bloodGroup: "A-",
    disease: "Pneumonia",
    diseaseDescription: "Community-acquired bacterial lobar pneumonia affecting the right lower lung.",
    severity: "Medium",
    dateDiagnosed: "2026-07-02",
    treatmentStarted: "2026-07-03",
    currentStatus: "Under Treatment",
    assignedDoctorId: "DOC-2026-003",
    medicines: "Azithromycin 500mg (Once daily for 5 days), Levofloxacin 750mg (Once daily for 7 days)",
    surgery: "None",
    therapy: "Chest physiotherapy and incentive spirometry",
    followUpDate: "2026-07-25",
    notes: "Productive cough has subsided. Fever resolved. Follow-up chest X-ray is required next week to confirm clearance."
  }
];

// Seed data for Patient History Records
const SEED_HISTORY: PatientHistoryRecord[] = [
  // History for Eleanor Vance (PAT-2026-001)
  {
    id: "HIST-001",
    patientId: "PAT-2026-001",
    type: "Diagnosis",
    title: "Coronary Artery Disease Diagnosed",
    description: "Patient presented with recurring shortness of breath and chest tightness during mild exercise. ECG revealed ischemic patterns.",
    date: "2026-03-10",
    time: "10:30 AM"
  },
  {
    id: "HIST-002",
    patientId: "PAT-2026-001",
    type: "Treatment Started",
    title: "Medication Protocol Initiated",
    description: "Started on Atorvastatin and Metoprolol to manage cholesterol and blood pressure.",
    date: "2026-03-12",
    time: "09:00 AM"
  },
  {
    id: "HIST-003",
    patientId: "PAT-2026-001",
    type: "Medicine Updated",
    title: "Dosage Increased",
    description: "Atorvastatin increased from 20mg to 40mg daily as LDL levels remained higher than target. Aspirin 81mg added.",
    date: "2026-05-14",
    time: "02:15 PM"
  },
  {
    id: "HIST-004",
    patientId: "PAT-2026-001",
    type: "Follow-up",
    title: "Cardiology Review",
    description: "Symptoms of angina have decreased. BP measured at 130/82 mmHg. Angioplasty planned to treat partial blockages.",
    date: "2026-06-20",
    time: "11:00 AM"
  },

  // History for Liam Neeson (PAT-2026-002)
  {
    id: "HIST-005",
    patientId: "PAT-2026-002",
    type: "Diagnosis",
    title: "Acute Appendicitis Confirmed",
    description: "Presented to ER with acute right lower quadrant pain, positive McBurney's sign, and elevated WBC count (16,000/uL).",
    date: "2026-07-15",
    time: "06:15 AM"
  },
  {
    id: "HIST-006",
    patientId: "PAT-2026-002",
    type: "Treatment Started",
    title: "Emergency Appendectomy Scheduled",
    description: "Patient prepared for immediate laparoscopic appendectomy. IV fluids and prophylactic antibiotics started.",
    date: "2026-07-15",
    time: "07:30 AM"
  },
  {
    id: "HIST-007",
    patientId: "PAT-2026-002",
    type: "Status Changed",
    title: "Successful Surgical Resection",
    description: "Dr. Robert Chen successfully performed a laparoscopic appendectomy. The appendix was inflamed but intact (no perforation).",
    date: "2026-07-15",
    time: "11:45 AM"
  },
  {
    id: "HIST-008",
    patientId: "PAT-2026-002",
    type: "Recovered",
    title: "Full Clinical Recovery",
    description: "Wound sutures dry, no erythema or discharge. Tolerating solid foods, normal bowel movements. Discharged to return to full activities.",
    date: "2026-07-19",
    time: "02:00 PM"
  },

  // History for Sophia Martinez (PAT-2026-003)
  {
    id: "HIST-009",
    patientId: "PAT-2026-003",
    type: "Diagnosis",
    title: "Asthma Flare-up Triggered by Allergens",
    description: "Brought in by parents with high-pitched wheezing, respiratory rate of 28 bpm, and chest retractions.",
    date: "2026-07-10",
    time: "04:30 PM"
  },
  {
    id: "HIST-010",
    patientId: "PAT-2026-003",
    type: "Treatment Started",
    title: "Nebulizer and Oxygen Inhalation",
    description: "Administered Albuterol nebulizer dose immediately along with humidified low-flow oxygen.",
    date: "2026-07-10",
    time: "04:50 PM"
  },
  {
    id: "HIST-011",
    patientId: "PAT-2026-003",
    type: "Discharged",
    title: "Stable Discharged Home",
    description: "Wheezing completely cleared. SpO2 stable on room air. Asthma Action Plan explained and given to mother.",
    date: "2026-07-12",
    time: "10:00 AM"
  }
];

// Seed data for Appointments
const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: "APT-001",
    patientId: "PAT-2026-001",
    patientName: "Eleanor Vance",
    doctorId: "DOC-2026-001",
    doctorName: "Dr. Sarah Jenkins",
    date: "2026-07-20",
    time: "09:30 AM",
    status: "Scheduled",
    type: "Cardiology Review"
  },
  {
    id: "APT-002",
    patientId: "PAT-2026-004",
    patientName: "Alexander Wright",
    doctorId: "DOC-2026-005",
    doctorName: "Dr. Marcus Vance",
    date: "2026-07-20",
    time: "11:00 AM",
    status: "Scheduled",
    type: "Oncology Chemo Protocol"
  },
  {
    id: "APT-003",
    patientId: "PAT-2026-006",
    patientName: "Arthur Dent",
    doctorId: "DOC-2026-003",
    doctorName: "Dr. Elena Rostova",
    date: "2026-07-20",
    time: "02:30 PM",
    status: "Scheduled",
    type: "Pulmonology Follow-up"
  },
  {
    id: "APT-004",
    patientId: "PAT-2026-003",
    patientName: "Sophia Martinez",
    doctorId: "DOC-2026-003",
    doctorName: "Dr. Elena Rostova",
    date: "2026-07-21",
    time: "10:00 AM",
    status: "Scheduled",
    type: "Pediatric Checkup"
  },
  {
    id: "APT-005",
    patientId: "PAT-2026-002",
    patientName: "Liam Neeson",
    doctorId: "DOC-2026-004",
    doctorName: "Dr. Robert Chen",
    date: "2026-07-21",
    time: "03:45 PM",
    status: "Scheduled",
    type: "Surgical Follow-up"
  }
];

// Seed data for Notifications
const SEED_NOTIFICATIONS: HospitalNotification[] = [
  {
    id: "NOT-001",
    type: "patient_added",
    title: "New Admission",
    message: "Arthur Dent has been admitted under Dr. Elena Rostova for Pneumonia.",
    timestamp: "2026-07-02T14:30:00Z",
    read: false
  },
  {
    id: "NOT-002",
    type: "patient_recovered",
    title: "Patient Recovery",
    message: "Liam Neeson (Acute Appendicitis) has been marked as Recovered by Dr. Robert Chen.",
    timestamp: "2026-07-19T14:00:00Z",
    read: false
  },
  {
    id: "NOT-003",
    type: "patient_recovered",
    title: "Patient Recovery",
    message: "Emma Watson has fully recovered from Migraines under Dr. James Carter's treatment.",
    timestamp: "2026-07-10T09:15:00Z",
    read: true
  },
  {
    id: "NOT-004",
    type: "doctor_added",
    title: "New Specialist",
    message: "Dr. Marcus Vance has joined the Oncology department.",
    timestamp: "2026-06-15T08:00:00Z",
    read: true
  }
];

// Seed data for Recent Activities
const SEED_ACTIVITIES: RecentActivity[] = [
  {
    id: "ACT-001",
    user: "Admin John",
    role: "Admin",
    action: "admitted new patient",
    target: "Eleanor Vance (PAT-2026-001)",
    timestamp: "2026-07-19T15:20:00Z",
    type: "create"
  },
  {
    id: "ACT-002",
    user: "Dr. Robert Chen",
    role: "Admin",
    action: "updated treatment status to Recovered",
    target: "Liam Neeson (PAT-2026-002)",
    timestamp: "2026-07-19T14:00:00Z",
    type: "update"
  },
  {
    id: "ACT-003",
    user: "User Jane",
    role: "User",
    action: "logged into",
    target: "Healthcare Dashboard",
    timestamp: "2026-07-19T13:45:00Z",
    type: "auth"
  },
  {
    id: "ACT-004",
    user: "Admin John",
    role: "Admin",
    action: "added new specialist",
    target: "Dr. Elena Rostova",
    timestamp: "2026-07-18T10:30:00Z",
    type: "create"
  }
];

export class DBStore {
  private static STORAGE_KEY = 'hms_database_store';

  private static getDB() {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) {
      const initialDB = {
        doctors: SEED_DOCTORS,
        patients: SEED_PATIENTS,
        history: SEED_HISTORY,
        appointments: SEED_APPOINTMENTS,
        notifications: SEED_NOTIFICATIONS,
        activities: SEED_ACTIVITIES,
        currentUser: null as DBUser | null
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialDB));
      return initialDB;
    }
    return JSON.parse(raw);
  }

  private static saveDB(db: any) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(db));
  }

  // Auth Operations
  public static login(email: string, role: UserRole): Promise<DBUser> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const db = this.getDB();
        const user: DBUser = {
          id: role === 'Admin' ? 'USR-ADMIN-001' : 'USR-USER-002',
          email: email,
          role: role,
          fullName: role === 'Admin' ? 'Admin Administrator' : 'Staff Clinician'
        };
        db.currentUser = user;
        this.addActivity(
          user.fullName,
          user.role,
          'logged in',
          'HMS Session started',
          'auth'
        );
        this.saveDB(db);
        resolve(user);
      }, 400); // Small loading state simulations
    });
  }

  public static logout(): void {
    const db = this.getDB();
    if (db.currentUser) {
      this.addActivity(
        db.currentUser.fullName,
        db.currentUser.role,
        'logged out',
        'HMS Session ended',
        'auth'
      );
    }
    db.currentUser = null;
    this.saveDB(db);
  }

  public static getCurrentUser(): DBUser | null {
    return this.getDB().currentUser;
  }

  // Doctor Operations
  public static getDoctors(): Doctor[] {
    return this.getDB().doctors;
  }

  public static createDoctor(doctor: Omit<Doctor, 'id' | 'patientsTreated' | 'patientsCurrentlyAssigned' | 'totalRecoveries' | 'recoveryRate'>): Promise<Doctor> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const db = this.getDB();
        const newId = `DOC-2026-0${db.doctors.length + 1}`;
        const newDoc: Doctor = {
          ...doctor,
          id: newId,
          patientsTreated: 0,
          patientsCurrentlyAssigned: 0,
          totalRecoveries: 0,
          recoveryRate: 100,
        };
        db.doctors.push(newDoc);
        
        // Activity & Notification
        const activeUser = db.currentUser || { fullName: 'System', role: 'Admin' };
        this.addActivity(activeUser.fullName, activeUser.role, 'added new doctor', `${newDoc.fullName} (${newDoc.specialization})`, 'create');
        this.addNotification('doctor_added', 'New Specialist Added', `${newDoc.fullName} has joined the ${newDoc.department} department as a ${newDoc.specialization}.`);

        this.saveDB(db);
        resolve(newDoc);
      }, 500);
    });
  }

  public static updateDoctor(doctor: Doctor): Promise<Doctor> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const db = this.getDB();
        const idx = db.doctors.findIndex((d: Doctor) => d.id === doctor.id);
        if (idx === -1) return reject(new Error('Doctor not found'));
        
        db.doctors[idx] = doctor;

        const activeUser = db.currentUser || { fullName: 'System', role: 'Admin' };
        this.addActivity(activeUser.fullName, activeUser.role, 'updated doctor details', doctor.fullName, 'update');

        this.saveDB(db);
        resolve(doctor);
      }, 400);
    });
  }

  public static deleteDoctor(doctorId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const db = this.getDB();
        const doc = db.doctors.find((d: Doctor) => d.id === doctorId);
        if (!doc) return reject(new Error('Doctor not found'));

        db.doctors = db.doctors.filter((d: Doctor) => d.id !== doctorId);

        // Also update any patients assigned to this doctor to unassigned or handle it gracefully
        db.patients = db.patients.map((p: Patient) => {
          if (p.assignedDoctorId === doctorId) {
            return { ...p, assignedDoctorId: '' };
          }
          return p;
        });

        const activeUser = db.currentUser || { fullName: 'System', role: 'Admin' };
        this.addActivity(activeUser.fullName, activeUser.role, 'removed doctor', doc.fullName, 'delete');

        this.saveDB(db);
        resolve();
      }, 500);
    });
  }

  // Patient Operations
  public static getPatients(): Patient[] {
    return this.getDB().patients;
  }

  public static createPatient(patient: Omit<Patient, 'id'>): Promise<Patient> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const db = this.getDB();
        const newId = `PAT-2026-0${db.patients.length + 1}`;
        const newPatient: Patient = {
          ...patient,
          id: newId
        };
        db.patients.push(newPatient);

        // Create clinical history events
        const currentDateStr = new Date().toISOString().split('T')[0];
        const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const history1: PatientHistoryRecord = {
          id: `HIST-NEW-${Math.random().toString(36).substr(2, 9)}`,
          patientId: newId,
          type: "Diagnosis",
          title: `Diagnosed with ${newPatient.disease}`,
          description: newPatient.diseaseDescription || `Patient was diagnosed with ${newPatient.disease} (Severity: ${newPatient.severity}).`,
          date: newPatient.dateDiagnosed || currentDateStr,
          time: currentTimeStr
        };
        db.history.push(history1);

        if (newPatient.treatmentStarted) {
          const history2: PatientHistoryRecord = {
            id: `HIST-NEW-${Math.random().toString(36).substr(2, 9)}`,
            patientId: newId,
            type: "Treatment Started",
            title: `Treatment Protocol Initiated`,
            description: `Started prescription: ${newPatient.medicines || 'Initial assessment'}. Assigned specialist is ${this.getDoctorName(newPatient.assignedDoctorId, db.doctors)}.`,
            date: newPatient.treatmentStarted,
            time: currentTimeStr
          };
          db.history.push(history2);
        }

        // Increment doctor current load
        const docIdx = db.doctors.findIndex((d: Doctor) => d.id === newPatient.assignedDoctorId);
        if (docIdx !== -1) {
          db.doctors[docIdx].patientsCurrentlyAssigned += 1;
          db.doctors[docIdx].patientsTreated += 1;
        }

        // Notification & Activity
        const activeUser = db.currentUser || { fullName: 'System', role: 'Admin' };
        this.addActivity(activeUser.fullName, activeUser.role, 'admitted new patient', `${newPatient.fullName} (${newPatient.disease})`, 'create');
        this.addNotification('patient_added', 'New Patient Admitted', `${newPatient.fullName} has been registered in the system under the care of ${this.getDoctorName(newPatient.assignedDoctorId, db.doctors)}.`);

        this.saveDB(db);
        resolve(newPatient);
      }, 500);
    });
  }

  public static updatePatient(patient: Patient): Promise<Patient> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const db = this.getDB();
        const oldPatientIdx = db.patients.findIndex((p: Patient) => p.id === patient.id);
        if (oldPatientIdx === -1) return reject(new Error('Patient not found'));

        const oldPatient = db.patients[oldPatientIdx];
        db.patients[oldPatientIdx] = patient;

        // Check for state changes to log history and trigger notifications
        const currentDateStr = new Date().toISOString().split('T')[0];
        const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (oldPatient.currentStatus !== patient.currentStatus) {
          const hType = patient.currentStatus === 'Recovered' ? 'Recovered' 
                      : patient.currentStatus === 'Discharged' ? 'Discharged' 
                      : patient.currentStatus === 'Critical' ? 'Critical Alert'
                      : 'Status Changed';

          const hTitle = patient.currentStatus === 'Recovered' ? 'Marked as Fully Recovered'
                       : patient.currentStatus === 'Discharged' ? 'Patient Discharged'
                       : patient.currentStatus === 'Critical' ? 'Critical Severity Warning'
                       : `Status Updated to ${patient.currentStatus}`;

          const hDesc = patient.currentStatus === 'Recovered' 
                      ? `Patient successfully completed the clinical treatment for ${patient.disease} and was certified fully recovered by ${this.getDoctorName(patient.assignedDoctorId, db.doctors)}.`
                      : patient.currentStatus === 'Discharged'
                      ? `Patient discharged from current hospital bed. Post-discharge medications and follow-up scheduled.`
                      : patient.currentStatus === 'Critical'
                      ? `ATTENTION: Clinical indicators show critical regression. Escalated care status requested.`
                      : `Patient condition state updated to ${patient.currentStatus}.`;

          const hist: PatientHistoryRecord = {
            id: `HIST-UPD-${Math.random().toString(36).substr(2, 9)}`,
            patientId: patient.id,
            type: hType as any,
            title: hTitle,
            description: hDesc,
            date: currentDateStr,
            time: currentTimeStr
          };
          db.history.push(hist);

          // Update Doctor stats if status changed to Recovered
          if (patient.currentStatus === 'Recovered') {
            const docIdx = db.doctors.findIndex((d: Doctor) => d.id === patient.assignedDoctorId);
            if (docIdx !== -1) {
              const d = db.doctors[docIdx];
              d.totalRecoveries += 1;
              d.patientsCurrentlyAssigned = Math.max(0, d.patientsCurrentlyAssigned - 1);
              d.recoveryRate = Math.round((d.totalRecoveries / Math.max(1, d.patientsTreated)) * 100);
            }
            this.addNotification('patient_recovered', 'Patient Successfully Recovered', `${patient.fullName} has successfully recovered from ${patient.disease}.`);
          } else if (patient.currentStatus === 'Discharged') {
            const docIdx = db.doctors.findIndex((d: Doctor) => d.id === patient.assignedDoctorId);
            if (docIdx !== -1) {
              const d = db.doctors[docIdx];
              d.patientsCurrentlyAssigned = Math.max(0, d.patientsCurrentlyAssigned - 1);
            }
          } else if (oldPatient.currentStatus === 'Recovered' || oldPatient.currentStatus === 'Discharged') {
            // If reverting back to active treatment
            const docIdx = db.doctors.findIndex((d: Doctor) => d.id === patient.assignedDoctorId);
            if (docIdx !== -1) {
              db.doctors[docIdx].patientsCurrentlyAssigned += 1;
            }
          }
        }

        // Check if medicines updated
        if (oldPatient.medicines !== patient.medicines) {
          const mHist: PatientHistoryRecord = {
            id: `HIST-UPD-${Math.random().toString(36).substr(2, 9)}`,
            patientId: patient.id,
            type: "Medicine Updated",
            title: "Prescription Protocol Revised",
            description: `Medications adjusted to: ${patient.medicines}`,
            date: currentDateStr,
            time: currentTimeStr
          };
          db.history.push(mHist);
          this.addNotification('patient_updated', 'Prescription Updated', `Clinical prescription for ${patient.fullName} has been updated.`);
        }

        const activeUser = db.currentUser || { fullName: 'System', role: 'Admin' };
        this.addActivity(activeUser.fullName, activeUser.role, 'updated patient record', patient.fullName, 'update');

        this.saveDB(db);
        resolve(patient);
      }, 450);
    });
  }

  public static deletePatient(patientId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const db = this.getDB();
        const p = db.patients.find((pat: Patient) => pat.id === patientId);
        if (!p) return reject(new Error('Patient not found'));

        // Decrement doctor's currently assigned load if active
        if (p.currentStatus === 'Under Treatment' || p.currentStatus === 'Critical') {
          const docIdx = db.doctors.findIndex((d: Doctor) => d.id === p.assignedDoctorId);
          if (docIdx !== -1) {
            db.doctors[docIdx].patientsCurrentlyAssigned = Math.max(0, db.doctors[docIdx].patientsCurrentlyAssigned - 1);
          }
        }

        db.patients = db.patients.filter((pat: Patient) => pat.id !== patientId);
        db.history = db.history.filter((hist: PatientHistoryRecord) => hist.patientId !== patientId);
        db.appointments = db.appointments.filter((apt: Appointment) => apt.patientId !== patientId);

        const activeUser = db.currentUser || { fullName: 'System', role: 'Admin' };
        this.addActivity(activeUser.fullName, activeUser.role, 'deleted patient record', p.fullName, 'delete');

        this.saveDB(db);
        resolve();
      }, 500);
    });
  }

  // History Operations
  public static getHistoryForPatient(patientId: string): PatientHistoryRecord[] {
    return this.getDB().history
      .filter((h: PatientHistoryRecord) => h.patientId === patientId)
      .sort((a: PatientHistoryRecord, b: PatientHistoryRecord) => {
        return new Date(`${b.date} ${b.time}`).getTime() - new Date(`${a.date} ${a.time}`).getTime();
      });
  }

  public static addCustomHistoryEvent(patientId: string, type: PatientHistoryRecord['type'], title: string, description: string): Promise<PatientHistoryRecord> {
    return new Promise((resolve) => {
      const db = this.getDB();
      const currentDateStr = new Date().toISOString().split('T')[0];
      const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const newEvent: PatientHistoryRecord = {
        id: `HIST-CST-${Math.random().toString(36).substr(2, 9)}`,
        patientId,
        type,
        title,
        description,
        date: currentDateStr,
        time: currentTimeStr
      };

      db.history.push(newEvent);
      this.saveDB(db);
      resolve(newEvent);
    });
  }

  // Appointments Operations
  public static getAppointments(): Appointment[] {
    return this.getDB().appointments;
  }

  public static createAppointment(appointment: Omit<Appointment, 'id'>): Promise<Appointment> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const db = this.getDB();
        const newId = `APT-${db.appointments.length + 101}`;
        const newApt: Appointment = {
          ...appointment,
          id: newId
        };
        db.appointments.push(newApt);

        // Add history event for the patient
        const currentDateStr = new Date().toISOString().split('T')[0];
        const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const hist: PatientHistoryRecord = {
          id: `HIST-APT-${Math.random().toString(36).substr(2, 9)}`,
          patientId: newApt.patientId,
          type: "Follow-up",
          title: "Appointment Scheduled",
          description: `Appointment for ${newApt.type} scheduled with ${newApt.doctorName} on ${newApt.date} at ${newApt.time}.`,
          date: currentDateStr,
          time: currentTimeStr
        };
        db.history.push(hist);

        this.saveDB(db);
        resolve(newApt);
      }, 300);
    });
  }

  public static updateAppointmentStatus(appointmentId: string, status: 'Scheduled' | 'Completed' | 'Cancelled'): Promise<Appointment> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const db = this.getDB();
        const idx = db.appointments.findIndex((a: Appointment) => a.id === appointmentId);
        if (idx === -1) return reject(new Error('Appointment not found'));

        const oldApt = db.appointments[idx];
        db.appointments[idx].status = status;

        if (status === 'Completed') {
          // Add notification
          this.addNotification('treatment_completed', 'Appointment Completed', `Consultation session for ${oldApt.patientName} with ${oldApt.doctorName} completed successfully.`);
          
          // Also add to patient history timeline
          const currentDateStr = new Date().toISOString().split('T')[0];
          const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const hist: PatientHistoryRecord = {
            id: `HIST-APT-C-${Math.random().toString(36).substr(2, 9)}`,
            patientId: oldApt.patientId,
            type: "Follow-up",
            title: `Completed Appointment: ${oldApt.type}`,
            description: `Attended professional clinical consult with ${oldApt.doctorName}. Checked vital signs and reviewed active medication prescription.`,
            date: currentDateStr,
            time: currentTimeStr
          };
          db.history.push(hist);
        }

        this.saveDB(db);
        resolve(db.appointments[idx]);
      }, 300);
    });
  }

  // Notification Operations
  public static getNotifications(): HospitalNotification[] {
    return this.getDB().notifications;
  }

  public static markNotificationRead(id: string): void {
    const db = this.getDB();
    db.notifications = db.notifications.map((n: HospitalNotification) => {
      if (n.id === id) return { ...n, read: true };
      return n;
    });
    this.saveDB(db);
  }

  public static markAllNotificationsRead(): void {
    const db = this.getDB();
    db.notifications = db.notifications.map((n: HospitalNotification) => ({ ...n, read: true }));
    this.saveDB(db);
  }

  // Activities
  public static getRecentActivities(): RecentActivity[] {
    return this.getDB().activities;
  }

  // Analytics helper getters
  public static getAnalytics() {
    const db = this.getDB();
    const patients: Patient[] = db.patients;
    const doctors: Doctor[] = db.doctors;

    const totalPatients = patients.length;
    const activePatients = patients.filter(p => p.currentStatus === 'Under Treatment' || p.currentStatus === 'Critical').length;
    const recoveredPatients = patients.filter(p => p.currentStatus === 'Recovered').length;
    const dischargedPatients = patients.filter(p => p.currentStatus === 'Discharged').length;
    const criticalPatients = patients.filter(p => p.currentStatus === 'Critical').length;

    // Disease aggregations
    const diseaseMap: Record<string, number> = {};
    patients.forEach(p => {
      if (p.disease) {
        diseaseMap[p.disease] = (diseaseMap[p.disease] || 0) + 1;
      }
    });

    let mostCommonDisease = 'N/A';
    let maxDiseaseCount = 0;
    Object.entries(diseaseMap).forEach(([disease, count]) => {
      if (count > maxDiseaseCount) {
        maxDiseaseCount = count;
        mostCommonDisease = disease;
      }
    });

    // Most Experienced Doctor
    let mostExperiencedDoc: Doctor | null = null;
    doctors.forEach(d => {
      if (!mostExperiencedDoc || d.yearsOfExperience > mostExperiencedDoc.yearsOfExperience) {
        mostExperiencedDoc = d;
      }
    });

    // Average Treatment Duration (for recovered patients with recorded duration)
    const recoveredWithDurations = patients.filter(p => p.currentStatus === 'Recovered' && p.treatmentDuration);
    const avgDuration = recoveredWithDurations.length > 0
      ? Math.round(recoveredWithDurations.reduce((sum, p) => sum + (p.treatmentDuration || 0), 0) / recoveredWithDurations.length)
      : 12; // Standard backup default in days

    // Overall Recovery Rate
    const totalFinished = recoveredPatients + dischargedPatients; // Clinically resolved or discharged
    const overallRecoveryRate = totalPatients > 0 
      ? Math.round((recoveredPatients / totalPatients) * 100) 
      : 0;

    // Disease category counts for Pie Chart
    const diseaseData = Object.entries(diseaseMap).map(([name, value]) => ({ name, value }));

    // Doctor rankings
    const doctorRankings = [...doctors].sort((a, b) => b.recoveryRate - a.recoveryRate || b.patientsTreated - a.patientsTreated);

    return {
      totalPatients,
      activePatients,
      recoveredPatients,
      dischargedPatients,
      criticalPatients,
      totalDoctors: doctors.length,
      mostCommonDisease,
      mostExperiencedDoctor: mostExperiencedDoc ? (mostExperiencedDoc as Doctor).fullName : 'N/A',
      overallRecoveryRate,
      averageTreatmentDuration: avgDuration,
      doctorRankings,
      diseaseDistribution: diseaseData,
    };
  }

  // Internal helpers
  private static getDoctorName(docId: string, doctors: Doctor[]): string {
    const doc = doctors.find(d => d.id === docId);
    return doc ? doc.fullName : 'Unassigned Specialist';
  }

  private static addActivity(user: string, role: UserRole, action: string, target: string, type: RecentActivity['type']) {
    const db = this.getDB();
    const newAct: RecentActivity = {
      id: `ACT-${Math.random().toString(36).substr(2, 9)}`,
      user,
      role,
      action,
      target,
      timestamp: new Date().toISOString(),
      type
    };
    db.activities.unshift(newAct); // Prepend
    if (db.activities.length > 40) db.activities.pop(); // Cap it
    this.saveDB(db);
  }

  private static addNotification(type: HospitalNotification['type'], title: string, message: string) {
    const db = this.getDB();
    const newNot: HospitalNotification = {
      id: `NOT-${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    db.notifications.unshift(newNot);
    if (db.notifications.length > 30) db.notifications.pop();
    this.saveDB(db);
  }
}
