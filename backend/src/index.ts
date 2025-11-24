import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { runMigrations } from './database/migrate';
import apiRouter from './routes/api';
import { MockDataService } from './services/MockDataService';
import { ReputationEngine } from './services/ReputationEngine';
import { SubjectRepository } from './database/repositories/SubjectRepository';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', apiRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'VeritasOS Backend API',
    version: '1.0.0',
    description: 'Decentralized Reputation Layer for Trusted AI Agents',
    endpoints: {
      health: '/api/health',
      stats: '/api/stats',
      reputation: '/api/reputation/:subjectId',
      reputationByHandle: '/api/reputation/by-handle/:handle',
      top: '/api/top?limit=20',
      contentTrust: '/api/content-trust?url=...',
      mcpTools: '/api/mcp/tools (GET)',
      mcpInvoke: '/api/mcp/invoke (POST)',
    },
  });
});

// Initialize function
async function initialize() {
  console.log('Initializing VeritasOS Backend...');
  
  // Run database migrations
  runMigrations();
  
  // Check if we need to generate mock data
  const subjectCount = SubjectRepository.count();
  if (subjectCount === 0) {
    console.log('No subjects found. Generating mock data...');
    MockDataService.generateMockData();
    
    // Compute initial reputations
    console.log('Computing initial reputation scores...');
    const engine = new ReputationEngine();
    await engine.computeAllReputations();
    
    // Show statistics
    const stats = engine.getStatistics();
    console.log('Reputation statistics:', stats);
  } else {
    console.log(`Found ${subjectCount} existing subjects in database`);
  }
}

// Start server
async function start() {
  try {
    await initialize();
    
    app.listen(PORT, () => {
      console.log(`🚀 VeritasOS Backend running on http://localhost:${PORT}`);
      console.log(`📊 API Documentation: http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
