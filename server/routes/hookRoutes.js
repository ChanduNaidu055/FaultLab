import express from 'express';
import rateLimit from 'express-rate-limit';
import { handleIncomingHook } from '../controllers/hookController.js';

const router = express.Router();

const hookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  message: { error: 'Rate limit exceeded for this FaultLab hook.' }
});

// Express 5 syntax: matches /hook/:slug AND /hook/:slug/any/nested/path
router.all('/:slug', hookLimiter, handleIncomingHook);
router.all('/:slug/*splat', hookLimiter, handleIncomingHook);

export default router;
