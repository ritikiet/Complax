import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true,
    required: true,
    default: function() {
      // Generate a unique complaint ID with timestamp and random number
      const timestamp = Date.now().toString(36);
      const random = Math.random().toString(36).substr(2, 5);
      return `COMP-${timestamp}-${random}`.toUpperCase();
    }
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Technical', 'Service', 'Billing', 'General', 'Other']
  },
  priority: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  status: {
    type: String,
    required: true,
    enum: ['complaintRegistered', 'employeeAllotedToComplain', 'complaintSolved'],
    default: 'complaintRegistered'
  },
  // Complainant Details
  complainantName: {
    type: String,
    required: true,
    trim: true
  },
  complainantEmail: {
    type: String,
    required: true,
    trim: true
  },
  complainantPhone: {
    type: String,
    required: true,
    trim: true
  },
  // Address Details
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    pincode: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true,
      default: 'India'
    }
  },
  // Image Details
  complaintImage: {
    publicId: {
      type: String,
      required: false
    },
    url: {
      type: String,
      required: false
    }
  },
  // Assignment Details
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assignedAt: {
    type: Date,
    default: null
  },
  // Resolution Details
  resolvedAt: {
    type: Date,
    default: null
  },
  resolutionNotes: {
    type: String,
    trim: true
  },
  resolutionImage: {
    publicId: {
      type: String,
      required: false
    },
    url: {
      type: String,
      required: false
    }
  },
  completedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
complaintSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);

export default Complaint; 