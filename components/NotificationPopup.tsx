'use client';

import { useEffect } from 'react';
import { Notification } from '@/lib/types';

interface NotificationPopupProps {
  notification: Notification;
  onClose: () => void;
}

export default function NotificationPopup({ notification, onClose }: NotificationPopupProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getSeverityColor = () => {
    switch (notification.severity) {
      case 'Critical':
        return 'border-red-500 bg-red-50';
      case 'Medium':
        return 'border-orange-500 bg-orange-50';
      case 'Low':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-blue-500 bg-blue-50';
    }
  };

  return (
    <div className={`notification-popup ${getSeverityColor()}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-bold text-gray-900 mb-1">{notification.title}</h4>
          <p className="text-sm text-gray-700">{notification.message}</p>
          <p className="text-xs text-gray-500 mt-2">{new Date(notification.timestamp).toLocaleTimeString()}</p>
        </div>
        <button
          onClick={onClose}
          className="ml-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>Done
        </button>
      </div>
    </div>
  );
}
