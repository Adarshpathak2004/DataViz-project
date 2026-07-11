import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors';
import dotenv from 'dotenv'
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import ConnectDB from './config/mongo.config.js';
import passport from './config/passportconfig.js';
import DatasetRoutes from './routes/datasetUpload.js';
import UserRoutes from './routes/auth.route.js';
// import chartRoutes from './routes/chart.route.js';
 import dashboardRoutes from './routes/dashboardroute.js';
 import workspaceRoutes from './routes/workspaceRoutes.js';
 import workspaceMemberRoutes from './routes/workspaceMemberRoutes.js';
 import docRoutes from './routes/docRoutes.js';
 import chatRoutes from './routes/chatRoutes.js';
 import annotationRoutes from './routes/annotationRoutes.js';
 //import setupSocket from './socket/index.js';
import initializeSocket from "./socket/socket.server.js"
import chartRoutes from './routes/chartRoutes.js';



dotenv.config();
ConnectDB();

const app=express()
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(helmet());
app.use(compression());

const parseOrigins = (value) => (value || '')
    .split(',')
    .map((entry) => entry.trim().replace(/\/$/, ''))
    .filter(Boolean);

const allowedOrigins = [
    ...parseOrigins(process.env.CLIENT_URL),
    ...parseOrigins(process.env.CORS_ORIGIN),
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // In development, allow any localhost origin for convenience.
        if (!isProduction && origin.startsWith('http://localhost:')) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin.replace(/\/$/, ''))) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
}));

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
}));

app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(passport.initialize());

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});


app.use('/api/dataset',DatasetRoutes);
app.use(UserRoutes);
app.use('/api/workspace',workspaceRoutes);
app.use('/api/workspace',workspaceMemberRoutes);
app.use('/api/docs',docRoutes);
app.use('/api/chat',chatRoutes);
app.use('/api/annotations',annotationRoutes);
// app.use('/api/chart',chartRoutes);
 app.use('/api/dashboard',dashboardRoutes);
// app.use('/api/workspace',workspaceRoutes);
app.use('/api/chart',chartRoutes);



// Initilize socket server
 const PORT=process.env.PORT || 5000;
const server = initializeSocket(app);


server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`)
});

const shutdown = (signal) => {
    console.log(`${signal} received: closing server gracefully`);
    server.close(async () => {
        await mongoose.connection.close();
        console.log('HTTP server and MongoDB connection closed');
        process.exit(0);
    });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));


