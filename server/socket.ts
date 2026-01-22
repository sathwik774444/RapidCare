import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

export function initializeSocket(server: HTTPServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join room based on role and ID
    socket.on('join-room', (data: { role: string; id: string }) => {
      const room = `${data.role}-${data.id}`;
      socket.join(room);
      console.log(`Client ${socket.id} joined room: ${room}`);
    });

    // Patient case created - notify doctor
    socket.on('patient-case-created', (data: { patientCase: any; doctorId: string }) => {
      io.to(`doctor-${data.doctorId}`).emit('new-emergency', {
        patientCase: data.patientCase,
        message: 'New emergency patient assigned',
      });
    });

    // Patient condition updated - notify doctor
    socket.on('patient-updated', (data: { patientId: string; doctorId: string; update: any }) => {
      io.to(`doctor-${data.doctorId}`).emit('patient-condition-updated', {
        patientId: data.patientId,
        update: data.update,
      });
    });

    // Doctor instruction sent - notify compounder
    socket.on('instruction-sent', (data: { patientId: string; ambulanceId: string; instruction: any }) => {
      io.to(`compounder-${data.ambulanceId}`).emit('new-instruction', {
        patientId: data.patientId,
        instruction: data.instruction,
        message: 'New medical instruction received',
      });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}
