import Complaint from '../models/complaint.js';
import nodemailer from 'nodemailer';
import cloudinary from 'cloudinary';
import mongoose from 'mongoose';

// Register new complaint
export const registerComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      complainantName,
      complainantEmail,
      complainantPhone,
      address,
      complaintImage
    } = req.body;

    // Handle image upload to Cloudinary if provided
    let imageData = null;
    if (complaintImage && complaintImage.url) {
      try {
        // Upload image to Cloudinary
        const result = await cloudinary.v2.uploader.upload(complaintImage.url, {
          folder: 'complaints',
          resource_type: 'auto'
        });
        
        imageData = {
          publicId: result.public_id,
          url: result.secure_url
        };
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        // Continue without image if upload fails
      }
    }

    // Create new complaint
    const newComplaint = new Complaint({
      title,
      description,
      category,
      priority,
      complainantName,
      complainantEmail,
      complainantPhone,
      address,
      complaintImage: imageData
    });

    const savedComplaint = await newComplaint.save();

    // Send email notification
    await sendComplaintConfirmationEmail(savedComplaint);

    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully',
      complaint: {
        complaintId: savedComplaint.complaintId,
        _id: savedComplaint._id,
        title: savedComplaint.title,
        status: savedComplaint.status,
        createdAt: savedComplaint.createdAt
      }
    });
  } catch (error) {
    console.error('Complaint registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering complaint',
      error: error.message
    });
  }
};

// Get complaint by ID
export const getComplaintById = async (req, res) => {
  try {
    const { complaintId } = req.params;
    
    console.log('🔍 Tracking complaint with ID:', complaintId);
    
    // Check if complaintId is provided
    if (!complaintId) {
      console.log('❌ No complaint ID provided');
      return res.status(400).json({
        success: false,
        message: 'Complaint ID is required'
      });
    }
    
    // Try to find by complaintId first (custom field), then by _id if it looks like an ObjectId
    let complaint;
    if (complaintId.length === 24 && /^[0-9a-fA-F]{24}$/.test(complaintId)) {
      // If it looks like an ObjectId, try both complaintId and _id
      complaint = await Complaint.findOne({
        $or: [
          { complaintId: complaintId },
          { _id: complaintId }
        ]
      }).populate('assignedTo', 'name email department phone');
    } else {
      // Search by complaintId only
      complaint = await Complaint.findOne({ complaintId: complaintId }).populate('assignedTo', 'name email department phone');
    }
    
    if (!complaint) {
      console.log('❌ Complaint not found:', complaintId);
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }
    
    console.log('✅ Complaint found:', complaint.complaintId);
    res.status(200).json({
      success: true,
      complaint
    });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint',
      error: error.message
    });
  }
};

// Get all complaints (for admin)
export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({})
      .populate('assignedTo', 'name email department phone')
      .populate('completedBy', 'name email department phone')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      complaints
    });
  } catch (error) {
    console.error('Get all complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints',
      error: error.message
    });
  }
};

// Update complaint status
export const updateComplaintStatus = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { status, assignedTo, resolutionNotes, resolutionImage, completedBy } = req.body;
    
    // Try to find by complaintId first (custom field), then by _id if it looks like an ObjectId
    let complaint;
    if (complaintId.length === 24 && /^[0-9a-fA-F]{24}$/.test(complaintId)) {
      // If it looks like an ObjectId, try both complaintId and _id
      complaint = await Complaint.findOne({
        $or: [
          { complaintId: complaintId },
          { _id: complaintId }
        ]
      });
    } else {
      // Search by complaintId only
      complaint = await Complaint.findOne({ complaintId: complaintId });
    }
    
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }
    
    // Update complaint
    const updateData = { status };
    
    if (assignedTo) {
      updateData.assignedTo = assignedTo;
      updateData.assignedAt = new Date();
    }
    
    if (resolutionNotes) {
      updateData.resolutionNotes = resolutionNotes;
    }
    
    if (resolutionImage && resolutionImage.url) {
      try {
        // Upload resolution image to Cloudinary
        const result = await cloudinary.v2.uploader.upload(resolutionImage.url, {
          folder: 'complaint-resolutions',
          resource_type: 'auto'
        });
        
        updateData.resolutionImage = {
          publicId: result.public_id,
          url: result.secure_url
        };
      } catch (uploadError) {
        console.error('Resolution image upload error:', uploadError);
        // Continue without image if upload fails
      }
    }
    
    if (completedBy) {
      updateData.completedBy = completedBy;
    }
    
    if (status === 'complaintSolved') {
      updateData.resolvedAt = new Date();
    }
    
    const updatedComplaint = await Complaint.findByIdAndUpdate( // Using findByIdAndUpdate with _id
      complaint._id,
      updateData,
      { new: true }
    ).populate('assignedTo', 'name email department phone').populate('completedBy', 'name email department phone');
    
    // Send email notification if complaint is assigned
    if (assignedTo && status === 'employeeAllotedToComplain') {
      const User = mongoose.model('User');
      const employee = await User.findById(assignedTo);
      if (employee) {
        await sendAssignmentNotificationEmail(updatedComplaint, employee);
      }
    }
    
    res.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint: updatedComplaint
    });
  } catch (error) {
    console.error('Update complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating complaint',
      error: error.message
    });
  }
};

