import http from "http";
import { Server } from "socket.io";
import cors from 'cors';
import dotenv from 'dotenv';
import setupSocket from "./index.js";
 import socketAuth from "./socketAuth.js";
import parseOrigins from '../utils/parseOrigins.js';

export default function initializeSocket(app) {

    // Create HTTP Server
    const server = http.createServer(app);

    const allowedOrigins = [
        ...parseOrigins(process.env.CLIENT_URL),
        ...parseOrigins(process.env.CORS_ORIGIN),
    ];

    // Create Socket.IO Server
    const io = new Server(server, {
        cors: {
            origin: allowedOrigins.length > 0 ? allowedOrigins : 'http://localhost:5173',
            credentials: true
        }
    });

    // Authentication
    io.use(socketAuth);

    // Expose io to Express request handlers (req.app.get('io')) so REST
    // controllers can emit real-time events (e.g. workspace join requests).
    app.set('io', io);

    // Register all socket events
    setupSocket(io);

    return server;
}