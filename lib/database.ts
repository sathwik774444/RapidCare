import { Doctor, Compounder, PatientCase, DoctorInstruction } from './types';
import { hashPassword } from './utils';
import connectDB from './mongodb';
import DoctorModel from './models/Doctor';
import CompounderModel from './models/Compounder';
import PatientCaseModel from './models/PatientCase';
import DoctorInstructionModel from './models/DoctorInstruction';

// MongoDB Database class
class Database {
  // Ensure database connection
  private async ensureConnection() {
    await connectDB();
  }

  // Doctor operations
  async createDoctor(doctor: Omit<Doctor, 'password'> & { password: string }): Promise<Doctor> {
    await this.ensureConnection();
    const hashedPassword = await hashPassword(doctor.password);
    const newDoctor = new DoctorModel({
      ...doctor,
      password: hashedPassword,
    });
    await newDoctor.save();
    return newDoctor.toObject();
  }

  async getDoctor(doctorId: string): Promise<Doctor | undefined> {
    await this.ensureConnection();
    const doctor = await DoctorModel.findOne({ doctorId }).lean();
    return doctor as Doctor | undefined;
  }

  async getAllDoctors(): Promise<Doctor[]> {
    await this.ensureConnection();
    const doctors = await DoctorModel.find({}).lean();
    return doctors as Doctor[];
  }

  // Compounder operations
  async createCompounder(compounder: Omit<Compounder, 'password'> & { password: string }): Promise<Compounder> {
    await this.ensureConnection();
    const hashedPassword = await hashPassword(compounder.password);
    const newCompounder = new CompounderModel({
      ...compounder,
      password: hashedPassword,
    });
    await newCompounder.save();
    return newCompounder.toObject();
  }

  async getCompounder(ambulanceId: string): Promise<Compounder | undefined> {
    await this.ensureConnection();
    const compounder = await CompounderModel.findOne({ ambulanceId }).lean();
    return compounder as Compounder | undefined;
  }

  // Patient case operations
  async createPatientCase(patientCase: PatientCase): Promise<PatientCase> {
    await this.ensureConnection();
    const newCase = new PatientCaseModel(patientCase);
    await newCase.save();
    return newCase.toObject();
  }

  async getPatientCase(patientId: string): Promise<PatientCase | undefined> {
    await this.ensureConnection();
    const patientCase = await PatientCaseModel.findOne({ patientId }).lean();
    return patientCase as PatientCase | undefined;
  }

  async updatePatientCase(patientId: string, updates: Partial<PatientCase>): Promise<PatientCase | undefined> {
    await this.ensureConnection();
    
    // If liveUpdates is being updated, use $push for better performance
    const { liveUpdates, ...otherUpdates } = updates;
    
    const updateQuery: any = {};
    if (Object.keys(otherUpdates).length > 0) {
      updateQuery.$set = otherUpdates;
    }
    if (liveUpdates && Array.isArray(liveUpdates)) {
      // If it's a new array, replace it; otherwise push new items
      updateQuery.$set = { ...updateQuery.$set, liveUpdates };
    }
    
    const updated = await PatientCaseModel.findOneAndUpdate(
      { patientId },
      updateQuery,
      { new: true }
    ).lean();
    return updated as PatientCase | undefined;
  }

  async getCasesByDoctor(doctorId: string): Promise<PatientCase[]> {
    await this.ensureConnection();
    const cases = await PatientCaseModel.find({ assignedDoctor: doctorId }).lean();
    return cases as PatientCase[];
  }

  async getCasesByAmbulance(ambulanceId: string): Promise<PatientCase[]> {
    await this.ensureConnection();
    const cases = await PatientCaseModel.find({ ambulanceId }).lean();
    return cases as PatientCase[];
  }

  // Instruction operations
  async createInstruction(instruction: DoctorInstruction): Promise<DoctorInstruction> {
    await this.ensureConnection();
    const newInstruction = new DoctorInstructionModel(instruction);
    await newInstruction.save();
    return newInstruction.toObject();
  }

  async getInstructionsByPatient(patientId: string): Promise<DoctorInstruction[]> {
    await this.ensureConnection();
    const instructions = await DoctorInstructionModel.find({ patientId }).lean();
    return instructions as DoctorInstruction[];
  }
}

export const db = new Database();
