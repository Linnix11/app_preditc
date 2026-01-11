import { Link, useLocation } from 'react-router-dom'
import { Moon, Sun, TrendingUp, Home, BarChart3, Calendar, Briefcase, Package } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import './Navbar.css'

function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <TrendingUp size={24} />
          <span>Prédictions Boursières</span>
        </Link>
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            <Home size={18} />
            <span>Accueil</span>
          </Link>
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
            <BarChart3 size={18} />
            <span>Dashboard</span>
          </Link>
          <Link to="/predictions/tomorrow" className={`nav-link ${isActive('/predictions/tomorrow') ? 'active' : ''}`}>
            <Calendar size={18} />
            <span>Prédictions</span>
          </Link>
          <Link to="/pea" className={`nav-link ${isActive('/pea') ? 'active' : ''}`}>
            <Briefcase size={18} />
            <span>PEA</span>
          </Link>
          <Link to="/commodities" className={`nav-link ${isActive('/commodities') ? 'active' : ''}`}>
            <Package size={18} />
            <span>Commodities</span>
          </Link>
        </div>
        <div className="navbar-actions">
          <button onClick={toggleTheme} className="theme-toggle">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
