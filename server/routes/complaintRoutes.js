import express from 'express';
import { registerComplaint, getComplaintById, getAllComplaints, updateComplaintStatus, getEmployeeComplaints } from '../controllers/complaintController.js';

const router = express.Router();

// Register new complaint (public access)
router.post('/register', registerComplaint);

// Get complaint by ID (public access for tracking)
router.get('/track/:complaintId', getComplaintById);

// Get all complaints (admin only)
router.get('/', getAllComplaints);

// Get complaints assigned to specific employee
router.get('/employee/:employeeId', getEmployeeComplaints);

// Update complaint status (admin/employee only)
router.put('/:complaintId/status', updateComplaintStatus);

export default router; 