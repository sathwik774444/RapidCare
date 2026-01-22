import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { LiveUpdate } from '@/lib/types';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const { patientId } = await params;
    const body = await request.json();
    const { heartRate, oxygenLevel, bloodPressure, consciousnessLevel, conditionStatus } = body;

    if (!heartRate || !oxygenLevel || !bloodPressure || !consciousnessLevel || !conditionStatus) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Get existing case
    const existingCase = await db.getPatientCase(patientId);
    if (!existingCase) {
      return NextResponse.json(
        { error: 'Patient case not found' },
        { status: 404 }
      );
    }

    // Create new live update
    const newUpdate: LiveUpdate = {
      timestamp: new Date().toISOString(),
      heartRate: parseInt(heartRate),
      oxygenLevel: parseInt(oxygenLevel),
      bloodPressure,
      consciousnessLevel,
      conditionStatus,
    };

    // Update case with new live update and status
    const updatedCase = await db.updatePatientCase(patientId, {
      liveUpdates: [...existingCase.liveUpdates, newUpdate],
      status: conditionStatus,
    });

    if (!updatedCase) {
      return NextResponse.json(
        { error: 'Failed to update patient case' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Patient condition updated',
      patientCase: updatedCase,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update patient condition' },
      { status: 500 }
    );
  }
}
