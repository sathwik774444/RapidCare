import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { hospitalId, hospitalName, latitude, longitude, contactNumber, password } = body;

    // Validate required fields
    if (!hospitalId || !hospitalName || !latitude || !longitude || !contactNumber || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if hospital already exists
    const existing = await db.getHospital(hospitalId);
    if (existing) {
      return NextResponse.json(
        { error: 'Hospital ID already exists' },
        { status: 400 }
      );
    }

    // Create hospital
    const hospital = await db.createHospital({
      hospitalId,
      hospitalName,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      contactNumber,
      password,
    });

    // Return hospital without password
    const { password: _, ...hospitalWithoutPassword } = hospital;

    return NextResponse.json({
      message: 'Hospital registered successfully',
      user: hospitalWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}
