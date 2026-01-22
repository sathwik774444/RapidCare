import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const { patientId } = await params;

    const instructions = await db.getInstructionsByPatient(patientId);

    return NextResponse.json({
      instructions: instructions.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch instructions' },
      { status: 500 }
    );
  }
}
