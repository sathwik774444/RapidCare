import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { comparePassword } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { doctorId, doctorName, hospitalName, latitude, longitude, specialization, mobileNumber, password } = body;

    // Validate required fields
    if (!doctorId || !doctorName || !hospitalName || !latitude || !longitude || !specialization || !mobileNumber || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if doctor already exists
    const existing = await db.getDoctor(doctorId);
    if (existing) {
      return NextResponse.json(
        { error: 'Doctor ID already exists' },
        { status: 400 }
      );
    }

    // Create doctor
    const doctor = await db.createDoctor({
      doctorId,
      doctorName,
      hospitalName,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      specialization,
      mobileNumber,
      password,
    });

    // Return doctor without password
    const { password: _, ...doctorWithoutPassword } = doctor;

    return NextResponse.json({
      message: 'Doctor registered successfully',
      user: doctorWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}
