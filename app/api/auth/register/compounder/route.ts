import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ambulanceId, ambulanceNumber, compounderName, driverName, mobileNumber, password } = body;

    // Validate required fields
    if (!ambulanceId || !ambulanceNumber || !compounderName || !driverName || !mobileNumber || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if compounder already exists
    const existing = await db.getCompounder(ambulanceId);
    if (existing) {
      return NextResponse.json(
        { error: 'Ambulance ID already exists' },
        { status: 400 }
      );
    }

    // Create compounder
    const compounder = await db.createCompounder({
      ambulanceId,
      ambulanceNumber,
      compounderName,
      driverName,
      mobileNumber,
      password,
    });

    // Return compounder without password
    const { password: _, ...compounderWithoutPassword } = compounder;

    return NextResponse.json({
      message: 'Compounder registered successfully',
      user: compounderWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}
