import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './modules/auth/auth.routes';
import studentRoutes from './modules/students/students.routes';
import feeRoutes from './modules/fees/fees.routes';
import accountRoutes from './modules/accounts/accounts.routes';
import academicsRoutes from './modules/academics/academics.routes';
import communicationRoutes from './modules/communication/communication.routes';
import hrRoutes from './modules/hr/hr.routes';
import elearningRoutes from './modules/elearning/elearning.routes';
import advancedExamsRoutes from './modules/advanced-exams/advanced-exams.routes';
import infrastructureRoutes from './modules/infrastructure/infrastructure.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import parentRoutes from './modules/parent/parent.routes';
import userRoutes from './modules/users/users.routes';

dotenv.config();

const app = express();
export const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/fees', feeRoutes);
app.use('/api/v1/accounts', accountRoutes);
app.use('/api/v1/academics', academicsRoutes);
app.use('/api/v1/communication', communicationRoutes);
app.use('/api/v1/hr', hrRoutes);
app.use('/api/v1/elearning', elearningRoutes);
app.use('/api/v1/advanced-exams', advancedExamsRoutes);
app.use('/api/v1/infrastructure', infrastructureRoutes);
app.use('/api/v1/parent', parentRoutes);
app.use('/api/v1/users', userRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
