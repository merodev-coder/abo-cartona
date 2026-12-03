import { Router } from 'express';
import { login } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/login', login);
router.get('/session', authMiddleware, (_req, res) => {
  res.set('Cache-Control', 'no-store').status(204).end();
});

export default router;
