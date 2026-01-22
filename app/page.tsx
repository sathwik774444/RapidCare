'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LandingPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<'hospital' | 'compounder' | null>(null);

  useEffect(() => {
    // Check for stored role
    const storedRole = localStorage.getItem('selectedRole');
    if (storedRole) {
      setSelectedRole(storedRole as 'hospital' | 'compounder');
    }
  }, []);

  const handleRoleSelect = (role: 'hospital' | 'compounder') => {
    setSelectedRole(role);
    localStorage.setItem('selectedRole', role);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12 animate-fade-in">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 animate-slide-up">
          RapidCare
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 mb-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          Real-Time Emergency Patient Coordination
        </p>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
          Connecting ambulances and hospitals for seamless emergency care coordination
        </p>
      </div>

      {/* Role Selection Cards */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full mb-12">
        {/* Hospital Card */}
        <div
          className={`card cursor-pointer transform transition-all duration-300 hover:scale-105 ${
            selectedRole === 'hospital' ? 'ring-4 ring-primary-500 shadow-2xl' : ''
          } animate-slide-up`}
          style={{ animationDelay: '0.3s' }}
          onClick={() => handleRoleSelect('hospital')}
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-10 h-10 text-primary-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Hospital</h2>
            <p className="text-gray-600 mb-6">
              Receive emergency alerts, monitor patient conditions, and provide real-time medical instructions
            </p>
            {selectedRole === 'hospital' && (
              <div className="space-y-3 animate-fade-in">
                <Link href="/auth/register?role=hospital" className="btn-primary block text-center">
                  Register as Hospital
                </Link>
                <Link href="/auth/login?role=hospital" className="btn-secondary block text-center">
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Compounder Card */}
        <div
          className={`card cursor-pointer transform transition-all duration-300 hover:scale-105 ${
            selectedRole === 'compounder' ? 'ring-4 ring-primary-500 shadow-2xl' : ''
          } animate-slide-up`}
          style={{ animationDelay: '0.4s' }}
          onClick={() => handleRoleSelect('compounder')}
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-10 h-10 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Compounder</h2>
            <p className="text-gray-600 mb-6">
              Register emergencies, update patient conditions, and receive real-time medical instructions
            </p>
            {selectedRole === 'compounder' && (
              <div className="space-y-3 animate-fade-in">
                <Link href="/auth/register?role=compounder" className="btn-primary block text-center">
                  Register as Compounder
                </Link>
                <Link href="/auth/login?role=compounder" className="btn-secondary block text-center">
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-4xl w-full grid md:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Real-Time Updates</h3>
          <p className="text-sm text-gray-600">Instant notifications and live condition monitoring</p>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Auto Hospital Selection</h3>
          <p className="text-sm text-gray-600">Nearest hospital automatically assigned</p>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Seamless Coordination</h3>
          <p className="text-sm text-gray-600">Direct communication between medical teams</p>
        </div>
      </div>
    </div>
  );
}
