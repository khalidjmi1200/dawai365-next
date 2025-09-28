import { NextRequest, NextResponse } from "next/server";

// Mock database - replace with actual database
let prescriptions: any[] = [];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { file_url, doctor_name, patient_name, prescription_date, notes } = body;

    if (!file_url || !doctor_name || !patient_name || !prescription_date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const prescription = {
      id: `rx_${Date.now()}`,
      file_url,
      doctor_name,
      patient_name,
      prescription_date,
      notes: notes || '',
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    prescriptions.push(prescription);

    return NextResponse.json({ 
      prescription,
      message: 'Prescription submitted successfully' 
    });
  } catch (error) {
    console.error('Prescription submission error:', error);
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 });
  }
}

export async function GET() {
  try {
    return NextResponse.json({ prescriptions });
  } catch (error) {
    console.error('Get prescriptions error:', error);
    return NextResponse.json({ error: 'Failed to fetch prescriptions' }, { status: 500 });
  }
}