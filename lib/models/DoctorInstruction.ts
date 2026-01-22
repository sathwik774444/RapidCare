import mongoose, { Schema, Model } from 'mongoose';
import { DoctorInstruction } from '../types';

const DoctorInstructionSchema = new Schema<DoctorInstruction>({
  instructionId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  patientId: {
    type: String,
    required: true,
    index: true,
  },
  hospitalId: {
    type: String,
    required: true,
    index: true,
  },
  doctorId: {
    type: String,
    index: true,
  },
  instruction: {
    type: String,
    required: true,
  },
  timestamp: {
    type: String,
    required: true,
  },
  read: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

const DoctorInstructionModel: Model<DoctorInstruction> = mongoose.models.DoctorInstruction || mongoose.model<DoctorInstruction>('DoctorInstruction', DoctorInstructionSchema);

export default DoctorInstructionModel;
