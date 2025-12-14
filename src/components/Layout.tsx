import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { MdDashboard, MdInventory, MdBusiness, MdShoppingCart, MdLocalShipping, MdList, MdMenu, MdNotifications, MdSettings, MdPerson } from 'react-icons/md';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>{sidebarOpen ? 'Geok' : 'G'}</h2>
        </div>
        <nav className="sidebar-nav">
          <Link 
            to="/" 
            className={`nav-item ${isActive('/') && location.pathname === '/' ? 'active' : ''}`}
            title="Tableau de Bord"
          >
            <span className="nav-icon"><MdDashboard /></span>
            {sidebarOpen && <span className="nav-text">Tableau de Bord</span>}
          </Link>
          <Link 
            to="/products" 
            className={`nav-item ${isActive('/products') ? 'active' : ''}`}
            title="Produits"
          >
            <span className="nav-icon"><MdInventory /></span>
            {sidebarOpen && <span className="nav-text">Produits</span>}
          </Link>
          <Link 
            to="/suppliers" 
            className={`nav-item ${isActive('/suppliers') ? 'active' : ''}`}
            title="Fournisseurs"
          >
            <span className="nav-icon"><MdBusiness /></span>
            {sidebarOpen && <span className="nav-text">Fournisseurs</span>}
          </Link>
          <Link 
            to="/orders" 
            className={`nav-item ${isActive('/orders') ? 'active' : ''}`}
            title="Commandes"
          >
            <span className="nav-icon"><MdShoppingCart /></span>
            {sidebarOpen && <span className="nav-text">Commandes</span>}
          </Link>
          <Link 
            to="/supply-orders" 
            className={`nav-item ${isActive('/supply-orders') ? 'active' : ''}`}
            title="Approvisionnements"
          >
            <span className="nav-icon"><MdLocalShipping /></span>
            {sidebarOpen && <span className="nav-text">Approvisionnements</span>}
          </Link>
          <Link 
            to="/inventory" 
            className={`nav-item ${isActive('/inventory') ? 'active' : ''}`}
            title="Stock"
          >
            <span className="nav-icon"><MdList /></span>
            {sidebarOpen && <span className="nav-text">Stock</span>}
          </Link>
        </nav>
      </aside>

      {/* Main Container */}
      <div className="main-container">
        {/* Topbar */}
        <header className="topbar">
          <button className="menu-toggle" onClick={toggleSidebar}>
            <span className="hamburger"><MdMenu /></span>
          </button>
          <div className="topbar-title">
            <h1>Geok - Gestion de Vente</h1>
          </div>
          <div className="topbar-actions">
            <button className="topbar-btn" title="Notifications">
              <MdNotifications />
            </button>
            <button className="topbar-btn" title="Paramètres">
              <MdSettings />
            </button>
            <div className="user-profile">
              <span className="user-avatar"><MdPerson /></span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
