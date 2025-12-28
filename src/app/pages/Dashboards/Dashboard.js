import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { useAuth } from '../../../core/context/AuthContext';
import cylinderService from '../../../core/services/cylinderService';
import AddUserModal from './components/AddUserModal';

const Dashboard = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
    totalCylinders: 0,
    availableCylinders: 0,
    cylindersDueForTest: 0
  });
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  // Fetch dashboard data on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.company_id || !user?.branch_id) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        
        // Fetch cylinders to get total count from pagination
        const cylindersResponse = await cylinderService.getCylinders({
          company_id: user.company_id,
          branch_id: user.branch_id,
          page: 1,
          limit: 1 // We only need the total count from pagination
        });

        if (cylindersResponse.success) {
          // Get total count from pagination (API now returns correct total)
          const totalCount = cylindersResponse.pagination?.total || 0;
          
          setDashboardStats(prev => ({
            ...prev,
            totalCylinders: totalCount
          }));
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.company_id, user?.branch_id]);

  // Format number with commas (e.g., 1234 -> 1,234)
  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  const stats = [
    {
      title: 'Total Cylinders',
      value: isLoading ? '...' : formatNumber(dashboardStats.totalCylinders),
      icon: '👥',
      change: user?.branch_name || 'All Branches',
      changeType: 'info'
    },
    // {
    //   title: 'Total Orders',
    //   value: '856',
    //   icon: '🛒',
    //   change: '+8%',
    //   changeType: 'positive'
    // },
    // {
    //   title: 'Revenue',
    //   value: '$45,678',
    //   icon: '💰',
    //   change: '+23%',
    //   changeType: 'positive'
    // },
    // {
    //   title: 'Pending Tasks',
    //   value: '23',
    //   icon: '📋',
    //   change: '-5%',
    //   changeType: 'negative'
    // }
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p className="dashboard-subtitle">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <h3 className="stat-title">{stat.title}</h3>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.changeType}`}>
                {stat.changeType === 'info' ? stat.change : `${stat.change} from last month`}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="content-grid">
        {/* Recent Activity */}
       {/* <div className="content-card">
          <div className="card-header">
            <h2>Recent Activity</h2>
            <button className="view-all-btn">View All</button>
          </div>
          <div className="card-body">
            <div className="activity-list">
              <div className="activity-item">
                <div className="activity-icon">👤</div>
                <div className="activity-content">
                  <p className="activity-title">New user registered</p>
                  <span className="activity-time">2 minutes ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">🛒</div>
                <div className="activity-content">
                  <p className="activity-title">Order #1234 completed</p>
                  <span className="activity-time">15 minutes ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">💳</div>
                <div className="activity-content">
                  <p className="activity-title">Payment received</p>
                  <span className="activity-time">1 hour ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">📦</div>
                <div className="activity-content">
                  <p className="activity-title">Product shipped</p>
                  <span className="activity-time">3 hours ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="content-card">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="card-body">
            <div className="quick-actions">
              <button className="action-btn" onClick={() => setShowAddUserModal(true)}>
                <span className="action-icon">➕</span>
                <span className="action-text">Add User</span>
              </button>
              {/* <button className="action-btn">
                <span className="action-icon">📦</span>
                <span className="action-text">New Order</span>
              </button> */}
              <button className="action-btn">
                <span className="action-icon">📊</span>
                <span className="action-text">Generate Report</span>
              </button>
              {/* <button className="action-btn">
                <span className="action-icon">⚙️</span>
                <span className="action-text">Settings</span>
              </button> */}
            </div>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <AddUserModal
          onClose={() => setShowAddUserModal(false)}
          onSuccess={() => {
            // Optionally refresh any user-related data here
            console.log('User created successfully');
          }}
        />
      )}

      {/* Additional Content */}
      <div className="content-row">
        <div className="content-card full-width">
          <div className="card-header">
            <h2>Chart Placeholder</h2>
            <select className="filter-select">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="card-body">
            <div className="chart-placeholder">
              <p>📈 Chart/Graph will be displayed here</p>
              <span className="placeholder-text">You can integrate Chart.js, Recharts, or any other charting library</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

