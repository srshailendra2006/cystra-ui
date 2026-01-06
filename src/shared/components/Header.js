import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/context/AuthContext';
import './Header.css';
import logo from '../images/logo-png.png';

const Header = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const menuRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getUserInitial = () => {
    if (user?.first_name) {
      return user.first_name.charAt(0).toUpperCase();
    }
    if (user?.username) {
      return user.username.charAt(0).toUpperCase();
    }
    return 'U';
  };

  // Get display name (first_name or username)
  const getDisplayName = () => {
    if (user?.first_name) {
      return user.first_name + (user.last_name ? ` ${user.last_name}` : '');
    }
    return user?.username || 'User';
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <span className="hamburger-icon">☰</span>
        </button>
        <div className="logo">
          <img src={logo} alt="Company Logo" className="logo-image" />
        </div>
      </div>
      
      <div className="header-center">
        <div className="search-bar">
          <input 
            type="text" 
            placeholder="Search..." 
            className="search-input"
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const q = globalQuery.trim();
                if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
              }
            }}
          />
          <span
            className="search-icon"
            role="button"
            tabIndex={0}
            onClick={() => {
              const q = globalQuery.trim();
              if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const q = globalQuery.trim();
                if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
              }
            }}
            title="Search"
          >
            🔍
          </span>
        </div>
      </div>
      
      <div className="header-right">
        <button className="icon-button notification-button">
          <span className="icon">🔔</span>
          <span className="badge">3</span>
        </button>
        
        <button className="icon-button settings-button">
          <span className="icon">⚙️</span>
        </button>
        
        <div className="user-menu-container" ref={menuRef}>
          <div 
            className="user-menu" 
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="user-avatar">
              <span>{getUserInitial()}</span>
            </div>
            <div className="user-info">
              <span className="user-name">{getDisplayName()}</span>
              <span className="user-role">{user?.branch_name || 'User'}</span>
            </div>
            <span className="dropdown-arrow">▼</span>
          </div>
          
          {showUserMenu && (
            <div className="user-dropdown">
              <div className="dropdown-item">
                <span className="dropdown-icon">👤</span>
                Profile
              </div>
              <div className="dropdown-item">
                <span className="dropdown-icon">⚙️</span>
                Settings
              </div>
              <div className="dropdown-divider"></div>
              <div className="dropdown-item logout" onClick={handleLogout}>
                <span className="dropdown-icon">🚪</span>
                Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

