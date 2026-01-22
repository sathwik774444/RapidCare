import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RapidCare - Emergency Patient Coordination',
  description: 'Real-time emergency coordination platform connecting ambulances and hospitals',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
