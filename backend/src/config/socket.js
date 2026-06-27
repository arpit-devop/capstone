import { Server } from "socket.io";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`📡 Client connected: ${socket.id}`);

    // Join a room based on the patient's ID so families only get relevant alerts
    socket.on("join-patient-room", (patientId) => {
      socket.join(patientId);
      console.log(`User joined room: ${patientId}`);
    });

    // Handle instant SOS from dashboard
    socket.on("trigger-sos", (data) => {
      // Broadcast SOS to everyone watching this patient
      io.to(data.patientId).emit("sos-alert", data);
      console.log(`🚨 SOS triggered for room: ${data.patientId}`);
    });

    socket.on("disconnect", () => {
      console.log(`📡 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};
