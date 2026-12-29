import express from 'express';
import { optionalAuth } from '../middleware/authMiddleware.js';
import {
  createSandbox,
  getSandbox,
  updateChaosConfig,
  getLogById
} from '../controllers/sandboxController.js';

const router = express.Router();
router.post('/', optionalAuth, createSandbox);
router.get('/logs/:logId', getLogById);
router.get('/:slug', getSandbox);
router.patch('/:slug/chaos', updateChaosConfig);

export default router;
