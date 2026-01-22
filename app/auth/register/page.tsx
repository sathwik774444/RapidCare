'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') as 'doctor' | 'compounder' | null;

  const [formData, setFormData] = useState({
    // Doctor fields
    doctorId: '',
    doctorName: '',
    hospitalName: '',
    latitude: '',
    longitude: '',
    specialization: '',
    mobileNumber: '',
    // Compounder fields
    ambulanceId: '',
    ambulanceNumber: '',
    compounderName: '',
    driverName: '',
    // Common
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!role || (role !== 'doctor' && role !== 'compounder')) {
      router.push('/');
    }
  }, [role, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const endpoint = role === 'doctor' ? '/api/auth/register/doctor' : '/api/auth/register/compounder';
      const payload = role === 'doctor' 
        ? {
            doctorId: formData.doctorId,
            doctorName: formData.doctorName,
            hospitalName: formData.hospitalName,
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude),
            specialization: formData.specialization,
            mobileNumber: formData.mobileNumber,
            password: formData.password,
          }
        : {
            ambulanceId: formData.ambulanceId,
            ambulanceNumber: formData.ambulanceNumber,
            compounderName: formData.compounderName,
            driverName: formData.driverName,
            mobileNumber: formData.mobileNumber,
            password: formData.password,
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Store user info and redirect
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('role', role || '');
      router.push(role === 'doctor' ? '/dashboard/doctor' : '/dashboard/compounder');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!role) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="card max-w-2xl w-full animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Register as {role === 'doctor' ? 'Doctor' : 'Compounder'}
          </h1>
          <p className="text-gray-600">Create your account to get started</p>
        </div>

        {error && (
          <div className="alert-banner alert-critical mb-6">
            <p className="font-semibold">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {role === 'doctor' ? (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Doctor ID *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.doctorId}
                  onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                  placeholder="Enter unique Doctor ID"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.doctorName}
                  onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hospital Name *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  placeholder="Enter hospital name"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Hospital Latitude *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    className="input-field"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    placeholder="e.g., 28.6139"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Hospital Longitude *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    className="input-field"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    placeholder="e.g., 77.2090"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Specialization *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="e.g., Emergency Medicine, Cardiology"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  className="input-field"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  placeholder="Enter mobile number"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ambulance ID *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.ambulanceId}
                  onChange={(e) => setFormData({ ...formData, ambulanceId: e.target.value })}
                  placeholder="Enter unique Ambulance ID"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ambulance Number *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.ambulanceNumber}
                  onChange={(e) => setFormData({ ...formData, ambulanceNumber: e.target.value })}
                  placeholder="Enter vehicle registration number"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Compounder Name *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.compounderName}
                  onChange={(e) => setFormData({ ...formData, compounderName: e.target.value })}
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Driver Name *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.driverName}
                  onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                  placeholder="Enter driver name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  className="input-field"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  placeholder="Enter mobile number"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password *
            </label>
            <input
              type="password"
              required
              className="input-field"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter password"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm Password *
            </label>
            <input
              type="password"
              required
              className="input-field"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="Confirm password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link href={`/auth/login?role=${role}`} className="text-primary-600 font-semibold hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
