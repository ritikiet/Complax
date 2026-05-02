import express from 'express';
import { register, login, getAllUsers, getUserById, updateUser, deleteUser, forgotPassword } from '../controllers/userController.js';
import { validateUserRegistration } from '../utils/validation.js';
import { validationError } from '../utils/responseHandler.js';

const router = express.Router();

// Register user
router.post('/register', async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, message: 'Request body is required' });
    }
    const validation = validateUserRegistration(req.body);
    if (!validation.isValid) {
      return validationError(res, 'Validation failed', validation.errors);
    }
    await register(req, res);
  } catch (error) {
    console.error('Route error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, message: 'Request body is required' });
    }
    await login(req, res);
  } catch (error) {
    console.error('Route error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, message: 'Request body is required' });
    }
    await forgotPassword(req, res);
  } catch (error) {
    console.error('Route error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
});

// Get all users
router.get('/', getAllUsers);

// Get user by ID
router.get('/:id', getUserById);

// Update user
router.put('/:id', updateUser);

// Delete user
router.delete('/:id', deleteUser);

export default router; 