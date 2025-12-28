import React, { useState, useEffect } from 'react';
import './AddUserModal.css';
import { useAuth } from '../../../../core/context/AuthContext';
import userService from '../../../../core/services/userService';
import branchService from '../../../../core/services/branchService';
import roleService from '../../../../core/services/roleService';

const AddUserModal = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  
  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    username: '',
    branchId: user?.branch_id || '',
    roleId: '',
    password: '',
    confirmPassword: ''
  });
  
  // UI state
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  
  // Dropdown data
  const [branches, setBranches] = useState([]);
  const [roles, setRoles] = useState([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(true);

  // Fetch branches and roles on mount
  useEffect(() => {
    const fetchDropdownData = async () => {
      if (!user?.company_id) return;
      
      setIsLoadingDropdowns(true);
      try {
        // Fetch branches for the company
        const branchResponse = await branchService.getBranchesByCompany(user.company_id);
        if (branchResponse.success) {
          setBranches(branchResponse.branches || []);
        }
        
        // Fetch roles (all active roles - API should filter by permission level if needed)
        const roleResponse = await roleService.getAllRoles();
        if (roleResponse.success) {
          // Filter roles based on logged-in user's permission level (if available).
          // If user permission level is not present in auth payload, do NOT filter (show all).
          const userPermissionLevel =
            user?.permission_level ?? user?.PermissionLevel ?? user?.permissionLevel;

          const allRoles = roleResponse.roles || [];
          const filteredRoles =
            userPermissionLevel === undefined || userPermissionLevel === null
              ? allRoles
              : allRoles.filter((role) => (role.PermissionLevel ?? 0) <= userPermissionLevel);

          setRoles(filteredRoles);
        }
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
        setApiError(error?.message || 'Failed to load form data. Please try again.');
      } finally {
        setIsLoadingDropdowns(false);
      }
    };

    fetchDropdownData();
  }, [user?.company_id, user?.permission_level]);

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
    setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};
    
    // First Name
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    // Username
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }
    
    // Email
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Branch
    if (!formData.branchId) {
      newErrors.branchId = 'Please select a branch';
    }
    
    // Role
    if (!formData.roleId) {
      newErrors.roleId = 'Please select a role';
    }
    
    // Password
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    // Confirm Password
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm the password';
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
    
    try {
      const userData = {
        company_id: user.company_id,
        branch_id: parseInt(formData.branchId),
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim() || null,
        phone: formData.phone.trim() || null,
        role_id: parseInt(formData.roleId)
      };
      
      const response = await userService.createUser(userData);
      
      if (response.success) {
        // Show success message
        alert('User created successfully!');
        onSuccess && onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Create user error:', error);
      setApiError(error.message || 'Failed to create user. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content add-user-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New User</h2>
          <button className="modal-close" onClick={onClose} disabled={isLoading}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {apiError && (
              <div className="api-error-message">
                <span className="error-icon">⚠️</span>
                {apiError}
              </div>
            )}

            {isLoadingDropdowns ? (
              <div className="loading-dropdowns">
                <div className="spinner"></div>
                <span>Loading form data...</span>
              </div>
            ) : (
              <>
                {/* Personal Information Section */}
                <div className="form-section">
                  <h3 className="section-title">
                    <span className="section-icon">👤</span>
                    Personal Information
                  </h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="firstName" className="form-label">
                        First Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        className={`form-input ${errors.firstName ? 'error' : ''}`}
                        placeholder="Enter first name"
                        value={formData.firstName}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                      {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="lastName" className="form-label">
                        Last Name
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        className="form-input"
                        placeholder="Enter last name"
                        value={formData.lastName}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="email" className="form-label">
                        Email <span className="required">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        placeholder="Enter email address"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                      {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="phone" className="form-label">
                        Phone
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        className="form-input"
                        placeholder="Enter phone number"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                {/* Organization Section */}
                <div className="form-section">
                  <h3 className="section-title">
                    <span className="section-icon">🏢</span>
                    Organization
                  </h3>
                  
                  <div className="form-group">
                    <label className="form-label">Company</label>
                    <div className="company-display">
                      <span className="company-icon">🏢</span>
                      <span className="company-name">{user?.company_name || 'Company'}</span>
                      <span className="locked-badge">🔒 Locked</span>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="branchId" className="form-label">
                        Branch <span className="required">*</span>
                      </label>
                      <select
                        id="branchId"
                        name="branchId"
                        className={`form-select ${errors.branchId ? 'error' : ''}`}
                        value={formData.branchId}
                        onChange={handleChange}
                        disabled={isLoading}
                      >
                        <option value="">Select Branch</option>
                        {branches.map(branch => (
                          <option key={branch.id ?? branch.branch_id ?? branch.BranchID} value={branch.id ?? branch.branch_id ?? branch.BranchID}>
                            {branch.branch_name ?? branch.branchName ?? branch.name}
                          </option>
                        ))}
                      </select>
                      {errors.branchId && <span className="error-message">{errors.branchId}</span>}
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="roleId" className="form-label">
                        Role <span className="required">*</span>
                      </label>
                      <select
                        id="roleId"
                        name="roleId"
                        className={`form-select ${errors.roleId ? 'error' : ''}`}
                        value={formData.roleId}
                        onChange={handleChange}
                        disabled={isLoading}
                      >
                        <option value="">Select Role</option>
                        {roles.map(role => (
                          <option key={role.RoleID ?? role.role_id ?? role.id} value={role.RoleID ?? role.role_id ?? role.id}>
                            {role.RoleName ?? role.role_name ?? role.name}
                          </option>
                        ))}
                      </select>
                      {errors.roleId && <span className="error-message">{errors.roleId}</span>}
                    </div>
                  </div>
                </div>

                {/* Account Section */}
                <div className="form-section">
                  <h3 className="section-title">
                    <span className="section-icon">🔐</span>
                    Account Credentials
                  </h3>
                  
                  <div className="form-group">
                    <label htmlFor="username" className="form-label">
                      Username <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      className={`form-input ${errors.username ? 'error' : ''}`}
                      placeholder="Enter username"
                      value={formData.username}
                      onChange={handleChange}
                      disabled={isLoading}
                    />
                    {errors.username && <span className="error-message">{errors.username}</span>}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="password" className="form-label">
                        Password <span className="required">*</span>
                      </label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        className={`form-input ${errors.password ? 'error' : ''}`}
                        placeholder="Enter password"
                        value={formData.password}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                      {errors.password && <span className="error-message">{errors.password}</span>}
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="confirmPassword" className="form-label">
                        Confirm Password <span className="required">*</span>
                      </label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                        placeholder="Confirm password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                      {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                    </div>
                  </div>
                  
                  <div className="password-hint">
                    💡 Password must be at least 6 characters long
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button 
              type="button" 
              className="btn-cancel" 
              onClick={onClose} 
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-submit" 
              disabled={isLoading || isLoadingDropdowns}
            >
              {isLoading ? (
                <>
                  <span className="btn-spinner"></span>
                  Creating...
                </>
              ) : (
                'Create User'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserModal;

