import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { comparePassword } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, password } = body;

    if (!id || !password) {
      return NextResponse.json(
        { error: 'Hospital ID and password are required' },
        { status: 400 }
      );
    }

    // Get hospital
    const hospital = await db.getHospital(id);
    if (!hospital) {
      return NextResponse.json(
        { error: 'Invalid Hospital ID or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isValid = await comparePassword(password, hospital.password);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid Hospital ID or password' },
        { status: 401 }
      );
    }

    // Return hospital without password
    const { password: _, ...hospitalWithoutPassword } = hospital;

    return NextResponse.json({
      message: 'Login successful',
      user: hospitalWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Login failed' },
      { status: 500 }
    );
  }
}
