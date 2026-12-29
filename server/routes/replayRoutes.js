import express from 'express';
import { replayRequest } from '../controllers/replayController.js';

const router = express.Router();
router.post('/:logId', replayRequest);

export default router;