// Send complaint confirmation email
const sendComplaintConfirmationEmail = async (complaint) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailDetails = {
      from: process.env.EMAIL_USER,
      to: complaint.complainantEmail,
      subject: `Complaint Registered - ${complaint.complaintId}`,
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 28px;">ComplaintHub</h1>
                <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Complaint Registration Confirmation</p>
              </div>
              
              <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                <h2 style="color: #333; margin-top: 0;">Hello ${complaint.complainantName},</h2>
                <p>Your complaint has been successfully registered with ComplaintHub. Here are the details:</p>
                
                <div style="background: #e8f4fd; border: 2px solid #2196f3; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <h3 style="color: #1976d2; margin: 0 0 15px 0;">Complaint Details</h3>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Complaint ID:</td>
                      <td style="padding: 8px 0; color: #666;">${complaint.complaintId}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Title:</td>
                      <td style="padding: 8px 0; color: #666;">${complaint.title}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Category:</td>
                      <td style="padding: 8px 0; color: #666;">${complaint.category}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Priority:</td>
                      <td style="padding: 8px 0; color: #666;">${complaint.priority}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Status:</td>
                      <td style="padding: 8px 0; color: #666;">${complaint.status}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Registered On:</td>
                      <td style="padding: 8px 0; color: #666;">${new Date(complaint.createdAt).toLocaleDateString()}</td>
                    </tr>
                  </table>
                </div>
                
                ${complaint.complaintImage && complaint.complaintImage.url ? `
                <div style="background: #f0f8ff; border: 2px solid #4a90e2; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <h4 style="color: #2c5aa0; margin: 0 0 15px 0;">📷 Attached Image</h4>
                  <div style="text-align: center;">
                    <img src="${complaint.complaintImage.url}" alt="Complaint Image" style="max-width: 100%; max-height: 300px; border-radius: 8px; border: 1px solid #ddd;" />
                    <p style="margin-top: 10px; color: #666; font-size: 12px;">
                      <strong>Image URL:</strong> <a href="${complaint.complaintImage.url}" style="color: #4a90e2; text-decoration: none;">${complaint.complaintImage.url}</a>
                    </p>
                  </div>
                </div>
                ` : ''}
                
                <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 20px 0;">
                  <h4 style="color: #856404; margin: 0 0 10px 0;">📋 Track Your Complaint</h4>
                  <p style="color: #856404; margin: 0;">
                    Use your <strong>Complaint ID: ${complaint.complaintId}</strong> to track the status of your complaint on our website.
                  </p>
                </div>
                
                <div style="background: #d1ecf1; border: 1px solid #bee5eb; border-radius: 8px; padding: 15px; margin: 20px 0;">
                  <h4 style="color: #0c5460; margin: 0 0 10px 0;">📍 Address Details</h4>
                  <p style="color: #0c5460; margin: 0;">
                    ${complaint.address.street}<br>
                    ${complaint.address.city}, ${complaint.address.state} ${complaint.address.pincode}<br>
                    ${complaint.address.country}
                  </p>
                </div>
                
                <p style="color: #666; font-size: 14px;">
                  <strong>Next Steps:</strong> Our team will review your complaint and assign it to the appropriate department. You will receive updates on the status of your complaint.
                </p>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                  <p style="color: #999; font-size: 12px; margin: 0;">
                    This is an automated message from ComplaintHub. Please do not reply to this email.
                  </p>
                </div>
              </div>
            </div>
          </body>
        </html>
      `,
    };

    await transporter.sendMail(mailDetails);
    console.log("Complaint confirmation email sent successfully to:", complaint.complainantEmail);
  } catch (error) {
    console.error('Email sending error:', error);
    // Don't throw error to prevent complaint registration failure
  }
};

 // Send assignment notification email to employee
 const sendAssignmentNotificationEmail = async (complaint, employee) => {
   try {
     const transporter = nodemailer.createTransport({
       service: "gmail",
       auth: {
         user: process.env.EMAIL_USER,
         pass: process.env.EMAIL_PASS,
       },
     });

     const mailDetails = {
       from: process.env.EMAIL_USER,
       to: employee.email,
       subject: `New Complaint Assigned - ${complaint.complaintId}`,
       html: `
         <html>
           <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
             <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
               <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
                 <h1 style="color: white; margin: 0; font-size: 28px;">ComplaintHub</h1>
                 <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">New Complaint Assignment</p>
               </div>
               
               <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                 <h2 style="color: #333; margin-top: 0;">Hello ${employee.name},</h2>
                 <p>A new complaint has been assigned to you. Please review the details below:</p>
                 
                 <div style="background: #e8f4fd; border: 2px solid #2196f3; border-radius: 8px; padding: 20px; margin: 20px 0;">
                   <h3 style="color: #1976d2; margin: 0 0 15px 0;">Complaint Details</h3>
                   <table style="width: 100%; border-collapse: collapse;">
                     <tr>
                       <td style="padding: 8px 0; font-weight: bold; color: #333;">Complaint ID:</td>
                       <td style="padding: 8px 0; color: #666;">${complaint.complaintId}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px 0; font-weight: bold; color: #333;">Title:</td>
                       <td style="padding: 8px 0; color: #666;">${complaint.title}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px 0; font-weight: bold; color: #333;">Category:</td>
                       <td style="padding: 8px 0; color: #666;">${complaint.category}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px 0; font-weight: bold; color: #333;">Priority:</td>
                       <td style="padding: 8px 0; color: #666;">${complaint.priority}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px 0; font-weight: bold; color: #333;">Description:</td>
                       <td style="padding: 8px 0; color: #666;">${complaint.description}</td>
                     </tr>
                   </table>
                 </div>
                 
                 <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 20px 0;">
                   <h4 style="color: #856404; margin: 0 0 10px 0;">📍 Complainant Information</h4>
                   <p style="color: #856404; margin: 0;">
                     <strong>Name:</strong> ${complaint.complainantName}<br>
                     <strong>Email:</strong> ${complaint.complainantEmail}<br>
                     <strong>Phone:</strong> ${complaint.complainantPhone}
                   </p>
                 </div>
                 
                 <div style="background: #d1ecf1; border: 1px solid #bee5eb; border-radius: 8px; padding: 15px; margin: 20px 0;">
                   <h4 style="color: #0c5460; margin: 0 0 10px 0;">📍 Address Details</h4>
                   <p style="color: #0c5460; margin: 0;">
                     ${complaint.address.street}<br>
                     ${complaint.address.city}, ${complaint.address.state} ${complaint.address.pincode}<br>
                     ${complaint.address.country}
                   </p>
                 </div>
                 
                 ${complaint.complaintImage && complaint.complaintImage.url ? `
                 <div style="background: #f0f8ff; border: 2px solid #4a90e2; border-radius: 8px; padding: 20px; margin: 20px 0;">
                   <h4 style="color: #2c5aa0; margin: 0 0 15px 0;">📷 Original Complaint Image</h4>
                   <div style="text-align: center;">
                     <img src="${complaint.complaintImage.url}" alt="Complaint Image" style="max-width: 100%; max-height: 200px; border-radius: 8px; border: 1px solid #ddd;" />
                   </div>
                 </div>
                 ` : ''}
                 
                 <div style="background: #d4edda; border: 1px solid #c3e6cb; border-radius: 8px; padding: 15px; margin: 20px 0;">
                   <h4 style="color: #155724; margin: 0 0 10px 0;">✅ Next Steps</h4>
                   <p style="color: #155724; margin: 0;">
                     Please log in to your Employee Dashboard to view and complete this complaint. You can add resolution notes and upload completion images.
                   </p>
                 </div>
                 
                 <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                   <p style="color: #999; font-size: 12px; margin: 0;">
                     This is an automated message from ComplaintHub. Please do not reply to this email.
                   </p>
                 </div>
               </div>
             </div>
           </body>
         </html>
       `,
     };

     await transporter.sendMail(mailDetails);
     console.log("Assignment notification email sent successfully to:", employee.email);
   } catch (error) {
     console.error('Assignment email sending error:', error);
     // Don't throw error to prevent assignment failure
   }
 };

 // Get complaints assigned to specific employee
 export const getEmployeeComplaints = async (req, res) => {
   try {
     const { employeeId } = req.params;
     
     const complaints = await Complaint.find({ assignedTo: employeeId })
       .populate('assignedTo', 'name email department')
       .populate('completedBy', 'name email')
       .sort({ createdAt: -1 });
     
     res.status(200).json({
       success: true,
       complaints
     });
   } catch (error) {
     console.error('Get employee complaints error:', error);
     res.status(500).json({
       success: false,
       message: 'Error fetching employee complaints',
       error: error.message
     });
   }
 }; 