import mongoose, { Schema, Model } from 'mongoose';
import { PatientCase, LiveUpdate } from '../types';

const LiveUpdateSchema = new Schema<LiveUpdate>({
  timestamp: {
    type: String,
    required: true,
  },
  heartRate: {
    type: Number,
    required: true,
  },
  oxygenLevel: {
    type: Number,
    required: true,
  },
  bloodPressure: {
    type: String,
    required: true,
  },
  consciousnessLevel: {
    type: String,
    required: true,
    enum: ['Conscious', 'Unconscious'],
  },
  conditionStatus: {
    type: String,
    required: true,
    enum: ['Improving', 'Stable', 'Critical'],
  },
}, { _id: false });

const PatientCaseSchema = new Schema<PatientCase>({
  patientId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  ambulanceId: {
    type: String,
    required: true,
    index: true,
  },
  assignedHospitalId: {
    type: String,
    index: true,
  },
  assignedHospital: {
    type: String, // Hospital name for display
  },
  assignedDoctorId: {
    type: String,
    index: true,
  },
  patientName: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  emergencyType: {
    type: String,
    required: true,
    enum: ['Accident', 'Cardiac', 'Burn', 'Other'],
  },
  timeOfIncident: {
    type: String,
    required: true,
  },
  severity: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'Critical'],
  },
  initialVitals: {
    bloodPressure: {
      type: String,
      required: true,
    },
    heartRate: {
      type: Number,
      required: true,
    },
    oxygenSaturation: {
      type: Number,
      required: true,
    },
    temperature: {
      type: Number,
      required: true,
    },
  },
  patientCondition: {
    consciousness: {
      type: String,
      required: true,
      enum: ['Conscious', 'Unconscious'],
    },
    bleeding: {
      type: Boolean,
      default: false,
    },
    breathingDifficulty: {
      type: Boolean,
      default: false,
    },
    severePain: {
      type: Boolean,
      default: false,
    },
  },
  additionalNotes: {
    injuryDescription: {
      type: String,
      default: '',
    },
    firstAidGiven: {
      type: String,
      default: '',
    },
  },
  liveUpdates: {
    type: [LiveUpdateSchema],
    default: [],
  },
  status: {
    type: String,
    required: true,
    enum: ['Improving', 'Stable', 'Critical'],
    default: 'Stable',
  },
  createdAt: {
    type: String,
    required: true,
  },
  ambulanceLocation: {
    latitude: Number,
    longitude: Number,
  },
}, {
  timestamps: true,
});

const PatientCaseModel: Model<PatientCase> = mongoose.models.PatientCase || mongoose.model<PatientCase>('PatientCase', PatientCaseSchema);

export default PatientCaseModel;
