# RapidCare - Real-Time Emergency Patient Coordination System

A modern, responsive web application for coordinating emergency patient care between ambulances (compounders) and hospitals (doctors) in real-time.

## Features

- **Role-based Authentication**: Separate registration and login for Doctors and Compounders
- **Automatic Hospital Selection**: Backend automatically selects nearest hospital based on GPS coordinates
- **Real-time Communication**: WebSocket-based instant notifications and updates
- **Live Patient Monitoring**: Continuous condition updates from ambulance to hospital
- **Doctor Instructions**: Real-time medical instructions from doctors to compounders
- **Fully Responsive**: Works seamlessly on mobile, tablet, and desktop

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes, Express
- **Real-time**: Socket.IO
- **Database**: MongoDB with Mongoose

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB installed and running (local or MongoDB Atlas)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

3. Update `.env.local` with your MongoDB connection string:
```
MONGODB_URI=mongodb://localhost:27017/rapidcare
```
For MongoDB Atlas, use:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rapidcare
```

4. Make sure MongoDB is running:
   - **Local MongoDB**: Start MongoDB service on your machine
   - **MongoDB Atlas**: Use the connection string from your Atlas cluster

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

- `/app` - Next.js app directory with pages and API routes
- `/components` - Reusable React components
- `/lib` - Utility functions, database connection, and Mongoose models
  - `/lib/models` - MongoDB schemas (Doctor, Compounder, PatientCase, DoctorInstruction)
- `/server` - Socket.IO server setup

## Database

The application uses **MongoDB** with **Mongoose** for data persistence. All data is stored in MongoDB collections:

- `doctors` - Doctor/hospital information
- `compounders` - Ambulance/compounder information
- `patientcases` - Patient emergency cases
- `doctorinstructions` - Medical instructions from doctors

## Usage

1. **Landing Page**: Select your role (Doctor or Compounder)
2. **Registration**: Create an account with role-specific fields
3. **Login**: Access your dashboard
4. **Compounder**: Register emergencies and update patient conditions
5. **Doctor**: Receive alerts, monitor patients, and send instructions
