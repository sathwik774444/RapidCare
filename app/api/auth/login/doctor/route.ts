import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { comparePassword } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, password } = body;

    if (!id || !password) {
      return NextResponse.json(
        { error: 'Doctor ID and password are required' },
        { status: 400 }
      );
    }

    // Get doctor
    const doctor = await db.getDoctor(id);
    if (!doctor) {
      return NextResponse.json(
        { error: 'Invalid Doctor ID or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isValid = await comparePassword(password, doctor.password);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid Doctor ID or password' },
        { status: 401 }
      );
    }

    // Return doctor without password
    const { password: _, ...doctorWithoutPassword } = doctor;

    return NextResponse.json({
      message: 'Login successful',
      user: doctorWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Login failed' },
      { status: 500 }
    );
  }
}
