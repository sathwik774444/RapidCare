import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { calculateDistance, generateId } from '@/lib/utils';
import { PatientCase } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      ambulanceId,
      patientName,
      age,
      gender,
      emergencyType,
      timeOfIncident,
      severity,
      bloodPressure,
      heartRate,
      oxygenSaturation,
      temperature,
      consciousness,
      bleeding,
      breathingDifficulty,
      severePain,
      injuryDescription,
      firstAidGiven,
      ambulanceLocation,
    } = body;

    // Validate required fields
    if (!ambulanceId || !patientName || !age || !gender || !emergencyType || !severity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get all hospitals (not doctors)
    const hospitals = await db.getAllHospitals();
    
    if (hospitals.length === 0) {
      return NextResponse.json(
        { error: 'No hospitals available. Please register a hospital first.' },
        { status: 400 }
      );
    }

    // Find nearest hospital using Haversine formula
    let nearestHospital = hospitals[0];
    let minDistance = Infinity;

    if (ambulanceLocation && ambulanceLocation.latitude && ambulanceLocation.longitude) {
      for (const hospital of hospitals) {
        const distance = calculateDistance(
          ambulanceLocation.latitude,
          ambulanceLocation.longitude,
          hospital.latitude,
          hospital.longitude
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          nearestHospital = hospital;
        }
      }
    }

    // Create patient case - assign hospital, NOT doctor
    const patientCase: PatientCase = {
      patientId: generateId(),
      ambulanceId,
      assignedHospitalId: nearestHospital.hospitalId,
      assignedHospital: nearestHospital.hospitalName,
      // assignedDoctorId is NOT set at creation time
      patientName,
      age: parseInt(age),
      gender,
      emergencyType,
      timeOfIncident: timeOfIncident || new Date().toISOString(),
      severity,
      initialVitals: {
        bloodPressure,
        heartRate: parseInt(heartRate),
        oxygenSaturation: parseInt(oxygenSaturation),
        temperature: parseFloat(temperature),
      },
      patientCondition: {
        consciousness,
        bleeding: bleeding || false,
        breathingDifficulty: breathingDifficulty || false,
        severePain: severePain || false,
      },
      additionalNotes: {
        injuryDescription: injuryDescription || '',
        firstAidGiven: firstAidGiven || '',
      },
      liveUpdates: [],
      status: 'Stable',
      createdAt: new Date().toISOString(),
      ambulanceLocation,
    };

    const createdCase = await db.createPatientCase(patientCase);

    // Return case without sensitive data
    const { ambulanceLocation: _, ...caseWithoutLocation } = createdCase;

    return NextResponse.json({
      message: 'Patient case created and hospital assigned',
      patientCase: caseWithoutLocation,
      assignedHospital: nearestHospital.hospitalName,
      distance: minDistance !== Infinity ? `${minDistance.toFixed(2)} km` : 'N/A',
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create patient case' },
      { status: 500 }
    );
  }
}
