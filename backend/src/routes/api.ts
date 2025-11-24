import { Router, Request, Response } from 'express';
import { ReputationRepository } from '../database/repositories/ReputationRepository';
import { SubjectRepository } from '../database/repositories/SubjectRepository';
import { EdgeRepository } from '../database/repositories/EdgeRepository';
import { mcpServer } from '../mcp/server';

const router = Router();

/**
 * GET /api/health - Health check endpoint
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'veritasos-backend',
  });
});

/**
 * GET /api/stats - Get database statistics
 */
router.get('/stats', (req: Request, res: Response) => {
  try {
    const stats = {
      subjects: SubjectRepository.count(),
      edges: EdgeRepository.count(),
      reputationProfiles: ReputationRepository.count(),
    };
    res.json(stats);
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

/**
 * GET /api/reputation/:subjectId - Get reputation for a subject
 */
router.get('/reputation/:subjectId', (req: Request, res: Response) => {
  try {
    const { subjectId } = req.params;
    
    // First, find the subject
    const subject = SubjectRepository.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    // Get reputation profile
    const profile = ReputationRepository.findBySubjectId(subjectId);
    if (!profile) {
      return res.status(404).json({ error: 'Reputation profile not found for this subject' });
    }

    // Return combined data
    res.json({
      subject: {
        id: subject.id,
        handle: subject.handle,
        displayName: subject.displayName,
        type: subject.type,
      },
      reputation: {
        overallScore: profile.overallScore,
        scores: profile.scores,
        algorithmVersion: profile.algorithmVersion,
        computedAt: profile.computedAt,
        ual: profile.ual,
        explanation: profile.explanation,
      },
    });
  } catch (error) {
    console.error('Reputation query error:', error);
    res.status(500).json({ error: 'Failed to fetch reputation' });
  }
});

/**
 * GET /api/reputation/by-handle/:handle - Get reputation by handle
 */
router.get('/reputation/by-handle/:handle', (req: Request, res: Response) => {
  try {
    let { handle } = req.params;
    
    // Add @ prefix if not present
    if (!handle.startsWith('@')) {
      handle = '@' + handle;
    }
    
    // Find subject by handle
    const subject = SubjectRepository.findByHandle(handle);
    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    // Get reputation profile
    const profile = ReputationRepository.findBySubjectId(subject.id);
    if (!profile) {
      return res.status(404).json({ error: 'Reputation profile not found for this subject' });
    }

    // Return combined data
    res.json({
      subject: {
        id: subject.id,
        handle: subject.handle,
        displayName: subject.displayName,
        type: subject.type,
      },
      reputation: {
        overallScore: profile.overallScore,
        scores: profile.scores,
        algorithmVersion: profile.algorithmVersion,
        computedAt: profile.computedAt,
        ual: profile.ual,
        explanation: profile.explanation,
      },
    });
  } catch (error) {
    console.error('Reputation query by handle error:', error);
    res.status(500).json({ error: 'Failed to fetch reputation' });
  }
});

/**
 * GET /api/top - Get top N subjects by reputation
 */
router.get('/top', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const profiles = ReputationRepository.findTopN(limit);

    // Enrich with subject data
    const results = profiles.map(profile => {
      const subject = SubjectRepository.findById(profile.subjectId);
      return {
        subject: subject ? {
          id: subject.id,
          handle: subject.handle,
          displayName: subject.displayName,
          type: subject.type,
        } : null,
        reputation: {
          overallScore: profile.overallScore,
          scores: profile.scores,
          algorithmVersion: profile.algorithmVersion,
          computedAt: profile.computedAt,
          ual: profile.ual,
          explanation: profile.explanation,
        },
      };
    });

    res.json(results);
  } catch (error) {
    console.error('Top query error:', error);
    res.status(500).json({ error: 'Failed to fetch top reputations' });
  }
});

/**
 * GET /api/content-trust - Get content trust score (stretch goal)
 */
router.get('/content-trust', (req: Request, res: Response) => {
  const { url } = req.query;
  
  if (!url) {
    return res.status(400).json({ error: 'URL parameter required' });
  }
  
  // Mock implementation for stretch goal
  res.json({
    url,
    verdict: 'unknown',
    confidence: 0,
    message: 'Content trust evaluation not yet implemented',
  });
});

/**
 * GET /api/mcp/tools - List available MCP tools for AI agents
 */
router.get('/mcp/tools', (req: Request, res: Response) => {
  try {
    const tools = mcpServer.listTools();
    res.json({
      success: true,
      tools,
      server: 'veritasos-mcp-v1',
      description: 'Model Context Protocol tools for reputation queries',
    });
  } catch (error) {
    console.error('MCP tools list error:', error);
    res.status(500).json({ error: 'Failed to list MCP tools' });
  }
});

/**
 * POST /api/mcp/invoke - Invoke an MCP tool
 */
router.post('/mcp/invoke', async (req: Request, res: Response) => {
  try {
    const { toolName, parameters } = req.body;
    
    if (!toolName) {
      return res.status(400).json({ error: 'toolName is required' });
    }
    
    const result = await mcpServer.invokeTool(toolName, parameters || {});
    res.json(result);
  } catch (error) {
    console.error('MCP tool invocation error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Tool invocation failed',
    });
  }
});

export default router;
