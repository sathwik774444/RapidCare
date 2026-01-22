export type UserRole = 'hospital' | 'compounder';

// Hospital is the primary authenticated entity
export interface Hospital {
  hospitalId: string;
  hospitalName: string;
  latitude: number;
  longitude: number;
  contactNumber: string;
  password: string;
}

// Doctor is now a sub-entity (no direct login)
export interface Doctor {
  doctorId: string;
  doctorName: string;
  hospitalId: string; // Reference to hospital
  specialization: string;
  mobileNumber: string;
}

export interface Compounder {
  ambulanceId: string;
  ambulanceNumber: string;
  compounderName: string;
  driverName: string;
  mobileNumber: string;
  password: string;
}

export type EmergencyType = 'Accident' | 'Cardiac' | 'Burn' | 'Other';
export type Severity = 'Low' | 'Medium' | 'Critical';
export type ConditionStatus = 'Improving' | 'Stable' | 'Critical';
export type ConsciousnessLevel = 'Conscious' | 'Unconscious';

export interface PatientCase {
  patientId: string;
  ambulanceId: string;
  assignedHospitalId?: string; // Hospital ID (required for assignment)
  assignedHospital?: string; // Hospital name (for display)
  assignedDoctorId?: string; // Optional doctor ID (nullable)
  patientName: string;
  age: number;
  gender: string;
  emergencyType: EmergencyType;
  timeOfIncident: string;
  severity: Severity;
  initialVitals: {
    bloodPressure: string;
    heartRate: number;
    oxygenSaturation: number;
    temperature: number;
  };
  patientCondition: {
    consciousness: ConsciousnessLevel;
    bleeding: boolean;
    breathingDifficulty: boolean;
    severePain: boolean;
  };
  additionalNotes: {
    injuryDescription: string;
    firstAidGiven: string;
  };
  liveUpdates: LiveUpdate[];
  status: ConditionStatus;
  createdAt: string;
  ambulanceLocation?: {
    latitude: number;
    longitude: number;
  };
}

export interface LiveUpdate {
  timestamp: string;
  heartRate: number;
  oxygenLevel: number;
  bloodPressure: string;
  consciousnessLevel: ConsciousnessLevel;
  conditionStatus: ConditionStatus;
}

export interface DoctorInstruction {
  instructionId: string;
  patientId: string;
  hospitalId: string; // Hospital that sent the instruction
  doctorId?: string; // Optional doctor ID (nullable)
  instruction: string;
  timestamp: string;
  read: boolean;
}

export interface Notification {
  id: string;
  type: 'alert' | 'instruction' | 'update';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity?: Severity;
}
