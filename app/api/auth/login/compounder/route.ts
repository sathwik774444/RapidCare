import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { comparePassword } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, password } = body;

    if (!id || !password) {
      return NextResponse.json(
        { error: 'Ambulance ID and password are required' },
        { status: 400 }
      );
    }

    // Get compounder
    const compounder = await db.getCompounder(id);
    if (!compounder) {
      return NextResponse.json(
        { error: 'Invalid Ambulance ID or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isValid = await comparePassword(password, compounder.password);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid Ambulance ID or password' },
        { status: 401 }
      );
    }

    // Return compounder without password
    const { password: _, ...compounderWithoutPassword } = compounder;

    return NextResponse.json({
      message: 'Login successful',
      user: compounderWithoutPassword,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Login failed' },
      { status: 500 }
    );
  }
}
