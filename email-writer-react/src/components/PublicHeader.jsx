import { useState } from "react";
import { ArrowForwardRounded, CloseRounded, DarkModeOutlined, LightModeOutlined, MenuRounded } from "@mui/icons-material";
import Brand from "./Brand.jsx";
import RouteLink from "./RouteLink.jsx";

function PublicHeader({ navigate, activePage = "home", darkMode = false, onThemeToggle }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="public-header">
      <div className="public-header-inner page-container">
        <Brand navigate={navigate} />
        <nav className="public-nav" aria-label="Main navigation">
          <RouteLink
            to="/"
            navigate={navigate}
            aria-current={activePage === "home" ? "page" : undefined}
          >
            Home
          </RouteLink>
          <RouteLink to="/#features" navigate={navigate}>Features</RouteLink>
          <RouteLink to="/#how-it-works" navigate={navigate}>How It Works</RouteLink>
          <RouteLink
            to="/about"
            navigate={navigate}
            aria-current={activePage === "about" ? "page" : undefined}
          >
            About
          </RouteLink>
          <RouteLink to="/#contact" navigate={navigate}>Contact</RouteLink>
        </nav>
        <div className="public-header-actions">
          <button
            type="button"
            className="icon-button public-theme-toggle"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={darkMode}
            onClick={onThemeToggle}
          >
            {darkMode ? <LightModeOutlined /> : <DarkModeOutlined />}
          </button>
          <RouteLink to="/app" navigate={navigate} className="button button-primary header-cta">
            Launch App <ArrowForwardRounded />
          </RouteLink>
          <button
            type="button"
            className="icon-button mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseRounded /> : <MenuRounded />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-nav page-container" aria-label="Mobile navigation">
          <RouteLink to="/" navigate={navigate} onClick={closeMenu}>Home</RouteLink>
          <RouteLink to="/#features" navigate={navigate} onClick={closeMenu}>Features</RouteLink>
          <RouteLink to="/#how-it-works" navigate={navigate} onClick={closeMenu}>How It Works</RouteLink>
          <RouteLink to="/about" navigate={navigate} onClick={closeMenu}>About</RouteLink>
          <RouteLink to="/#contact" navigate={navigate} onClick={closeMenu}>Contact</RouteLink>
          <RouteLink to="/app" navigate={navigate} className="button button-primary" onClick={closeMenu}>
            Launch App <ArrowForwardRounded />
          </RouteLink>
        </nav>
      )}
    </header>
  );
}

export default PublicHeader;
