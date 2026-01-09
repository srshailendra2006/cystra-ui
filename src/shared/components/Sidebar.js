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
        { title: 'Cylinder and Asset', path: '/masters/cylinders', icon: '🧯' },
        { title: 'Parties', path: '/masters/parties', icon: '🤝' },
        { title: 'Gas and Product', path: '/masters/gas-products', icon: '🧪' },
        { title: 'Gas Mixture', path: '/masters/gas-mixtures', icon: '🧫' },
        // { title: 'Categories', path: '/masters/categories' },
        // { title: 'Suppliers', path: '/masters/suppliers' }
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
      if (item.submenu.some((s) => location.pathname.startsWith(s.path))) {
        next[item.id] = true;
      }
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
                      <ul className="submenu">
                        {item.submenu.map((subItem) => (
                          <li key={subItem.path} className="submenu-item">
                            <Link
                              to={subItem.path}
                              className={`submenu-link ${isActiveLink(subItem.path) ? 'active' : ''}`}
                            >
                              {subItem.icon ? <span className="submenu-icon">{subItem.icon}</span> : null}
                              {subItem.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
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

