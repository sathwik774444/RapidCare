import mongoose, { Schema, Model } from 'mongoose';
import { Compounder } from '../types';

const CompounderSchema = new Schema<Compounder>({
  ambulanceId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  ambulanceNumber: {
    type: String,
    required: true,
  },
  compounderName: {
    type: String,
    required: true,
  },
  driverName: {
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

const CompounderModel: Model<Compounder> = mongoose.models.Compounder || mongoose.model<Compounder>('Compounder', CompounderSchema);

export default CompounderModel;
