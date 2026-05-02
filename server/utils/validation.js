// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation (minimum 1 character, maximum 64)
export const isValidPassword = (password) => {
  return password && password.length >= 1 && password.length <= 64;
};

// Name validation
export const isValidName = (name) => {
  return name && name.trim().length > 0 && name.trim().length <= 100;
};

// Phone validation (basic)
export const isValidPhone = (phone) => {
  if (!phone || phone === "Not Provided") return true; // Optional field
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

// Role validation
export const isValidRole = (role) => {
  const validRoles = ["employee", "admin"];
  if (Array.isArray(role)) {
    return role.every(r => validRoles.includes(r));
  }
  // Handle single string role
  return validRoles.includes(role);
};

// Validate user registration data
export const validateUserRegistration = (userData) => {
  const errors = [];

  // Check if userData exists
  if (!userData || typeof userData !== 'object') {
    errors.push('Invalid request data');
    return {
      isValid: false,
      errors
    };
  }

  // Required fields
  if (!isValidName(userData.name)) {
    errors.push('Name is required and must be between 1-100 characters');
  }

  if (!isValidEmail(userData.email)) {
    errors.push('Valid email is required');
  }

  if (!isValidPassword(userData.password)) {
    errors.push('Password must be between 1-64 characters');
  }

  // Optional fields validation
  if (userData.phone && !isValidPhone(userData.phone)) {
    errors.push('Invalid phone number format');
  }

  if (userData.role && !isValidRole(userData.role)) {
    errors.push('Invalid role. Must be "employee" or "admin"');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}; 