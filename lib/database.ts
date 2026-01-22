import { Hospital, Doctor, Compounder, PatientCase, DoctorInstruction } from './types';
import { hashPassword } from './utils';
import connectDB from './mongodb';
import HospitalModel from './models/Hospital';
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

  // Hospital operations (primary authenticated entity)
  async createHospital(hospital: Omit<Hospital, 'password'> & { password: string }): Promise<Hospital> {
    await this.ensureConnection();
    const hashedPassword = await hashPassword(hospital.password);
    const newHospital = new HospitalModel({
      ...hospital,
      password: hashedPassword,
    });
    await newHospital.save();
    return newHospital.toObject();
  }

  async getHospital(hospitalId: string): Promise<Hospital | undefined> {
    await this.ensureConnection();
    const hospital = await HospitalModel.findOne({ hospitalId }).lean();
    return hospital as Hospital | undefined;
  }

  async getAllHospitals(): Promise<Hospital[]> {
    await this.ensureConnection();
    const hospitals = await HospitalModel.find({}).lean();
    return hospitals as Hospital[];
  }

  // Doctor operations (sub-entity, no direct login)
  async createDoctor(doctor: Doctor): Promise<Doctor> {
    await this.ensureConnection();
    const newDoctor = new DoctorModel(doctor);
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

  async getCasesByHospital(hospitalId: string): Promise<PatientCase[]> {
    await this.ensureConnection();
    const cases = await PatientCaseModel.find({ assignedHospitalId: hospitalId }).lean();
    return cases as PatientCase[];
  }

  async getCasesByDoctor(doctorId: string): Promise<PatientCase[]> {
    await this.ensureConnection();
    const cases = await PatientCaseModel.find({ assignedDoctorId: doctorId }).lean();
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
