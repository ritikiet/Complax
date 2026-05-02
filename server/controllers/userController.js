import User from '../models/user.js';
import nodemailer from 'nodemailer';

// Register user
export const register = async (req, res) => {
  try {
    const { name, email, password, picture, role, department, phone, address } = req.body;
    // console.log('Attempting to register user with email:', email);

    let roleArray = ["employee"]; // default
    if (role) {
      roleArray = Array.isArray(role) ? role : [role]; // Handle single string role
    }

    const newUser = new User({
      name,
      email,
      password,
      picture: picture || "null",
      role: roleArray,
      department: department || "General",
      phone: phone || "Not Provided",
      address: address || "Not Provided"
    });

    const savedUser = await newUser.save();
    
    // Send welcome email to new user
    await sendWelcomeEmail(savedUser, password);
    
    // Return user data without password
    const userResponse = {
      _id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      picture: savedUser.picture,
      role: savedUser.role,
      department: savedUser.department,
      phone: savedUser.phone,
      address: savedUser.address,
      createdAt: savedUser.createdAt,
      updatedAt: savedUser.updatedAt
    };

    res.status(201).json({ success: true, message: 'User registered successfully', user: userResponse });
  } catch (error) {
    // console.error('Registration error:', error);
    // console.error('Error code:', error.code);
    // console.error('Error name:', error.name);
    // console.error('Error keyPattern:', error.keyPattern);
    
    // Check for duplicate email error (MongoDB duplicate key error)
    if (error.code === 11000) {
      // console.log('Duplicate key error detected');
      // console.log('Key pattern:', error.keyPattern);
      // console.log('Key value:', error.keyValue);
      
      // Check if it's specifically an email duplicate
      if (error.keyPattern && error.keyPattern.email) {
        // console.log('Duplicate email error detected');
        return res.status(400).json({ success: false, message: 'User already exists with this email' });
      }
    }
    
    // Check for validation errors
    if (error.name === 'ValidationError') {
      // console.log('Validation error detected');
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed', 
        errors: validationErrors 
      });
    }
    
    // console.log('Generic error - returning 500');
    res.status(500).json({ success: false, message: 'Error registering user', error: error.message });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Return user data without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      role: user.role,
      department: user.department,
      phone: user.phone,
      address: user.address,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.status(200).json({ success: true, message: 'Login successful', user: userResponse });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Error during login', error: error.message });
  }
};

