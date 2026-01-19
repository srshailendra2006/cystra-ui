import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState({});

  const menuItems = [
    { type: 'section', title: 'Operations' },
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: '📊',
      path: '/dashboard'
    },
    // {
    //   id: 'users',
    //   title: 'Users',
    //   icon: '👥',
    //   submenu: [
    //     { title: 'All Users', path: '/users' },
    //     { title: 'Add User', path: '/users/add' },
    //     { title: 'User Roles', path: '/users/roles' }
    //   ]
    // },
    {
      id: 'masters',
      title: 'Masters',
      icon: '📋',
      submenu: [
        {
          id: 'cylinderAsset',
          title: 'Cylinder and Asset',
          icon: '🧯',
          submenu: [
            { title: 'Cylinder', path: '/masters/cylinders', icon: '🧯' },
            { title: 'Cylinder Type', path: '/masters/cylinder-types', icon: '🏷️' },
            { title: 'Cylinder Family', path: '/masters/cylinder-families', icon: '🧬' },
            { title: 'Cylinder Tests', path: '/masters/cylinder-tests', icon: '🧪' },
            { title: 'Cylinder Assets', path: '/masters/cylinder-assets', icon: '🏷️' }
            // Future:
            // { title: 'Cylinder Family', path: '/masters/cylinder-families', icon: '🧬' },
            // { title: 'Cylinder Type', path: '/masters/cylinder-types', icon: '🏷️' }
          ]
        },
        {
          id: 'partyBusiness',
          title: 'Party and Business Relation',
          icon: '🤝',
          path: '/masters/parties',
          submenu: [
            { title: 'Party', path: '/masters/parties', icon: '👥' },
            { title: 'Party Multiple Address', path: '/masters/party-addresses', icon: '📍' },
            { title: 'Business Terms and Condition', path: '/masters/business-terms-conditions', icon: '📜' }
          ]
        },
        {
          id: 'gasProduct',
          title: 'Gas and Product',
          icon: '🧪',
          // path: '/masters/gas-products', // ✅ remove/comment this to prevent opening the right panel
          submenu: [
            { title: 'Gas Type', path: '/masters/gas-types', icon: '🏷️' },
            // { title: 'Gas Category', path: '/masters/gas-categories', icon: '🗂️' },
            // { title: 'Gas Grade', path: '/masters/gas-grades', icon: '⭐' },
            // { title: 'Gas State', path: '/masters/gas-states', icon: '🌡️' },
            { title: 'Gas Cost', path: '/masters/gas-costs', icon: '💰' }
          ]
        },
        {
          id: 'gasMixture',
          title: 'Gas and Mixture',
          icon: '🧫',
          path: '/masters/gas-mixtures',
          submenu: [
            { title: 'Gas Mixture', path: '/masters/gas-mixtures', icon: '🧫' },
            { title: 'Gas Mixture Component', path: '/masters/gas-mixture-components', icon: '🧩' },
            { title: 'Mixture Standard', path: '/masters/mixture-standards', icon: '📏' },
            { title: 'Mixture Tolerance', path: '/masters/mixture-tolerances', icon: '🎯' }
          ]
        },
        {
          id: 'logisticsTransport',
          title: 'Logistics and Transport',
          icon: '🚚',
          path: '/masters/vehicles',
          submenu: [
            { title: 'Vehicle Master', path: '/masters/vehicles', icon: '🚚' },
            { title: 'Driver Master', path: '/masters/drivers', icon: '👨‍✈️' },
            { title: 'Route Master', path: '/masters/routes', icon: '🗺️' },
            { title: 'Transporter Master', path: '/masters/transporters', icon: '🏢' },
            { title: 'Delivery Mode Master', path: '/masters/delivery-modes', icon: '📦' }
          ]
        },
        {
          id: 'qaLab',
          title: 'Quality Assurance and Lab',
          icon: '🧪',
          path: '/masters/analysis-parameters',
          submenu: [
            { title: 'Analysis Parameter Master', path: '/masters/analysis-parameters', icon: '🧾' },
            { title: 'Gas Purity Parameter Master', path: '/masters/gas-purity-parameters', icon: '💎' },
            { title: 'Lab Instrument Master', path: '/masters/lab-instruments', icon: '🔬' },
            { title: 'Calibration Master', path: '/masters/calibrations', icon: '🛠️' },
            { title: 'Certificate Template Master', path: '/masters/certificate-templates', icon: '📄' }
          ]
        },
        // { title: 'Categories', path: '/masters/categories' },
        // { title: 'Suppliers', path: '/masters/suppliers' }
      ]
    },
    {
      id: 'accounting',
      title: 'Accounting',
      icon: '🧾',
      submenu: [
        { title: 'Account Dashboard', path: '/accounting/dashboard', icon: '📊' },
        { title: 'Chart of Accounts', path: '/accounting/chart-of-accounts', icon: '🧮' },
        { title: 'Journal Entries', path: '/accounting/journal-entries', icon: '📓' },
        { title: 'Invoices', path: '/accounting/invoices', icon: '🧾' },
        { title: 'Credit Notes', path: '/accounting/credit-notes', icon: '➕' },
        { title: 'Debit Notes', path: '/accounting/debit-notes', icon: '➖' },
        { title: 'Payments In', path: '/accounting/payments-in', icon: '⬅️' },
        { title: 'Payments Out', path: '/accounting/payments-out', icon: '➡️' },
        { title: 'Expense Management', path: '/accounting/expense-management', icon: '💸' }
      ]
    },
    // {
    //   id: 'orders',
    //   title: 'Orders',
    //   icon: '🛒',
    //   path: '/orders'
    // },
    // {
    //   id: 'reports',
    //   title: 'Reports',
    //   icon: '📈',
    //   submenu: [
    //     { title: 'Sales Report', path: '/reports/sales' },
    //     { title: 'Inventory Report', path: '/reports/inventory' },
    //     { title: 'User Report', path: '/reports/users' }
    //   ]
    // },
    // {
    //   id: 'settings',
    //   title: 'Settings',
    //   icon: '⚙️',
    //   path: '/settings'
    // }
  ];

  // Auto expand current submenu based on route so the user sees where they are.
  useEffect(() => {
    const next = {};
    menuItems.forEach((item) => {
      if (!item?.id || !item?.submenu) return;
      const anyChildActive = item.submenu.some((s) => {
        if (s?.path) return location.pathname.startsWith(s.path);
        if (s?.submenu) {
          return s.submenu.some((ss) => ss?.path && location.pathname.startsWith(ss.path));
        }
        return false;
      });
      if (anyChildActive) next[item.id] = true;

      // Expand nested groups too
      item.submenu.forEach((s) => {
        if (!s?.id || !s?.submenu) return;
        const nestedActive = s.submenu.some((ss) => ss?.path && location.pathname.startsWith(ss.path));
        if (nestedActive) next[s.id] = true;
      });
    });
    if (Object.keys(next).length) {
      setExpandedMenus((prev) => ({ ...prev, ...next }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const toggleSubmenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  const renderSubmenuItems = (items, level = 0) => {
    return (
      <ul className={`submenu ${level > 0 ? 'submenu-nested' : ''}`}>
        {items.map((subItem) => {
          const key = subItem.path || subItem.id || subItem.title;

          if (subItem.submenu) {
            const expanded = !!expandedMenus[subItem.id];
            return (
              <li key={key} className="submenu-item">
                <div
                  className={`submenu-link submenu-group ${expanded ? 'expanded' : ''}`}
                  onClick={() => toggleSubmenu(subItem.id)}
                >
                  {subItem.icon ? <span className="submenu-icon">{subItem.icon}</span> : null}
                  {subItem.path ? (
                    <Link
                      to={subItem.path}
                      className="submenu-group-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {subItem.title}
                    </Link>
                  ) : (
                    <span>{subItem.title}</span>
                  )}
                  <span
                    className="submenu-arrow"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSubmenu(subItem.id);
                    }}
                  >
                    {expanded ? '▼' : '▶'}
                  </span>
                </div>
                {expanded ? renderSubmenuItems(subItem.submenu, level + 1) : null}
              </li>
            );
          }

          return (
            <li key={key} className="submenu-item">
              <Link
                to={subItem.path}
                className={`submenu-link ${isActiveLink(subItem.path) ? 'active' : ''} ${
                  level > 0 ? 'submenu-link-nested' : ''
                }`}
              >
                {subItem.icon ? <span className="submenu-icon">{subItem.icon}</span> : null}
                {subItem.title}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <nav className="sidebar-nav">
        <ul className="menu-list">
          {menuItems.map((item) => {
            if (item.type === 'section') {
              return (
                <li key={`section-${item.title}`} className="menu-section">
                  {item.title}
                </li>
              );
            }

            return (
              <li key={item.id} className="menu-item">
                {item.submenu ? (
                  <>
                    <div
                      className={`menu-link ${expandedMenus[item.id] ? 'expanded' : ''}`}
                      onClick={() => toggleSubmenu(item.id)}
                    >
                      <span className="menu-icon">{item.icon}</span>
                      <span className="menu-title">{item.title}</span>
                      <span className="arrow">{expandedMenus[item.id] ? '▼' : '▶'}</span>
                    </div>
                    {expandedMenus[item.id] && (
                      renderSubmenuItems(item.submenu, 0)
                    )}
                  </>
                ) : (
                  <Link
                    to={item.path}
                    className={`menu-link ${isActiveLink(item.path) ? 'active' : ''}`}
                  >
                    <span className="menu-icon">{item.icon}</span>
                    <span className="menu-title">{item.title}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <div className="version-info">
        <span style={{ color: 'red', fontWeight: 700 }}>
  Powered by{' '}
  <a
    href="https://vyoma-tech.com/"
    target="_blank"
    rel="noopener noreferrer"
    style={{ color: 'inherit', fontWeight: 'inherit', textDecoration: 'underline' }}
  >
    Vyoma Tech
  </a>
</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

