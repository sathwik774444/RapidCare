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
    const { doctorId, instruction } = body;

    if (!doctorId || !instruction) {
      return NextResponse.json(
        { error: 'Doctor ID and instruction are required' },
        { status: 400 }
      );
    }

    // Verify patient case exists
    const patientCase = await db.getPatientCase(patientId);
    if (!patientCase) {
      return NextResponse.json(
        { error: 'Patient case not found' },
        { status: 404 }
      );
    }

    // Create instruction
    const newInstruction: DoctorInstruction = {
      instructionId: generateId(),
      patientId,
      doctorId,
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