// Forgot password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found with this email' });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Email details
    const mailDetails = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your Password - ComplaintHub",
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 28px;">ComplaintHub</h1>
                <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Password Recovery</p>
              </div>
              
              <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                <h2 style="color: #333; margin-top: 0;">Hello ${user.name},</h2>
                <p>You requested your password from ComplaintHub. Here is your current password:</p>
                
                <div style="background: #e8f4fd; border: 2px solid #2196f3; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
                  <h3 style="color: #1976d2; margin: 0 0 10px 0;">Your Password</h3>
                  <div style="background: white; padding: 15px; border-radius: 5px; border: 1px solid #ddd;">
                    <span style="font-family: 'Courier New', monospace; font-size: 18px; font-weight: bold; color: #333;">${user.password}</span>
                  </div>
                </div>
                
                <p style="color: #666; font-size: 14px;">
                  <strong>Security Note:</strong> Please keep your password secure and do not share it with anyone.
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

    // Send the email
    await transporter.sendMail(mailDetails);
    console.log("Password email sent successfully to:", email);

    res.status(200).json({ 
      success: true, 
      message: 'Password sent to your email successfully' 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error sending password email', 
      error: error.message 
    });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, '-password'); // Exclude password field
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Error fetching users', error: error.message });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id, '-password'); // Exclude password field
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ success: false, message: 'Error fetching user', error: error.message });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, phone, address, department } = req.body;
    
    // Check if user exists
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== existingUser.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: id } });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email already exists' });
      }
    }

    // Prepare update data
    const updateData = {
      name: name || existingUser.name,
      email: email || existingUser.email,
      phone: phone || existingUser.phone,
      address: address || existingUser.address,
      department: department || existingUser.department
    };

    // Only update password if provided
    if (password) {
      updateData.password = password;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password'); // Exclude password from response

    res.status(200).json({ 
      success: true, 
      message: 'User updated successfully', 
      user: updatedUser 
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, message: 'Error updating user', error: error.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user exists
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent deletion of admin users
    if (existingUser.role.includes("admin")) {
      return res.status(403).json({ 
        success: false, 
        message: 'Admin users cannot be deleted' 
      });
    }

    // Delete the user
    await User.findByIdAndDelete(id);

    res.status(200).json({ 
      success: true, 
      message: 'User deleted successfully' 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Error deleting user', error: error.message });
  }
};

// Send welcome email to new user
const sendWelcomeEmail = async (user, password) => {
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
      to: user.email,
      subject: `Welcome to ComplaintHub - Your Account Details`,
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 28px;">ComplaintHub</h1>
                <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Welcome to Our Team!</p>
              </div>
              
              <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                <h2 style="color: #333; margin-top: 0;">Hello ${user.name},</h2>
                <p>Welcome to ComplaintHub! Your account has been successfully created. Here are your login details:</p>
                
                <div style="background: #e8f4fd; border: 2px solid #2196f3; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <h3 style="color: #1976d2; margin: 0 0 15px 0;">Account Information</h3>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Full Name:</td>
                      <td style="padding: 8px 0; color: #666;">${user.name}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Email Address:</td>
                      <td style="padding: 8px 0; color: #666;">${user.email}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Password:</td>
                      <td style="padding: 8px 0; color: #666; font-family: monospace; background: #f5f5f5; padding: 4px 8px; border-radius: 4px;">${password}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Role:</td>
                      <td style="padding: 8px 0; color: #666;">${user.role.join(", ")}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Department:</td>
                      <td style="padding: 8px 0; color: #666;">${user.department || "Not specified"}</td>
                    </tr>
                    ${user.phone && user.phone !== "Not Provided" ? `
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Phone:</td>
                      <td style="padding: 8px 0; color: #666;">${user.phone}</td>
                    </tr>
                    ` : ''}
                    ${user.address && user.address !== "Not Provided" ? `
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Address:</td>
                      <td style="padding: 8px 0; color: #666;">${user.address}</td>
                    </tr>
                    ` : ''}
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; color: #333;">Account Created:</td>
                      <td style="padding: 8px 0; color: #666;">${new Date(user.createdAt).toLocaleString()}</td>
                    </tr>
                  </table>
                </div>
                
                <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 20px 0;">
                  <h4 style="color: #856404; margin: 0 0 10px 0;">🔐 Login Instructions</h4>
                  <p style="color: #856404; margin: 0;">
                    <strong>Login URL:</strong> <a href="http://localhost:3000/login" style="color: #2196f3; text-decoration: none;">http://localhost:3000/login</a><br>
                    <strong>Email:</strong> ${user.email}<br>
                    <strong>Password:</strong> ${password}
                  </p>
                </div>
                
                <div style="background: #d4edda; border: 1px solid #c3e6cb; border-radius: 8px; padding: 15px; margin: 20px 0;">
                  <h4 style="color: #155724; margin: 0 0 10px 0;">✅ What You Can Do</h4>
                  <p style="color: #155724; margin: 0;">
                    ${user.role.includes("admin") ? 
                      "As an Administrator, you can manage all complaints, assign them to employees, create new users, and view comprehensive reports." :
                      "As an Employee, you can view complaints assigned to you, complete them with resolution notes and images, and track your progress."
                    }
                  </p>
                </div>
                
                <div style="background: #d1ecf1; border: 1px solid #bee5eb; border-radius: 8px; padding: 15px; margin: 20px 0;">
                  <h4 style="color: #0c5460; margin: 0 0 10px 0;">📧 Support</h4>
                  <p style="color: #0c5460; margin: 0;">
                    If you have any questions or need assistance, please contact your system administrator.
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
    console.log("Welcome email sent successfully to:", user.email);
  } catch (error) {
    console.error('Welcome email sending error:', error);
    // Don't throw error to prevent user creation failure
  }
}; 