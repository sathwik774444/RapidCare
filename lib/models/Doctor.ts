import mongoose, { Schema, Model } from 'mongoose';
import { Doctor } from '../types';

const DoctorSchema = new Schema<Doctor>({
  doctorId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  doctorName: {
    type: String,
    required: true,
  },
  hospitalName: {
    type: String,
    required: true,
  },
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
  specialization: {
    type: String,
    required: true,
  },
  mobileNumber: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

const DoctorModel: Model<Doctor> = mongoose.models.Doctor || mongoose.model<Doctor>('Doctor', DoctorSchema);

export default DoctorModel;
