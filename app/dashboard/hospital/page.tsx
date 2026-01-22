'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PatientCase, DoctorInstruction } from '@/lib/types';
import NotificationPopup from '@/components/NotificationPopup';
import { Notification } from '@/lib/types';

export default function HospitalDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [patientCases, setPatientCases] = useState<PatientCase[]>([]);
  const [selectedCase, setSelectedCase] = useState<PatientCase | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [instructionText, setInstructionText] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedRole = localStorage.getItem('role');
    
    if (!storedUser || storedRole !== 'hospital') {
      router.push('/');
      return;
    }

    setUser(JSON.parse(storedUser));
  }, [router]);

  // Fetch patient cases by hospitalId
  useEffect(() => {
    if (!user) return;

    const fetchCases = async () => {
      try {
        const response = await fetch(`/api/hospital/${user.hospitalId}/cases`);
        const data = await response.json();
        if (response.ok) {
          const previousCases = patientCases;
          setPatientCases(data.cases);
          
          // Check for new cases
          const newCases = data.cases.filter((c: PatientCase) => {
            const existing = previousCases.find(pc => pc.patientId === c.patientId);
            return !existing;
          });
          
          newCases.forEach((newCase: PatientCase) => {
            addNotification({
              id: `case-${newCase.patientId}`,
              type: 'alert',
              title: 'New Emergency Assigned',
              message: `Patient ${newCase.patientName} - ${newCase.emergencyType} (${newCase.severity})`,
              timestamp: newCase.createdAt,
              read: false,
              severity: newCase.severity,
            });
          });

          // Update selected case if it exists
          setSelectedCase((prev) => {
            if (prev) {
              const updatedCase = data.cases.find((c: PatientCase) => c.patientId === prev.patientId);
              return updatedCase || prev;
            }
            return prev;
          });
        }
      } catch (error) {
        console.error('Failed to fetch cases:', error);
      }
    };

    fetchCases();
    const interval = setInterval(fetchCases, 5000);
    return () => clearInterval(interval);
  }, [user]);

  // Monitor for critical condition changes
  useEffect(() => {
    if (!selectedCase) return;

    const checkCritical = () => {
      if (selectedCase.status === 'Critical' || selectedCase.severity === 'Critical') {
        addNotification({
          id: `critical-${selectedCase.patientId}-${Date.now()}`,
          type: 'alert',
          title: 'Critical Condition Alert',
          message: `Patient ${selectedCase.patientName} condition is critical`,
          timestamp: new Date().toISOString(),
          read: false,
          severity: 'Critical',
        });
      }
    };

    const interval = setInterval(checkCritical, 10000);
    return () => clearInterval(interval);
  }, [selectedCase]);

  const handleSendInstruction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase || !instructionText.trim()) return;

    try {
      const response = await fetch(`/api/patient/${selectedCase.patientId}/instruction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hospitalId: user.hospitalId, // Use hospitalId instead of doctorId
          instruction: instructionText,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setInstructionText('');
      
      addNotification({
        id: Date.now().toString(),
        type: 'success',
        title: 'Instruction Sent',
        message: 'Your instruction has been sent to the compounder',
        timestamp: new Date().toISOString(),
        read: false,
      });
    } catch (error: any) {
      alert(error.message || 'Failed to send instruction');
    }
  };

  const addNotification = (notification: Notification) => {
    setNotifications((prev) => [notification, ...prev]);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      Critical: 'status-critical',
      Medium: 'status-medium',
      Low: 'status-low',
    };
    return colors[severity as keyof typeof colors] || 'status-low';
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      Critical: 'status-critical',
      Stable: 'status-stable',
      Improving: 'status-improving',
    };
    return colors[status as keyof typeof colors] || 'status-stable';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Hospital Dashboard</h1>
            <p className="text-gray-600">
              Welcome, {user.hospitalName}
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('user');
              localStorage.removeItem('role');
              router.push('/');
            }}
            className="btn-secondary"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <NotificationPopup
            key={notification.id}
            notification={notification}
            onClose={() => removeNotification(notification.id)}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* Left Column: Emergency Alerts */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Emergency Alerts</h2>
            {patientCases.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No active emergencies</p>
            ) : (
              <div className="space-y-3">
                {patientCases.map((case_) => (
                  <div
                    key={case_.patientId}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedCase?.patientId === case_.patientId
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedCase(case_)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-gray-900">{case_.patientName}</h3>
                      <span className={`status-badge ${getSeverityBadge(case_.severity)}`}>
                        {case_.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{case_.emergencyType}</p>
                    <p className="text-xs text-gray-500">
                      Ambulance: {case_.ambulanceId}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(case_.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Patient Details & Instructions */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCase ? (
            <>
              {/* Patient Condition Panel */}
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Patient Condition</h2>
                
                {/* Patient Details */}
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">Patient Information</h3>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-gray-600">Name:</span> <span className="font-semibold">{selectedCase.patientName}</span></p>
                      <p><span className="text-gray-600">Age:</span> <span className="font-semibold">{selectedCase.age}</span></p>
                      <p><span className="text-gray-600">Gender:</span> <span className="font-semibold">{selectedCase.gender}</span></p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">Emergency Details</h3>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-gray-600">Type:</span> <span className="font-semibold">{selectedCase.emergencyType}</span></p>
                      <p><span className="text-gray-600">Severity:</span> <span className={`status-badge ${getSeverityBadge(selectedCase.severity)}`}>{selectedCase.severity}</span></p>
                      <p><span className="text-gray-600">Time:</span> <span className="font-semibold">{new Date(selectedCase.timeOfIncident).toLocaleString()}</span></p>
                    </div>
                  </div>
                </div>

                {/* Initial Vitals */}
                <div className="border-t pt-4 mb-6">
                  <h3 className="font-semibold text-gray-700 mb-3">Initial Vital Signs</h3>
                  <div className="grid md:grid-cols-4 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Blood Pressure</p>
                      <p className="font-bold text-lg">{selectedCase.initialVitals.bloodPressure}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Heart Rate</p>
                      <p className="font-bold text-lg">{selectedCase.initialVitals.heartRate} bpm</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Oxygen Saturation</p>
                      <p className="font-bold text-lg">{selectedCase.initialVitals.oxygenSaturation}%</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Temperature</p>
                      <p className="font-bold text-lg">{selectedCase.initialVitals.temperature}°C</p>
                    </div>
                  </div>
                </div>

                {/* Patient Condition */}
                <div className="border-t pt-4 mb-6">
                  <h3 className="font-semibold text-gray-700 mb-3">Patient Condition</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Consciousness: <span className="font-semibold">{selectedCase.patientCondition.consciousness}</span></p>
                      <div className="space-y-1">
                        {selectedCase.patientCondition.bleeding && (
                          <span className="inline-block px-2 py-1 bg-red-100 text-red-800 text-xs rounded mr-2">Bleeding</span>
                        )}
                        {selectedCase.patientCondition.breathingDifficulty && (
                          <span className="inline-block px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded mr-2">Breathing Difficulty</span>
                        )}
                        {selectedCase.patientCondition.severePain && (
                          <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded mr-2">Severe Pain</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Additional Notes:</p>
                      <p className="text-sm text-gray-800">{selectedCase.additionalNotes.injuryDescription || 'N/A'}</p>
                      <p className="text-sm text-gray-800 mt-2">{selectedCase.additionalNotes.firstAidGiven || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Live Updates */}
                {selectedCase.liveUpdates.length > 0 && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-gray-700 mb-3">Live Condition Updates</h3>
                    <div className="space-y-3">
                      {selectedCase.liveUpdates.slice().reverse().map((update, index) => (
                        <div key={index} className="p-4 bg-blue-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-gray-600">{new Date(update.timestamp).toLocaleString()}</span>
                            <span className={`status-badge ${getStatusBadge(update.conditionStatus)}`}>
                              {update.conditionStatus}
                            </span>
                          </div>
                          <div className="grid md:grid-cols-4 gap-2 text-sm">
                            <div>HR: <span className="font-semibold">{update.heartRate} bpm</span></div>
                            <div>O2: <span className="font-semibold">{update.oxygenLevel}%</span></div>
                            <div>BP: <span className="font-semibold">{update.bloodPressure}</span></div>
                            <div>Conscious: <span className="font-semibold">{update.consciousnessLevel}</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Hospital Instructions Panel */}
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Send Medical Instructions</h2>
                <form onSubmit={handleSendInstruction} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Instruction *
                    </label>
                    <textarea
                      required
                      className="input-field"
                      rows={4}
                      value={instructionText}
                      onChange={(e) => setInstructionText(e.target.value)}
                      placeholder="e.g., Maintain oxygen at 5L/min, Monitor BP every 3 minutes, Keep patient in recovery position..."
                    />
                  </div>
                  <button type="submit" className="btn-primary w-full">
                    Send Instruction to Compounder
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="card">
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-500 text-lg">Select an emergency case to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
