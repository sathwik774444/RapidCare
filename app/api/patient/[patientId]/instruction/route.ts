import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { generateId } from '@/lib/utils';
import { DoctorInstruction } from '@/lib/types';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const { patientId } = await params;
    const body = await request.json();
    const { hospitalId, doctorId, instruction } = body;

    if (!hospitalId || !instruction) {
      return NextResponse.json(
        { error: 'Hospital ID and instruction are required' },
        { status: 400 }
      );
    }

    // Verify patient case exists and belongs to this hospital
    const patientCase = await db.getPatientCase(patientId);
    if (!patientCase) {
      return NextResponse.json(
        { error: 'Patient case not found' },
        { status: 404 }
      );
    }

    // Verify hospital is authorized (assigned to this case)
    if (patientCase.assignedHospitalId !== hospitalId) {
      return NextResponse.json(
        { error: 'Unauthorized: Hospital not assigned to this case' },
        { status: 403 }
      );
    }

    // Create instruction - hospitalId is required, doctorId is optional
    const newInstruction: DoctorInstruction = {
      instructionId: generateId(),
      patientId,
      hospitalId,
      doctorId: doctorId || undefined, // Optional
      instruction,
      timestamp: new Date().toISOString(),
      read: false,
    };

    await db.createInstruction(newInstruction);

    return NextResponse.json({
      message: 'Instruction sent successfully',
      instruction: newInstruction,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to send instruction' },
      { status: 500 }
    );
  }
}
