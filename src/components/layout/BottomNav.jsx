import { NavLink, useLocation } from 'react-router-dom';
import './BottomNav.css';

const tabs = [
  { to: '/',          icon: '🏠', label: 'Home'      },
  { to: '/crop',      icon: '🌾', label: 'Crops'     },
  { to: '/irrigate',  icon: '💧', label: 'Irrigate'  },
  { to: '/pests',     icon: '🚨', label: 'Threats'   },
  { to: '/assistant', icon: '🤖', label: 'Assistant' },
];

const BottomNav = () => {
  const location = useLocation();
  return (
    <nav className="bottom-nav" aria-label="Main Navigation">
      {tabs.map(tab => {
        const isActive = tab.to === '/'
          ? location.pathname === '/'
          : location.pathname.startsWith(tab.to);
        return (
          <NavLink key={tab.to} to={tab.to} className={`bottom-nav-item ${isActive ? 'active' : ''}`} id={`nav-${tab.label.toLowerCase()}`}>
            <span className="bottom-nav-icon">{tab.icon}</span>
            <span className="bottom-nav-label">{tab.label}</span>
            {isActive && <span className="bottom-nav-indicator" />}
          </NavLink>
        );
      })}
    </nav>
  );
};

export default BottomNav;
