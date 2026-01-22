import mongoose, { Schema, Model } from 'mongoose';
import { Hospital } from '../types';

const HospitalSchema = new Schema<Hospital>({
  hospitalId: {
    type: String,
    required: true,
    unique: true,
    index: true,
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
  contactNumber: {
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

const HospitalModel: Model<Hospital> = mongoose.models.Hospital || mongoose.model<Hospital>('Hospital', HospitalSchema);

export default HospitalModel;
