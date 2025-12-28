import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../../../../core/services/authService';
import './register.css';
import logo from '../../../../shared/images/logo-png.png';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    branch: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // First name validation
    if (!formData.firstName) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }
    
    // Last name validation
    if (!formData.lastName) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    // Phone validation (optional, but if provided, validate format)
    if (formData.phone && !/^[\d\s\-+()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    // Company validation (accepts both ID and name)
    if (!formData.company) {
      newErrors.company = 'Company ID or name is required';
    } else if (isNaN(formData.company) && formData.company.length < 2) {
      // If it's not a number (i.e., it's a name), require minimum 2 characters
      newErrors.company = 'Company name must be at least 2 characters';
    }
    
    // Branch validation (accepts both ID and name)
    if (!formData.branch) {
      newErrors.branch = 'Branch ID or name is required';
    } else if (isNaN(formData.branch) && formData.branch.length < 2) {
      // If it's not a number (i.e., it's a name), require minimum 2 characters
      newErrors.branch = 'Branch name must be at least 2 characters';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    setApiError('');
    setSuccessMessage('');
    
    try {
      // Prepare payload based on whether user entered IDs or names
      const isCompanyId = !isNaN(formData.company) && formData.company.trim() !== '';
      const isBranchId = !isNaN(formData.branch) && formData.branch.trim() !== '';
      
      const payload = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        username: formData.email.split('@')[0],  // Generate username from email
        email: formData.email,
        phone_number: formData.phone || '',  // Optional phone field
        password: formData.password  // Backend will hash this as password_hash
      };
      
      // Add company as ID or name based on input
      if (isCompanyId) {
        payload.company_id = parseInt(formData.company);
      } else {
        payload.company_name = formData.company;
      }
      
      // Add branch as ID or name based on input
      if (isBranchId) {
        payload.branch_id = parseInt(formData.branch);
      } else {
        payload.branch_name = formData.branch;
      }
      
      // Call the backend API
      const response = await authService.register(payload);
      
      if (response.success) {
        setSuccessMessage('Registration successful! Redirecting to login...');
        
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setApiError(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setApiError(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-background">
        <div className="gradient-circle circle-1"></div>
        <div className="gradient-circle circle-2"></div>
        <div className="gradient-circle circle-3"></div>
      </div>
      
      <div className="register-card">
        <div className="register-header">
          <div className="register-logo">
            <img src={logo} alt="Company Logo" className="auth-logo-image" />
          </div>
          <p className="register-subtitle">Create your account</p>
        </div>
        
        <form className="register-form" onSubmit={handleSubmit}>
          {apiError && (
            <div className="api-error-message">
              <span className="error-icon">⚠️</span>
              {apiError}
            </div>
          )}
          
          {successMessage && (
            <div className="api-success-message">
              <span className="success-icon">✅</span>
              {successMessage}
            </div>
          )}
          
          <div className="form-row">
            <div className="form-group form-group-half">
              <label htmlFor="firstName" className="form-label">
                First Name
              </label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  className={`form-input ${errors.firstName ? 'error' : ''}`}
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>
            
            <div className="form-group form-group-half">
              <label htmlFor="lastName" className="form-label">
                Last Name
              </label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  className={`form-input ${errors.lastName ? 'error' : ''}`}
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
              {errors.lastName && <span className="error-message">{errors.lastName}</span>}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <div className="input-wrapper">
              <span className="input-icon">📧</span>
              <input
                type="email"
                id="email"
                name="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number <span className="optional-label">(Optional)</span>
            </label>
            <div className="input-wrapper">
              <span className="input-icon">📱</span>
              <input
                type="tel"
                id="phone"
                name="phone"
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="company" className="form-label">
              Company ID or Name
            </label>
            <div className="input-wrapper">
              <span className="input-icon">🏢</span>
              <input
                type="text"
                id="company"
                name="company"
                className={`form-input ${errors.company ? 'error' : ''}`}
                placeholder="Enter company ID (e.g., 1) or name"
                value={formData.company}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            {errors.company && <span className="error-message">{errors.company}</span>}
            <span className="field-hint">💡 Enter numeric ID (e.g., 1) or company name (e.g., Cystra Tech)</span>
          </div>
          
          <div className="form-group">
            <label htmlFor="branch" className="form-label">
              Branch ID or Name
            </label>
            <div className="input-wrapper">
              <span className="input-icon">🏪</span>
              <input
                type="text"
                id="branch"
                name="branch"
                className={`form-input ${errors.branch ? 'error' : ''}`}
                placeholder="Enter branch ID (e.g., 1) or name"
                value={formData.branch}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            {errors.branch && <span className="error-message">{errors.branch}</span>}
            <span className="field-hint">💡 Enter numeric ID (e.g., 1) or branch name (e.g., Main Office)</span>
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="input-wrapper">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                id="password"
                name="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <div className="input-wrapper">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>
          
          <button 
            type="submit" 
            className="register-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
          
          <div className="demo-credentials">
            <p className="demo-title">API Information:</p>
            <p className="demo-info">Connected to: {process.env.REACT_APP_API_URL || 'http://localhost:8081'}</p>
            <p className="demo-info">Endpoint: /api/v1/auth/register</p>
          </div>
        </form>
        
        <div className="register-footer">
          <p>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;

