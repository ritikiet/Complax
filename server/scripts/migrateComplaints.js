import mongoose from 'mongoose';
import Complaint from '../models/complaint.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const generateComplaintId = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `COMP-${timestamp}-${random}`.toUpperCase();
};

const migrateComplaints = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Find all complaints without complaintId
    const complaintsWithoutId = await Complaint.find({ complaintId: { $exists: false } });
    console.log(`Found ${complaintsWithoutId.length} complaints without complaintId`);

    if (complaintsWithoutId.length === 0) {
      console.log('✅ All complaints already have complaintId');
      return;
    }

    // Update each complaint with a unique complaintId
    for (const complaint of complaintsWithoutId) {
      const complaintId = generateComplaintId();
      
      // Ensure uniqueness
      let isUnique = false;
      let attempts = 0;
      let finalComplaintId = complaintId;
      
      while (!isUnique && attempts < 10) {
        const existing = await Complaint.findOne({ complaintId: finalComplaintId });
        if (!existing) {
          isUnique = true;
        } else {
          finalComplaintId = generateComplaintId();
          attempts++;
        }
      }

      if (!isUnique) {
        console.error(`❌ Could not generate unique complaintId for complaint ${complaint._id}`);
        continue;
      }

      await Complaint.findByIdAndUpdate(complaint._id, { complaintId: finalComplaintId });
      console.log(`✅ Updated complaint ${complaint._id} with complaintId: ${finalComplaintId}`);
    }

    console.log('✅ Migration completed successfully');
  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
};

// Run migration if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateComplaints();
}

export default migrateComplaints;
