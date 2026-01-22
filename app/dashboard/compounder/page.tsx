'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PatientCase, LiveUpdate, DoctorInstruction } from '@/lib/types';
import NotificationPopup from '@/components/NotificationPopup';
import { Notification } from '@/lib/types';

export default function CompounderDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stage, setStage] = useState<'initial' | 'live'>('initial');
  const [currentCase, setCurrentCase] = useState<PatientCase | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [instructions, setInstructions] = useState<DoctorInstruction[]>([]);

  // Initial patient form state
  const [initialForm, setInitialForm] = useState({
    patientName: '',
    age: '',
    gender: 'Male',
    emergencyType: 'Accident' as const,
    timeOfIncident: '',
    severity: 'Medium' as const,
    bloodPressure: '',
    heartRate: '',
    oxygenSaturation: '',
    temperature: '',
    consciousness: 'Conscious' as const,
    bleeding: false,
    breathingDifficulty: false,
    severePain: false,
    injuryDescription: '',
    firstAidGiven: '',
  });

  // Live update form state
  const [liveForm, setLiveForm] = useState({
    heartRate: '',
    oxygenLevel: '',
    bloodPressure: '',
    consciousnessLevel: 'Conscious' as const,
    conditionStatus: 'Stable' as const,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedRole = localStorage.getItem('role');
    
    if (!storedUser || storedRole !== 'compounder') {
      router.push('/');
      return;
    }

    const userData = JSON.parse(storedUser);
    setUser(userData);

    // Try to restore current case from localStorage
    const storedCase = localStorage.getItem('currentCase');
    if (storedCase) {
      try {
        const caseData = JSON.parse(storedCase);
        setCurrentCase(caseData);
        setStage('live');
      } catch (e) {
        // Invalid stored case, ignore
      }
    }
  }, [router]);

  // Save current case to localStorage
  useEffect(() => {
    if (currentCase) {
      localStorage.setItem('currentCase', JSON.stringify(currentCase));
    } else {
      localStorage.removeItem('currentCase');
    }
  }, [currentCase]);

  const handleInitialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Get GPS location (mock for demo - in production, use browser geolocation API)
    const mockLocation = {
      latitude: 28.6139 + (Math.random() - 0.5) * 0.1,
      longitude: 77.2090 + (Math.random() - 0.5) * 0.1,
    };

    try {
      const response = await fetch('/api/patient/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...initialForm,
          ambulanceId: user.ambulanceId,
          ambulanceLocation: mockLocation,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const patientCase = data.patientCase;
      setCurrentCase(patientCase);
      setStage('live');
      localStorage.setItem('currentCase', JSON.stringify(patientCase));
      
      // Show success notification
      addNotification({
        id: Date.now().toString(),
        type: 'alert',
        title: 'Patient Case Created',
        message: `Patient ${data.patientCase.patientName} has been registered. Hospital assigned: ${data.patientCase.assignedHospital}`,
        timestamp: new Date().toISOString(),
        read: false,
        severity: 'Medium',
      });
    } catch (error: any) {
      alert(error.message || 'Failed to create patient case');
    }
  };

  const handleLiveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCase) return;

    try {
      const response = await fetch(`/api/patient/${currentCase.patientId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(liveForm),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const updatedCase = data.patientCase;
      setCurrentCase(updatedCase);
      localStorage.setItem('currentCase', JSON.stringify(updatedCase));
      
      // Reset form
      setLiveForm({
        heartRate: '',
        oxygenLevel: '',
        bloodPressure: '',
        consciousnessLevel: 'Conscious',
        conditionStatus: 'Stable',
      });

      addNotification({
        id: Date.now().toString(),
        type: 'update',
        title: 'Condition Updated',
        message: 'Patient condition has been updated successfully',
        timestamp: new Date().toISOString(),
        read: false,
      });
    } catch (error: any) {
      alert(error.message || 'Failed to update condition');
    }
  };

  const addNotification = (notification: Notification) => {
    setNotifications((prev) => [notification, ...prev]);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Fetch instructions for current case
  useEffect(() => {
    if (!currentCase) return;

    const fetchInstructions = async () => {
      try {
        const response = await fetch(`/api/patient/${currentCase.patientId}/instructions`);
        const data = await response.json();
        if (response.ok) {
          setInstructions(data.instructions);
          
          // Show notification for new instructions
          data.instructions.forEach((inst: DoctorInstruction) => {
            if (!inst.read) {
              addNotification({
                id: `inst-${inst.instructionId}`,
                type: 'instruction',
                title: 'New Medical Instruction',
                message: inst.instruction,
                timestamp: inst.timestamp,
                read: false,
                severity: 'Medium',
              });
            }
          });
        }
      } catch (error) {
        console.error('Failed to fetch instructions:', error);
      }
    };

    const interval = setInterval(fetchInstructions, 3000);
    fetchInstructions();

    return () => clearInterval(interval);
  }, [currentCase]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Compounder Dashboard</h1>
            <p className="text-gray-600">
              Welcome, {user.compounderName} | Ambulance: {user.ambulanceId}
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

      {/* Instructions Banner */}
      {instructions.length > 0 && (
        <div className="max-w-7xl mx-auto mb-6">
          <div className="alert-banner alert-info">
            <h3 className="font-bold text-lg mb-2">Medical Instructions from Doctor</h3>
            {instructions.map((inst) => (
              <div key={inst.instructionId} className="mb-2 p-3 bg-white rounded-lg">
                <p className="text-gray-800">{inst.instruction}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(inst.timestamp).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {stage === 'initial' ? (
          /* Stage 1: Initial Patient Condition Entry */
          <div className="card animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Register New Emergency</h2>
            
            <form onSubmit={handleInitialSubmit} className="space-y-6">
              {/* Patient Basic Info */}
              <div className="border-b pb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Patient Basic Information</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Patient Name *</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={initialForm.patientName}
                      onChange={(e) => setInitialForm({ ...initialForm, patientName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Age *</label>
                    <input
                      type="number"
                      required
                      className="input-field"
                      value={initialForm.age}
                      onChange={(e) => setInitialForm({ ...initialForm, age: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Gender *</label>
                    <select
                      required
                      className="input-field"
                      value={initialForm.gender}
                      onChange={(e) => setInitialForm({ ...initialForm, gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Emergency Details */}
              <div className="border-b pb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Emergency Details</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Emergency Type *</label>
                    <select
                      required
                      className="input-field"
                      value={initialForm.emergencyType}
                      onChange={(e) => setInitialForm({ ...initialForm, emergencyType: e.target.value as any })}
                    >
                      <option value="Accident">Accident</option>
                      <option value="Cardiac">Cardiac</option>
                      <option value="Burn">Burn</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Time of Incident *</label>
                    <input
                      type="datetime-local"
                      required
                      className="input-field"
                      value={initialForm.timeOfIncident}
                      onChange={(e) => setInitialForm({ ...initialForm, timeOfIncident: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Severity *</label>
                    <select
                      required
                      className="input-field"
                      value={initialForm.severity}
                      onChange={(e) => setInitialForm({ ...initialForm, severity: e.target.value as any })}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Initial Vital Signs */}
              <div className="border-b pb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Initial Vital Signs</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Pressure *</label>
                    <input
                      type="text"
                      required
                      placeholder="120/80"
                      className="input-field"
                      value={initialForm.bloodPressure}
                      onChange={(e) => setInitialForm({ ...initialForm, bloodPressure: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Heart Rate (bpm) *</label>
                    <input
                      type="number"
                      required
                      className="input-field"
                      value={initialForm.heartRate}
                      onChange={(e) => setInitialForm({ ...initialForm, heartRate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Oxygen Saturation (%) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      className="input-field"
                      value={initialForm.oxygenSaturation}
                      onChange={(e) => setInitialForm({ ...initialForm, oxygenSaturation: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Temperature (°C) *</label>
                    <input
                      type="number"
                      required
                      step="0.1"
                      className="input-field"
                      value={initialForm.temperature}
                      onChange={(e) => setInitialForm({ ...initialForm, temperature: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Patient Condition */}
              <div className="border-b pb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Patient Condition</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Consciousness Level *</label>
                    <select
                      required
                      className="input-field"
                      value={initialForm.consciousness}
                      onChange={(e) => setInitialForm({ ...initialForm, consciousness: e.target.value as any })}
                    >
                      <option value="Conscious">Conscious</option>
                      <option value="Unconscious">Unconscious</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Conditions</label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                        checked={initialForm.bleeding}
                        onChange={(e) => setInitialForm({ ...initialForm, bleeding: e.target.checked })}
                      />
                      <span>Bleeding</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                        checked={initialForm.breathingDifficulty}
                        onChange={(e) => setInitialForm({ ...initialForm, breathingDifficulty: e.target.checked })}
                      />
                      <span>Breathing Difficulty</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                        checked={initialForm.severePain}
                        onChange={(e) => setInitialForm({ ...initialForm, severePain: e.target.checked })}
                      />
                      <span>Severe Pain</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Additional Notes */}
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Additional Notes</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Injury Description</label>
                    <textarea
                      className="input-field"
                      rows={3}
                      value={initialForm.injuryDescription}
                      onChange={(e) => setInitialForm({ ...initialForm, injuryDescription: e.target.value })}
                      placeholder="Describe the injury or condition..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">First Aid Given</label>
                    <textarea
                      className="input-field"
                      rows={3}
                      value={initialForm.firstAidGiven}
                      onChange={(e) => setInitialForm({ ...initialForm, firstAidGiven: e.target.value })}
                      placeholder="Describe any first aid provided..."
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary w-full">
                Register Emergency & Assign Hospital
              </button>
            </form>
          </div>
        ) : (
          /* Stage 2: Live Condition Updates */
          <div className="space-y-6">
            {/* Current Patient Info */}
            {currentCase && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Current Patient: {currentCase.patientName}</h2>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Age:</span> <span className="font-semibold">{currentCase.age}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Emergency Type:</span>{' '}
                    <span className="font-semibold">{currentCase.emergencyType}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Assigned Hospital:</span>{' '}
                    <span className="font-semibold">{currentCase.assignedHospital}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Live Update Form */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Update Patient Condition</h2>
              
              <form onSubmit={handleLiveUpdate} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Heart Rate (bpm) *</label>
                    <input
                      type="number"
                      required
                      className="input-field"
                      value={liveForm.heartRate}
                      onChange={(e) => setLiveForm({ ...liveForm, heartRate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Oxygen Level (%) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      className="input-field"
                      value={liveForm.oxygenLevel}
                      onChange={(e) => setLiveForm({ ...liveForm, oxygenLevel: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Pressure *</label>
                    <input
                      type="text"
                      required
                      placeholder="120/80"
                      className="input-field"
                      value={liveForm.bloodPressure}
                      onChange={(e) => setLiveForm({ ...liveForm, bloodPressure: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Consciousness Level *</label>
                    <select
                      required
                      className="input-field"
                      value={liveForm.consciousnessLevel}
                      onChange={(e) => setLiveForm({ ...liveForm, consciousnessLevel: e.target.value as any })}
                    >
                      <option value="Conscious">Conscious</option>
                      <option value="Unconscious">Unconscious</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Condition Status *</label>
                    <select
                      required
                      className="input-field"
                      value={liveForm.conditionStatus}
                      onChange={(e) => setLiveForm({ ...liveForm, conditionStatus: e.target.value as any })}
                    >
                      <option value="Improving">Improving</option>
                      <option value="Stable">Stable</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full">
                  Update Condition
                </button>
              </form>
            </div>

            {/* Recent Updates */}
            {currentCase && currentCase.liveUpdates.length > 0 && (
              <div className="card">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Recent Updates</h3>
                <div className="space-y-3">
                  {currentCase.liveUpdates.slice().reverse().map((update, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="grid md:grid-cols-4 gap-2 text-sm">
                        <div>HR: <span className="font-semibold">{update.heartRate} bpm</span></div>
                        <div>O2: <span className="font-semibold">{update.oxygenLevel}%</span></div>
                        <div>BP: <span className="font-semibold">{update.bloodPressure}</span></div>
                        <div>
                          Status:{' '}
                          <span className={`status-badge status-${update.conditionStatus.toLowerCase()}`}>
                            {update.conditionStatus}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(update.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                setStage('initial');
                setCurrentCase(null);
                localStorage.removeItem('currentCase');
                setInitialForm({
                  patientName: '',
                  age: '',
                  gender: 'Male',
                  emergencyType: 'Accident',
                  timeOfIncident: '',
                  severity: 'Medium',
                  bloodPressure: '',
                  heartRate: '',
                  oxygenSaturation: '',
                  temperature: '',
                  consciousness: 'Conscious',
                  bleeding: false,
                  breathingDifficulty: false,
                  severePain: false,
                  injuryDescription: '',
                  firstAidGiven: '',
                });
              }}
              className="btn-secondary"
            >
              Register New Emergency
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
